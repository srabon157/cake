import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import cors from 'cors';
import helmet from 'helmet';
import mongoose from 'mongoose';
import { connectDatabase, getMongoStatusLabel } from '../server/config/db.ts';
import { sanitizeMongoInput } from '../server/middleware/sanitize.ts';
import publicRoutes from '../server/routes/public.ts';
import adminRoutes from '../server/routes/admin.ts';

const app = express();

app.use(helmet());
app.use(
  cors({
    origin: true,
    credentials: true,
  })
);
app.use(express.json({ limit: '5mb' }));
app.use(sanitizeMongoInput);
app.use('/uploads', express.static(path.join(process.cwd(), 'public', 'uploads')));

let dbPromise: Promise<void> | null = null;
async function ensureDb() {
  if (mongoose.connection.readyState === 1) return;
  if (!dbPromise) {
    dbPromise = connectDatabase().catch((err) => {
      dbPromise = null;
      throw err;
    });
  }
  await dbPromise;
}

app.use(async (_req, _res, next) => {
  try {
    await ensureDb();
    next();
  } catch (err) {
    next(err);
  }
});

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    server: 'running',
    mongodb: getMongoStatusLabel(),
    database: mongoose.connection.name || null,
    environment: process.env.NODE_ENV || 'production',
    service: 'Crave & Bake API',
  });
});

app.use('/api', publicRoutes);
app.use('/api/admin', adminRoutes);

app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('Vercel API Error:', err);
  res.status(500).json({ error: err?.message || 'Internal server error' });
});

export default app;
