import * as Chart from '../models/Account.js';
import { pool } from '../config/database.js';

// Get all accounts
export const getAllAccounts = async (req, res) => {
  try {
    const accounts = await Chart.getAllAccounts();
    res.json(accounts);
  } catch (err) {
    console.error('Error fetching accounts:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

// Add a new account
export const addAccount = async (req, res) => {
  try {
    const accountData = req.body;
    const newAccount = await Chart.addAccount(accountData);
    res.status(201).json(newAccount);
  } catch (err) {
    console.error('Error adding account:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

// Edit an account
export const editAccount = async (req, res) => {
  try {
    const { id } = req.params;
    const accountData = req.body;
    const updatedAccount = await Chart.editAccount(id, accountData);
    if (!updatedAccount) {
      return res.status(404).json({ message: 'Account not found' });
    }
    res.json(updatedAccount);
  } catch (err) {
    console.error('Error editing account:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

// Deactivate an account (soft delete) with reference checks
export const deactivateAccount = async (req, res) => {
  try {
    const { id } = req.params;

    // Check references in journal_entries
    const [jeRows] = await pool.query(
      'SELECT COUNT(*) AS cnt FROM journal_entries WHERE account_id = ?',
      [id]
    );
    const jeCount = Number(jeRows[0]?.cnt || 0);

    // Check references in adjusting_entries
    const [adjRows] = await pool.query(
      'SELECT COUNT(*) AS cnt FROM adjusting_entries WHERE account_id = ?',
      [id]
    );
    const adjCount = Number(adjRows[0]?.cnt || 0);

    if (jeCount > 0 || adjCount > 0) {
      return res.status(400).json({
        message: `Account cannot be deactivated — referenced by journal_entries: ${jeCount}, adjusting_entries: ${adjCount}. Reassign or remove references first.`,
      });
    }

    const deactivated = await Chart.deactivateAccount(id);
    if (!deactivated) {
      return res.status(404).json({ message: 'Account not found' });
    }
    res.json({ message: 'Account deactivated successfully' });
  } catch (err) {
    console.error('Error deactivating account:', err);
    res.status(500).json({ message: 'Server error' });
  }
};