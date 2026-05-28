import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { errorHandler } from './middleware/errorHandler';
import tenantRoutes from './api/tenantRoutes';
import documentRoutes from './api/documentRoutes';
import queryRoutes from './api/queryRoutes';
import { pool } from './models/db';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Health Check
app.get('/health', async (req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ status: 'ok', db: 'connected' });
  } catch (error) {
    res.status(500).json({ status: 'error', db: 'disconnected' });
  }
});

// Routes
app.use('/tenant', tenantRoutes);
app.use('/tenant/:tenantId/documents', documentRoutes);
app.use('/tenant/:tenantId/query', queryRoutes);

// Global Error Handler
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});

export default app;
