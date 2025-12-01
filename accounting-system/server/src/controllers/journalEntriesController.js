import { pool } from '../config/database.js';

// Fetch all journal entries
export const getAllJournalEntries = async (req, res) => {
  try {
    const sql = `
      SELECT je.id, v.jev_number, v.voucher_number, v.date_issued AS date, v.payee, v.description AS voucher_description,
             coa.account_name, je.entry_type,
             CASE WHEN je.entry_type = 'DEBIT' THEN je.amount ELSE NULL END AS debit,
             CASE WHEN je.entry_type = 'CREDIT' THEN je.amount ELSE NULL END AS credit,
             u.username AS prepared_by, je.created_at, je.description AS journal_description
      FROM journal_entries je
      LEFT JOIN vouchers v ON je.voucher_id = v.id
      LEFT JOIN chart_of_accounts coa ON je.account_id = coa.id
      LEFT JOIN users u ON je.prepared_by = u.id
    `;
    const [rows] = await pool.query(sql);
    res.json(rows);
  } catch (err) {
    console.error('Error fetching journal entries:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

// Fetch journal entry by ID
export const getJournalEntryById = async (req, res) => {
  const { id } = req.params;
  try {
    const sql = `
      SELECT je.id, je.jev_number, je.date, v.voucher_number, coa.account_name, je.entry_type,
             CASE WHEN je.entry_type = 'DEBIT' THEN je.amount ELSE NULL END AS debit,
             CASE WHEN je.entry_type = 'CREDIT' THEN je.amount ELSE NULL END AS credit,
             u.username AS prepared_by, je.created_at
      FROM journal_entries je
      LEFT JOIN vouchers v ON je.voucher_id = v.id
      LEFT JOIN chart_of_accounts coa ON je.account_id = coa.id
      LEFT JOIN users u ON je.prepared_by = u.id
      WHERE je.id = ?
    `;
    const [rows] = await pool.query(sql, [id]);
    if (rows.length === 0) {
      return res.status(404).json({ message: 'Journal entry not found' });
    }
    res.json(rows[0]);
  } catch (err) {
    console.error('Error fetching journal entry:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

// Create a new journal entry
export const createJournalEntry = async (req, res) => {
  const { voucher_id, account_id, entry_type, amount, description, prepared_by } = req.body;

  try {
    // Fetch voucher details
    const sqlVoucher = `SELECT jev_number, voucher_number, date_issued, payee, description FROM vouchers WHERE id = ?`;
    const [voucherDetails] = await pool.query(sqlVoucher, [voucher_id]);

    if (voucherDetails.length === 0) {
      return res.status(404).json({ message: 'Voucher not found' });
    }

    // Insert journal entry
    const sqlJournalEntry = `
      INSERT INTO journal_entries (voucher_id, account_id, entry_type, amount, description, prepared_by)
      VALUES (?, ?, ?, ?, ?, ?)
    `;
    const [result] = await pool.query(sqlJournalEntry, [
      voucher_id,
      account_id,
      entry_type,
      amount,
      description || voucherDetails[0].description, // Use voucher description if not provided
      prepared_by,
    ]);

    res.status(201).json({ message: 'Journal entry created successfully', journal_entry_id: result.insertId });
  } catch (err) {
    console.error('Error creating journal entry:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

// Update a journal entry
export const updateJournalEntry = async (req, res) => {
  const { id } = req.params;
  const { account_id, entry_type, amount, description } = req.body;
  try {
    const sql = `
      UPDATE journal_entries
      SET account_id = ?, entry_type = ?, amount = ?, description = ?
      WHERE id = ?
    `;
    const [result] = await pool.query(sql, [account_id, entry_type, amount, description, id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Journal entry not found' });
    }
    res.json({ message: 'Journal entry updated successfully' });
  } catch (err) {
    console.error('Error updating journal entry:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

// Delete a journal entry
export const deleteJournalEntry = async (req, res) => {
  const { id } = req.params;
  try {
    const sql = `DELETE FROM journal_entries WHERE id = ?`;
    const [result] = await pool.query(sql, [id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Journal entry not found' });
    }
    res.json({ message: 'Journal entry deleted successfully' });
  } catch (err) {
    console.error('Error deleting journal entry:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

// Validate balanced entries
export const validateBalancedEntries = async (req, res) => {
  const { entries } = req.body;
  const totalDebit = entries.filter((e) => e.entry_type === 'DEBIT').reduce((sum, e) => sum + e.amount, 0);
  const totalCredit = entries.filter((e) => e.entry_type === 'CREDIT').reduce((sum, e) => sum + e.amount, 0);
  if (totalDebit !== totalCredit) {
    return res.status(400).json({ message: 'Entries are not balanced' });
  }
  res.json({ message: 'Entries are balanced' });
};