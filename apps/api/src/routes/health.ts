import { Router } from 'express';
import { prisma } from '../lib/prisma.js';
import { meili } from '../lib/meilisearch.js';

export const healthRouter = Router();

healthRouter.get('/', async (_req, res) => {
    const checks: Record<string, { status: 'ok' | 'error'; latency?: number; error?: string }> = {};

    // Check database
    const dbStart = Date.now();
    try {
        await prisma.$queryRaw`SELECT 1`;
        checks.database = { status: 'ok', latency: Date.now() - dbStart };
    } catch (error) {
        checks.database = {
            status: 'error',
            error: error instanceof Error ? error.message : 'Unknown error',
        };
    }

    // Check Meilisearch
    const meiliStart = Date.now();
    try {
        await meili.health();
        checks.meilisearch = { status: 'ok', latency: Date.now() - meiliStart };
    } catch (error) {
        checks.meilisearch = {
            status: 'error',
            error: error instanceof Error ? error.message : 'Unknown error',
        };
    }

    const allHealthy = Object.values(checks).every((c) => c.status === 'ok');

    res.status(allHealthy ? 200 : 503).json({
        success: allHealthy,
        status: allHealthy ? 'healthy' : 'degraded',
        checks,
        timestamp: new Date().toISOString(),
    });
});
