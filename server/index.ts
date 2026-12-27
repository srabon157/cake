import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import mongoose from 'mongoose';
import { validateServerEnv } from './config/env.ts';
import { connectDatabase, getMongoStatusLabel } from './config/db.ts';
import { sanitizeMongoInput } from './middleware/sanitize.ts';
import publicRoutes from './routes/public.ts';
import adminRoutes from './routes/admin.ts';

const app = express();
const PORT = Number(process.env.PORT) || 5000;

app.use(helmet());

const allowedOrigins = process.env.CLIENT_URL
  ? process.env.CLIENT_URL.split(',').map((o) => o.trim())
  : true;

app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
  })
);

app.use(express.json({ limit: '5mb' }));
app.use(sanitizeMongoInput);
app.use('/uploads', express.static(path.join(process.cwd(), 'public', 'uploads')));

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 25,
  message: { error: 'Too many login attempts. Please try again later.' },
});

const orderLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  max: 40,
  message: { error: 'Too many order requests. Please try again shortly.' },
});

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    server: 'running',
    mongodb: getMongoStatusLabel(),
    database: mongoose.connection.name || null,
    environment: process.env.NODE_ENV || 'development',
    service: 'Crave & Bake API',
  });
});

app.use('/api/admin/login', authLimiter);
app.use('/api/orders', orderLimiter);
app.use('/api', publicRoutes);
app.use('/api/admin', adminRoutes);

async function start() {
  validateServerEnv();
  await connectDatabase();

  app.listen(PORT, () => {
    console.log(`Crave & Bake API listening on http://localhost:${PORT}`);
  });
}

start().catch((err) => {
  console.error('Server startup error:', err.message || err);
  process.exit(1);
});
