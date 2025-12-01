import * as Ledger from '../models/Ledger.js';

export const getAllLedgers = async (req, res) => {
  try {
    const ledgers = await Ledger.getAllLedgerEntries();
    return res.status(200).json({ ledgers });
  } catch (err) {
    console.error('Error fetching ledgers:', err);
    return res.status(500).json({ message: 'Server error' });
  }
};

export const createLedger = async (req, res) => {
  try {
    const { accountId, date, description, debit, credit, balance } = req.body;
    if (!accountId || !date || !description) {
      return res.status(400).json({ message: 'Account ID, date, and description are required' });
    }

    const ledgerEntry = await Ledger.createLedgerEntry({ accountId, date, description, debit, credit, balance });
    return res.status(201).json({ ledgerEntry });
  } catch (err) {
    console.error('Error creating ledger entry:', err);
    return res.status(500).json({ message: 'Server error' });
  }
};

export const getLedgerById = async (req, res) => {
  try {
    const { id } = req.params;
    const ledgerEntry = await Ledger.getLedgerEntriesByAccount(id);
    if (!ledgerEntry) {
      return res.status(404).json({ message: 'Ledger entry not found' });
    }
    return res.status(200).json({ ledgerEntry });
  } catch (err) {
    console.error('Error fetching ledger entry:', err);
    return res.status(500).json({ message: 'Server error' });
  }
};

export const updateLedger = async (req, res) => {
  try {
    const { id } = req.params;
    const { description, debit, credit, balance } = req.body;
    const updatedLedger = await Ledger.updateLedgerEntry(id, { description, debit, credit, balance });
    if (!updatedLedger) {
      return res.status(404).json({ message: 'Ledger entry not found' });
    }
    return res.status(200).json({ updatedLedger });
  } catch (err) {
    console.error('Error updating ledger entry:', err);
    return res.status(500).json({ message: 'Server error' });
  }
};

export const deleteLedger = async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await Ledger.deleteLedgerEntry(id);
    if (!deleted) {
      return res.status(404).json({ message: 'Ledger entry not found' });
    }
    return res.status(200).json({ message: 'Ledger entry deleted' });
  } catch (err) {
    console.error('Error deleting ledger entry:', err);
    return res.status(500).json({ message: 'Server error' });
  }
};