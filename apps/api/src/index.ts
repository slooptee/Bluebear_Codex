import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { healthRouter } from './routes/health.js';
import { translationsRouter } from './routes/translations.js';
import { versesRouter } from './routes/verses.js';
import { searchRouter } from './routes/search.js';
import { graphRouter } from './routes/graph.js';

const app = express();
const PORT = process.env.PORT || 3001;

// Parse allowed origins from env
const allowedOrigins = (process.env.CORS_ORIGINS || 'http://localhost:3000')
    .split(',')
    .map((o) => o.trim());

// Middleware
app.use(
    cors({
        origin: allowedOrigins,
        credentials: true,
    })
);
app.use(express.json());

// Routes
app.use('/health', healthRouter);
app.use('/translations', translationsRouter);
app.use('/verses', versesRouter);
app.use('/search', searchRouter);
app.use('/graph', graphRouter);

// 404 handler
app.use((_req, res) => {
    res.status(404).json({ success: false, error: 'Not found' });
});

// Error handler
app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    console.error('Unhandled error:', err);
    res.status(500).json({
        success: false,
        error: process.env.NODE_ENV === 'production' ? 'Internal server error' : err.message,
    });
});

app.listen(PORT, () => {
    console.info(`🐻 Bluebear Codex API running on http://localhost:${PORT}`);
});

export { app };
