import express from 'express';
import { getTrialBalance } from '../controllers/trialBalanceController.js';

const router = express.Router();

// GET /api/trial-balance?from=YYYY-MM-DD&to=YYYY-MM-DD&page=&pageSize=
router.get('/', getTrialBalance);

export default router;