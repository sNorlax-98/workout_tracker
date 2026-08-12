import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { connectDB, disconnectDB } from './config/db.js';
import { notFound, errorHandler } from './middleware/errorHandler.js';

import authRoutes from './routes/authRoutes.js';
import exerciseRoutes from './routes/exerciseRoutes.js';
import workoutRoutes from './routes/workoutRoutes.js';
import templateRoutes from './routes/templateRoutes.js';
import statsRoutes from './routes/statsRoutes.js';

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  credentials: true
}));
app.use(express.json());

app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));

app.use('/api/auth', authRoutes);
app.use('/api/exercises', exerciseRoutes);
app.use('/api/workouts', workoutRoutes);
app.use('/api/templates', templateRoutes);
app.use('/api/stats', statsRoutes);

app.use(notFound);
app.use(errorHandler);

// Graceful shutdown so the in-memory mongod is stopped cleanly.
process.on('SIGINT', async () => {
  await disconnectDB();
  process.exit(0);
});

try {
  await connectDB();
  const server = app.listen(PORT, () => {
    console.log(`API listening on http://localhost:${PORT}`);
  });
  server.on('error', async (err) => {
    console.error(`Failed to bind port ${PORT}:`, err.message);
    await disconnectDB();
    process.exit(1);
  });
} catch (err) {
  console.error('Failed to start server:', err);
  await disconnectDB();
  process.exit(1);
}
