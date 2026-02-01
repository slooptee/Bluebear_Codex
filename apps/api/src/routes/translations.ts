import { Router } from 'express';
import { prisma } from '../lib/prisma.js';

export const translationsRouter = Router();

/**
 * GET /translations
 * List all available translations with their provenance info
 */
translationsRouter.get('/', async (_req, res) => {
    try {
        const translations = await prisma.translation.findMany({
            include: {
                source: {
                    select: {
                        id: true,
                        name: true,
                        url: true,
                        license: true,
                        licenseUrl: true,
                        notes: true,
                        acquiredAt: true,
                    },
                },
                _count: {
                    select: { verses: true },
                },
            },
            orderBy: { code: 'asc' },
        });

        res.json({
            success: true,
            data: translations.map((t) => ({
                id: t.id,
                code: t.code,
                name: t.name,
                language: t.language,
                verseCount: t._count.verses,
                source: t.source,
                createdAt: t.createdAt,
            })),
        });
    } catch (error) {
        console.error('Error fetching translations:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to fetch translations',
        });
    }
});

/**
 * GET /translations/:code
 * Get a single translation with full provenance
 */
translationsRouter.get('/:code', async (req, res) => {
    const { code } = req.params;

    try {
        const translation = await prisma.translation.findUnique({
            where: { code: code?.toUpperCase() },
            include: {
                source: true,
            },
        });

        if (!translation) {
            return res.status(404).json({
                success: false,
                error: `Translation '${code}' not found`,
            });
        }

        res.json({
            success: true,
            data: translation,
        });
    } catch (error) {
        console.error('Error fetching translation:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to fetch translation',
        });
    }
});
