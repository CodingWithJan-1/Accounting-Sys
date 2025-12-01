import express from 'express';
import {
  getAllLedgers,
  createLedger,
  getLedgerById,
  updateLedger,
  deleteLedger
} from '../controllers/ledgerController.js';

const router = express.Router();

// Route to get all ledger entries
router.get('/', getAllLedgers);

// Route to create a new ledger entry
router.post('/', createLedger);

// Route to get a specific ledger entry by ID
router.get('/:id', getLedgerById);

// Route to update a specific ledger entry by ID
router.put('/:id', updateLedger);

// Route to delete a specific ledger entry by ID
router.delete('/:id', deleteLedger);

export default router; // Ensure this is a default export