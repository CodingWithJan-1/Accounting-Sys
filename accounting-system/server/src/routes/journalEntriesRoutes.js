import express from 'express';
import {
  getAllJournalEntries,
  getJournalEntryById,
  createJournalEntry,
  updateJournalEntry,
  deleteJournalEntry,
  validateBalancedEntries,
} from '../controllers/journalEntriesController.js';

const router = express.Router();

// Fetch all journal entries
router.get('/', getAllJournalEntries);

// Fetch journal entry by ID
router.get('/:id', getJournalEntryById);

// Create a new journal entry
router.post('/', createJournalEntry);

// Update a journal entry
router.put('/:id', updateJournalEntry);

// Delete a journal entry
router.delete('/:id', deleteJournalEntry);

// Validate balanced entries
router.post('/validate', validateBalancedEntries);

export default router;