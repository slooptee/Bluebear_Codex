import { Router } from 'express';
import { prisma } from '../lib/prisma.js';
import { parseVerseRef, BOOK_BY_ABBREV } from '@bluebear-codex/shared';

export const versesRouter = Router();

/**
 * GET /verses/:ref
 * Get a specific verse by reference (e.g., GEN.1.1)
 * Optional query param: ?translation=WEB
 */
versesRouter.get('/:ref', async (req, res) => {
    const { ref } = req.params;
    const { translation } = req.query;

    if (!ref) {
        return res.status(400).json({
            success: false,
            error: 'Verse reference is required',
        });
    }

    const parsed = parseVerseRef(ref);
    if (!parsed) {
        return res.status(400).json({
            success: false,
            error: `Invalid verse reference format: '${ref}'. Expected format: BOOK.CHAPTER.VERSE (e.g., GEN.1.1)`,
        });
    }

    // Validate book
    const bookInfo = BOOK_BY_ABBREV[parsed.book];
    if (!bookInfo) {
        return res.status(400).json({
            success: false,
            error: `Unknown book abbreviation: '${parsed.book}'`,
        });
    }

    try {
        const whereClause: Record<string, unknown> = {
            book: parsed.book,
            chapter: parsed.chapter,
            verse: parsed.verse,
        };

        // If translation specified, filter by it
        if (translation && typeof translation === 'string') {
            const trans = await prisma.translation.findUnique({
                where: { code: translation.toUpperCase() },
            });
            if (!trans) {
                return res.status(404).json({
                    success: false,
                    error: `Translation '${translation}' not found`,
                });
            }
            whereClause.translationId = trans.id;
        }

        const verses = await prisma.verse.findMany({
            where: whereClause,
            include: {
                translation: {
                    select: {
                        id: true,
                        code: true,
                        name: true,
                    },
                },
            },
        });

        if (verses.length === 0) {
            return res.status(404).json({
                success: false,
                error: `No verses found for reference: ${ref}`,
            });
        }

        res.json({
            success: true,
            data: {
                reference: ref.toUpperCase(),
                book: bookInfo,
                chapter: parsed.chapter,
                verse: parsed.verse,
                verses: verses.map((v) => ({
                    id: v.id,
                    text: v.text,
                    translation: v.translation,
                })),
            },
        });
    } catch (error) {
        console.error('Error fetching verse:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to fetch verse',
        });
    }
});

/**
 * GET /verses/chapter/:book/:chapter
 * Get all verses for a chapter
 */
versesRouter.get('/chapter/:book/:chapter', async (req, res) => {
    const { book, chapter } = req.params;
    const { translation } = req.query;

    const bookAbbrev = book?.toUpperCase();
    const chapterNum = parseInt(chapter || '', 10);

    // Validate book
    const bookInfo = BOOK_BY_ABBREV[bookAbbrev || ''];
    if (!bookInfo) {
        return res.status(400).json({
            success: false,
            error: `Unknown book abbreviation: '${book}'`,
        });
    }

    // Validate chapter
    if (isNaN(chapterNum) || chapterNum < 1 || chapterNum > bookInfo.chapters) {
        return res.status(400).json({
            success: false,
            error: `Invalid chapter ${chapter} for ${bookInfo.name}. Valid range: 1-${bookInfo.chapters}`,
        });
    }

    try {
        const whereClause: Record<string, unknown> = {
            book: bookAbbrev,
            chapter: chapterNum,
        };

        // If translation specified, filter by it
        if (translation && typeof translation === 'string') {
            const trans = await prisma.translation.findUnique({
                where: { code: translation.toUpperCase() },
            });
            if (!trans) {
                return res.status(404).json({
                    success: false,
                    error: `Translation '${translation}' not found`,
                });
            }
            whereClause.translationId = trans.id;
        }

        const verses = await prisma.verse.findMany({
            where: whereClause,
            include: {
                translation: {
                    select: { code: true, name: true },
                },
            },
            orderBy: [{ translationId: 'asc' }, { verse: 'asc' }],
        });

        res.json({
            success: true,
            data: {
                book: bookInfo,
                chapter: chapterNum,
                verses: verses.map((v) => ({
                    id: v.id,
                    verse: v.verse,
                    reference: v.reference,
                    text: v.text,
                    translation: v.translation,
                })),
            },
        });
    } catch (error) {
        console.error('Error fetching chapter:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to fetch chapter',
        });
    }
});
