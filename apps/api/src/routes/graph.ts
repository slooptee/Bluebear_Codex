import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { parseVerseRef, BOOK_BY_ABBREV, formatVerseRef } from '@bluebear-codex/shared';

export const graphRouter = Router();

// Query validation schema
const graphQuerySchema = z.object({
    depth: z.coerce.number().int().min(1).max(3).default(1),
    minWeight: z.coerce.number().min(0).max(1).default(0),
    translation: z.string().optional(),
});

/**
 * GET /graph/:ref
 * Get cross-reference graph centered on a verse
 */
graphRouter.get('/:ref', async (req, res) => {
    const { ref } = req.params;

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
            error: `Invalid verse reference format: '${ref}'`,
        });
    }

    const bookInfo = BOOK_BY_ABBREV[parsed.book];
    if (!bookInfo) {
        return res.status(400).json({
            success: false,
            error: `Unknown book abbreviation: '${parsed.book}'`,
        });
    }

    // Validate query params
    const parseResult = graphQuerySchema.safeParse(req.query);
    if (!parseResult.success) {
        return res.status(400).json({
            success: false,
            error: 'Invalid query parameters',
            details: parseResult.error.errors,
        });
    }

    const { depth, minWeight, translation } = parseResult.data;
    const centerRef = formatVerseRef(parsed);

    try {
        // BFS to collect nodes up to requested depth
        const visitedRefs = new Set<string>([centerRef]);
        const allRefs: string[] = [centerRef];
        const allEdges: Array<{ source: string; target: string; weight: number; type: string | null }> =
            [];

        let currentLevel = [centerRef];

        for (let d = 0; d < depth; d++) {
            if (currentLevel.length === 0) break;

            // Find all cross-refs from/to current level
            const crossRefs = await prisma.crossRef.findMany({
                where: {
                    AND: [
                        {
                            OR: [{ fromRef: { in: currentLevel } }, { toRef: { in: currentLevel } }],
                        },
                        { weight: { gte: minWeight } },
                    ],
                },
            });

            const nextLevel: string[] = [];

            for (const xref of crossRefs) {
                // Determine which ref is new
                const otherRef = currentLevel.includes(xref.fromRef) ? xref.toRef : xref.fromRef;

                // Add edge (always from->to as stored)
                allEdges.push({
                    source: xref.fromRef,
                    target: xref.toRef,
                    weight: xref.weight,
                    type: xref.type,
                });

                // Track new nodes
                if (!visitedRefs.has(otherRef)) {
                    visitedRefs.add(otherRef);
                    allRefs.push(otherRef);
                    nextLevel.push(otherRef);
                }
            }

            currentLevel = nextLevel;
        }

        // Fetch verse text for all nodes
        let translationId: string | undefined;
        if (translation) {
            const trans = await prisma.translation.findUnique({
                where: { code: translation.toUpperCase() },
            });
            translationId = trans?.id;
        }

        const verseTexts = await prisma.verse.findMany({
            where: {
                reference: { in: allRefs },
                ...(translationId ? { translationId } : {}),
            },
            select: {
                reference: true,
                book: true,
                chapter: true,
                verse: true,
                text: true,
            },
        });

        // Create a map for quick lookup (use first translation found if multiple)
        const verseMap = new Map<string, (typeof verseTexts)[0]>();
        for (const v of verseTexts) {
            if (!verseMap.has(v.reference)) {
                verseMap.set(v.reference, v);
            }
        }

        // Build nodes array
        const nodes = allRefs.map((refStr) => {
            const verseData = verseMap.get(refStr);
            const parsedRef = parseVerseRef(refStr);
            return {
                id: refStr,
                ref: refStr,
                text: verseData?.text || '',
                book: parsedRef?.book || '',
                chapter: parsedRef?.chapter || 0,
                verse: parsedRef?.verse || 0,
            };
        });

        // Deduplicate edges
        const edgeKey = (e: { source: string; target: string }) => `${e.source}->${e.target}`;
        const uniqueEdges = [...new Map(allEdges.map((e) => [edgeKey(e), e])).values()];

        res.json({
            success: true,
            data: {
                centerRef,
                depth,
                minWeight,
                nodes,
                edges: uniqueEdges,
            },
        });
    } catch (error) {
        console.error('Graph error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to build graph',
        });
    }
});
