import express from 'express';
import {
  getAllAccounts,
  addAccount,
  editAccount,
  deactivateAccount,
} from '../controllers/chartController.js';

const router = express.Router();

// Get all accounts
router.get('/', getAllAccounts);

// Add a new account
router.post('/', addAccount);

// Edit an account
router.put('/:id', editAccount);

// Deactivate an account
router.delete('/:id', deactivateAccount);

export default router;