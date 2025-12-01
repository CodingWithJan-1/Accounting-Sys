import express from 'express';
import {
  getFinancialSummary,
  getRecentVouchers,
  getPendingActions,
} from '../controllers/dashboardController.js';

const router = express.Router();

router.get('/financial-summary', getFinancialSummary);
router.get('/vouchers/recent', getRecentVouchers);
router.get('/pending-actions', getPendingActions);

export default router;