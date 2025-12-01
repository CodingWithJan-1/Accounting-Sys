import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors'; // Import CORS middleware
dotenv.config();

import authRoutes from './routes/authRoutes.js'; // Default import
import protectedRoute from './routes/protectedRoute.js';
import userRoutes from './routes/userRoutes.js';
import chartRoutes from './routes/chartRoutes.js';
import voucherRoutes from './routes/voucherRoutes.js';
import dashboardRoutes from './routes/dashboardRoutes.js';
import journalEntriesRoutes from './routes/journalEntriesRoutes.js';
import generalLedgerRoutes from './routes/generalLedgerRoutes.js';
import trialBalanceRoutes from './routes/trialBalanceRoutes.js';
import adjustingEntriesRoutes from './routes/adjustingEntriesRoutes.js';

import { pool, testConnection } from './config/database.js';

const app = express();
const PORT = process.env.PORT || 5000;

// Enable CORS
app.use(cors()); // Allow all origins
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/protected', protectedRoute);
app.use('/api/users', userRoutes);
app.use('/api/chart-of-accounts', chartRoutes);
app.use('/api/vouchers', voucherRoutes);
app.use('/api/accounts', chartRoutes);
// mount journal entries routes
app.use('/api/journal-entries', journalEntriesRoutes);
app.use('/api/general-ledger', generalLedgerRoutes);
app.use('/api/trial-balance', trialBalanceRoutes);
app.use('/api/adjusting-entries', adjustingEntriesRoutes);

(async () => {
  try {
    await testConnection();
    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });
  } catch (err) {
    console.error('DB connection failed:', err);
    process.exit(1);
  }
})();

const shutdown = async () => {
  console.log('Shutting down server...');
  try {
    await pool.end();
    console.log('MySQL pool closed.');
  } catch (e) {
    console.error('Error closing MySQL pool:', e);
  }
  process.exit(0);
};

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

export default app;