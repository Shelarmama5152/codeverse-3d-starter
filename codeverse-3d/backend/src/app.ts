import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import healthRouter from './routes/health.js';
import executionRouter from './routes/execution.js';

const app = express();
app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_ORIGIN ?? 'http://localhost:5173' }));
app.use(express.json({ limit: '32kb' }));
app.use('/api/health', healthRouter);
app.use('/api/execution', executionRouter);
app.use((_req, res) => res.status(404).json({ error: 'Route not found' }));
export default app;
