import express from 'express';
import { getGeneralLedger } from '../controllers/generalLedgerController.js';

const router = express.Router();

// GET /api/general-ledger?account_id=...&from=YYYY-MM-DD&to=YYYY-MM-DD&page=&pageSize=
router.get('/', getGeneralLedger);

export default router;