import { Router } from 'express';
import { z } from 'zod';
import { searchVerses } from '../lib/meilisearch.js';
import { prisma } from '../lib/prisma.js';
import { isValidBookAbbrev } from '@bluebear-codex/shared';

export const searchRouter = Router();

// Query validation schema
const searchQuerySchema = z.object({
    q: z.string().min(1, 'Search query is required'),
    translation: z.string().optional(),
    book: z.string().optional(),
    chapter: z.coerce.number().int().positive().optional(),
    testament: z.enum(['OT', 'NT']).optional(),
    limit: z.coerce.number().int().min(1).max(100).default(20),
    offset: z.coerce.number().int().min(0).default(0),
});

/**
 * GET /search
 * Full-text search across verses
 */
searchRouter.get('/', async (req, res) => {
    // Validate query parameters
    const parseResult = searchQuerySchema.safeParse(req.query);

    if (!parseResult.success) {
        return res.status(400).json({
            success: false,
            error: 'Invalid query parameters',
            details: parseResult.error.errors,
        });
    }

    const { q, translation, book, chapter, testament, limit, offset } = parseResult.data;

    // Validate book if provided
    if (book && !isValidBookAbbrev(book)) {
        return res.status(400).json({
            success: false,
            error: `Invalid book abbreviation: '${book}'`,
        });
    }

    // Resolve translation code to ID
    let translationId: string | undefined;
    if (translation) {
        const trans = await prisma.translation.findUnique({
            where: { code: translation.toUpperCase() },
        });
        if (!trans) {
            return res.status(404).json({
                success: false,
                error: `Translation '${translation}' not found`,
            });
        }
        translationId = trans.id;
    }

    try {
        const startTime = Date.now();

        const results = await searchVerses(q, {
            translationId,
            book: book?.toUpperCase(),
            chapter,
            testament,
            limit,
            offset,
        });

        const processingTimeMs = Date.now() - startTime;

        // Fetch translation info for each result
        const translationIds = [...new Set(results.hits.map((h) => h.translationId as string))];
        const translations = await prisma.translation.findMany({
            where: { id: { in: translationIds } },
            select: { id: true, code: true, name: true },
        });
        const translationMap = Object.fromEntries(translations.map((t) => [t.id, t]));

        res.json({
            success: true,
            data: {
                query: q,
                total: results.estimatedTotalHits || results.hits.length,
                processingTimeMs,
                filters: {
                    translation: translation?.toUpperCase(),
                    book: book?.toUpperCase(),
                    chapter,
                    testament,
                },
                results: results.hits.map((hit) => ({
                    verse: {
                        id: hit.id,
                        reference: hit.reference,
                        book: hit.book,
                        chapter: hit.chapter,
                        verse: hit.verse,
                        text: hit.text,
                    },
                    translation: translationMap[hit.translationId as string],
                    highlights: hit._formatted?.text ? [hit._formatted.text as string] : [],
                    score: hit._rankingScore,
                })),
            },
        });
    } catch (error) {
        console.error('Search error:', error);
        res.status(500).json({
            success: false,
            error: 'Search failed',
        });
    }
});
