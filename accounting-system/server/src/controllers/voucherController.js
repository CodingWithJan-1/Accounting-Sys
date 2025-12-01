import { pool } from '../config/database.js';
import * as Voucher from '../models/Voucher.js';

// Function to generate the next sequential voucher number
const generateSequentialVoucherNumber = async () => {
  const sql = `SELECT MAX(CAST(SUBSTRING(voucher_number, 5) AS UNSIGNED)) AS max_number FROM vouchers WHERE voucher_number LIKE 'VCH-%'`;
  const [rows] = await pool.query(sql);
  const maxNumber = rows[0]?.max_number || 0;
  const nextNumber = maxNumber + 1;
  return `VCH-${nextNumber.toString().padStart(6, '0')}`; // Pads the number with leading zeros
};

// Get all vouchers
export const getAllVouchers = async (req, res) => {
  try {
    const vouchers = await Voucher.getAllVouchers();
    res.json(vouchers);
  } catch (err) {
    console.error('Error fetching vouchers:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

// Get a specific voucher
export const getVoucherById = async (req, res) => {
  try {
    const { id } = req.params;
    const voucher = await Voucher.getVoucherById(id);
    if (!voucher) {
      return res.status(404).json({ message: 'Voucher not found' });
    }
    res.json(voucher);
  } catch (err) {
    console.error('Error fetching voucher:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

// Create a new voucher
export const createVoucher = async (req, res) => {
  const connection = await pool.getConnection();
  try {
    const {
      voucher_type,
      date_issued,
      payee,
      description,
      total_amount,
      prepared_by,
      lines, // expect array: [{ account_id, debit, credit, description, payee }]
    } = req.body;

    if (!Array.isArray(lines) || lines.length === 0) {
      return res.status(400).json({ message: 'Voucher must include at least one line.' });
    }

    // Validate lines and compute totals
    let totalDebit = 0;
    let totalCredit = 0;
    for (const [i, l] of lines.entries()) {
      const debit = Number(l.debit || 0);
      const credit = Number(l.credit || 0);

      if ((!l.account_id && l.account_id !== 0) || (debit === 0 && credit === 0)) {
        return res.status(400).json({ message: `Line ${i + 1} is invalid: provide account_id and amount (debit or credit).` });
      }
      if (debit > 0 && credit > 0) {
        return res.status(400).json({ message: `Line ${i + 1} is invalid: cannot have both debit and credit amounts.` });
      }
      if (debit < 0 || credit < 0) {
        return res.status(400).json({ message: `Line ${i + 1} is invalid: amounts must be non-negative.` });
      }

      totalDebit += debit;
      totalCredit += credit;
    }

    if (totalDebit !== totalCredit) {
      return res.status(400).json({ message: 'Voucher is not balanced: total debits must equal total credits.' });
    }

    // Optional: ensure total_amount matches totals (if provided)
    const computedTotal = totalDebit || totalCredit || 0;
    const finalTotal = Number(total_amount || computedTotal);
    if (finalTotal !== computedTotal) {
      // not fatal — but warn / normalize by using computedTotal
      // return res.status(400).json({ message: 'total_amount does not match line totals.' });
      // normalize:
    }

    const voucher_number = await generateSequentialVoucherNumber();

    // generate unique JEV number within the same transaction/connection
    const [jevRows] = await connection.query(
      `SELECT MAX(CAST(SUBSTRING(jev_number, 5) AS UNSIGNED)) AS max_number
       FROM vouchers
       WHERE jev_number LIKE 'JEV-%'`
    );
    const maxJev = jevRows[0]?.max_number || 0;
    const jev_number = `JEV-${(maxJev + 1).toString().padStart(6, '0')}`;

    await connection.beginTransaction();

    // Insert voucher header
    const sqlVoucher = `INSERT INTO vouchers (voucher_type, voucher_number, jev_number, date_issued, payee, description, total_amount, prepared_by)
                        VALUES (?, ?, ?, ?, ?, ?, ?, ?)`;
    const [voucherResult] = await connection.query(sqlVoucher, [
      voucher_type || null,
      voucher_number,
      jev_number,
      date_issued || null,
      payee || null,
      description || null,
      finalTotal,
      prepared_by || null,
    ]);

    const voucherId = voucherResult.insertId;

    // Insert each journal entry line separately (one DB row per line)
    const sqlJournalEntry = `INSERT INTO journal_entries (voucher_id, account_id, entry_type, amount, prepared_by, description)
                             VALUES (?, ?, ?, ?, ?, ?)`;

    for (const l of lines) {
      const debit = Number(l.debit || 0);
      const credit = Number(l.credit || 0);
      const entry_type = debit > 0 ? 'DEBIT' : 'CREDIT';
      const amount = debit > 0 ? debit : credit;
      await connection.query(sqlJournalEntry, [
        voucherId,
        l.account_id,
        entry_type,
        amount,
        prepared_by || null,
        l.description || null,
      ]);
    }

    await connection.commit();
    res.status(201).json({ message: 'Voucher created successfully', voucherId });
  } catch (err) {
    await connection.rollback();
    console.error('Error creating voucher:', err);
    res.status(500).json({ message: 'Server error' });
  } finally {
    connection.release();
  }
};

// Post a voucher to the general ledger
export const postVoucher = async (req, res) => {
  const { id } = req.params;
  const connection = await pool.getConnection();
  try {
    // Start a transaction
    await connection.beginTransaction();

    // Check if the voucher is balanced
    const [balanceCheck] = await connection.query(
      `SELECT 
         SUM(CASE WHEN entry_type = 'DEBIT' THEN amount ELSE 0 END) AS totalDebit,
         SUM(CASE WHEN entry_type = 'CREDIT' THEN amount ELSE 0 END) AS totalCredit
       FROM journal_entries
       WHERE voucher_id = ?`,
      [id]
    );

    const { totalDebit, totalCredit } = balanceCheck[0];
    if (totalDebit !== totalCredit) {
      return res.status(400).json({ message: 'Voucher is not balanced' });
    }

    // Update the voucher status to "Posted"
    await connection.query(`UPDATE vouchers SET status = 'Posted' WHERE id = ?`, [id]);

    // Insert journal entries into the general ledger
    const [journalEntries] = await connection.query(
      `SELECT id AS journal_entry_id, account_id, 
              CASE WHEN entry_type = 'DEBIT' THEN amount ELSE 0 END AS debit,
              CASE WHEN entry_type = 'CREDIT' THEN amount ELSE 0 END AS credit
       FROM journal_entries
       WHERE voucher_id = ?`,
      [id]
    );

    const sqlLedger = `INSERT INTO general_ledger (journal_entry_id, account_id, debit, credit, created_at)
                       VALUES (?, ?, ?, ?, NOW())`;
    for (const entry of journalEntries) {
      await connection.query(sqlLedger, [
        entry.journal_entry_id,
        entry.account_id,
        entry.debit,
        entry.credit,
      ]);
    }

    // Commit the transaction
    await connection.commit();
    res.json({ message: 'Voucher posted successfully' });
  } catch (err) {
    // Rollback the transaction in case of error
    await connection.rollback();
    console.error('Error posting voucher:', err);
    res.status(500).json({ message: 'Server error' });
  } finally {
    connection.release();
  }
};

// Delete a voucher
export const deleteVoucher = async (req, res) => {
  const { id } = req.params; // Get voucher ID from request parameters
  const connection = await pool.getConnection();
  try {
    // Start a transaction
    await connection.beginTransaction();

    // Delete the voucher (journal_entries will cascade due to the foreign key constraint)
    const sqlDeleteVoucher = `DELETE FROM vouchers WHERE id = ?`;
    const [result] = await connection.query(sqlDeleteVoucher, [id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Voucher not found' });
    }

    // Commit the transaction
    await connection.commit();
    res.json({ message: 'Voucher deleted successfully' });
  } catch (err) {
    // Rollback the transaction in case of error
    await connection.rollback();
    console.error('Error deleting voucher:', err);
    res.status(500).json({ message: 'Server error' });
  } finally {
    connection.release();
  }
};

// Update an existing voucher
export const updateVoucher = async (req, res) => {
  const { id } = req.params;
  // only update fields that should be editable (do NOT overwrite voucher_number)
  const { voucher_type, date_issued, payee, description, total_amount } = req.body;

  try {
    const sql = `UPDATE vouchers 
                 SET voucher_type = ?, date_issued = ?, payee = ?, description = ?, total_amount = ?
                 WHERE id = ?`;
    const [result] = await pool.query(sql, [
      voucher_type || null,
      date_issued || null,
      payee || null,
      description || null,
      total_amount || null,
      id,
    ]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Voucher not found' });
    }

    res.json({ message: 'Voucher updated successfully' });
  } catch (err) {
    console.error('Error updating voucher:', err);
    res.status(500).json({ message: 'Server error' });
  }
};