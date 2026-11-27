import 'dotenv/config';
import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import authRoutes from './routes/auth.js';
import scanRoutes from './routes/scans.js';

const app = express();
app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173' }));
app.use(express.json({ limit: '20kb' }));
app.use('/api', rateLimit({ windowMs: 15 * 60 * 1000, limit: 150 }));
app.get('/api/health', (_req, res) => res.json({ status: 'ok', service: 'CyberGuard API' }));
app.use('/api/auth', authRoutes);
app.use('/api/scans', scanRoutes);
app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(err.status || 500).json({ message: err.message || 'Internal server error' });
});

const port = process.env.PORT || 5000;
try {
  await mongoose.connect(process.env.MONGODB_URI);
  app.listen(port, () => console.log(`CyberGuard API running on http://localhost:${port}`));
} catch (error) {
  console.error('Database connection failed:', error.message);
  process.exit(1);
}
