import { pool } from '../config/database.js';

// Helper: generate next AV number
const generateSequentialAVNumber = async () => {
  const connection = await pool.getConnection();
  try {
    const [rows] = await connection.query(
      `SELECT MAX(CAST(SUBSTRING(av_number, 4) AS UNSIGNED)) AS max_num FROM adjusting_vouchers WHERE av_number LIKE 'AV-%'`
    );
    const nextNum = (rows[0]?.max_num || 0) + 1;
    return `AV-${nextNum.toString().padStart(6, '0')}`;
  } finally {
    connection.release();
  }
};

// Get all adjusting vouchers (list)
export const getAllAdjustingVouchers = async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT id, av_number, date_issued, description, total_amount, status, prepared_by, posted_at
       FROM adjusting_vouchers
       WHERE is_active = 1
       ORDER BY date_issued DESC, created_at DESC`
    );
    res.json(rows);
  } catch (err) {
    console.error('Error fetching adjusting vouchers:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

// Get single adjusting voucher with entries
export const getAdjustingVoucherById = async (req, res) => {
  const { id } = req.params;
  try {
    const [vouchers] = await pool.query(
      'SELECT * FROM adjusting_vouchers WHERE id = ? LIMIT 1',
      [id]
    );
    if (vouchers.length === 0) return res.status(404).json({ message: 'Adjusting voucher not found' });

    const [entries] = await pool.query(
      `SELECT ae.id, ae.account_id, ae.entry_type, ae.amount, ae.description, coa.account_name, coa.account_code
       FROM adjusting_entries ae
       JOIN chart_of_accounts coa ON ae.account_id = coa.id
       WHERE ae.adjusting_voucher_id = ?
       ORDER BY ae.created_at ASC`,
      [id]
    );

    res.json({
      voucher: vouchers[0],
      entries,
    });
  } catch (err) {
    console.error('Error fetching adjusting voucher:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

// Create adjusting voucher with entries
export const createAdjustingVoucher = async (req, res) => {
  const connection = await pool.getConnection();
  try {
    const { date_issued, description, entries, prepared_by } = req.body;

    // validate entries balance
    let totalDebit = 0;
    let totalCredit = 0;
    for (const e of entries) {
      if (e.entry_type === 'DEBIT') totalDebit += Number(e.amount);
      else totalCredit += Number(e.amount);
    }
    if (Math.abs(totalDebit - totalCredit) > 0.01) {
      return res.status(400).json({ message: 'Adjusting entries must balance (Debit = Credit)' });
    }

    const av_number = await generateSequentialAVNumber();
    const total_amount = totalDebit;

    await connection.beginTransaction();

    // Insert adjusting voucher
    const sqlVoucher = `INSERT INTO adjusting_vouchers (av_number, date_issued, description, total_amount, prepared_by, status)
                        VALUES (?, ?, ?, ?, ?, 'DRAFT')`;
    const [voucherResult] = await connection.query(sqlVoucher, [
      av_number,
      date_issued,
      description || null,
      total_amount,
      prepared_by || null,
    ]);
    const voucherId = voucherResult.insertId || voucherResult.id;

    // Insert adjusting entries
    const sqlEntry = `INSERT INTO adjusting_entries (adjusting_voucher_id, account_id, entry_type, amount, description)
                      VALUES (?, ?, ?, ?, ?)`;
    for (const e of entries) {
      await connection.query(sqlEntry, [
        voucherId,
        e.account_id,
        e.entry_type,
        e.amount,
        e.description || null,
      ]);
    }

    await connection.commit();
    res.status(201).json({
      message: 'Adjusting voucher created successfully',
      voucherId,
      av_number,
    });
  } catch (err) {
    await connection.rollback();
    console.error('Error creating adjusting voucher:', err);
    res.status(500).json({ message: 'Server error' });
  } finally {
    connection.release();
  }
};

// Post (approve) adjusting voucher — moves entries to journal_entries
export const postAdjustingVoucher = async (req, res) => {
  const connection = await pool.getConnection();
  const { id } = req.params;
  const { posted_by } = req.body;

  try {
    await connection.beginTransaction();

    // Check voucher exists and is DRAFT
    const [vouchers] = await connection.query(
      'SELECT * FROM adjusting_vouchers WHERE id = ? LIMIT 1',
      [id]
    );
    if (vouchers.length === 0) {
      await connection.rollback();
      return res.status(404).json({ message: 'Adjusting voucher not found' });
    }
    const voucher = vouchers[0];
    if (voucher.status !== 'DRAFT') {
      await connection.rollback();
      return res.status(400).json({ message: 'Only DRAFT vouchers can be posted' });
    }

    // Get adjusting entries
    const [entries] = await connection.query(
      'SELECT * FROM adjusting_entries WHERE adjusting_voucher_id = ?',
      [id]
    );

    // Insert into journal_entries with source_type='ADJ'
    const sqlInsert = `INSERT INTO journal_entries (voucher_id, account_id, entry_type, amount, description, prepared_by, source_type, source_id)
                       VALUES (?, ?, ?, ?, ?, ?, 'ADJ', ?)`;
    for (const e of entries) {
      await connection.query(sqlInsert, [
        null, // no regular voucher for adjusting entries
        e.account_id,
        e.entry_type,
        e.amount,
        e.description || `Adjusting entry: ${voucher.av_number}`,
        posted_by || null,
        id, // source_id = adjusting_voucher_id
      ]);
    }

    // Update voucher status to POSTED
    await connection.query(
      'UPDATE adjusting_vouchers SET status = ?, posted_by = ?, posted_at = NOW() WHERE id = ?',
      ['POSTED', posted_by || null, id]
    );

    await connection.commit();
    res.json({
      message: 'Adjusting voucher posted successfully',
      av_number: voucher.av_number,
    });
  } catch (err) {
    await connection.rollback();
    console.error('Error posting adjusting voucher:', err);
    res.status(500).json({ message: 'Server error' });
  } finally {
    connection.release();
  }
};

// Update adjusting voucher (only if DRAFT)
export const updateAdjustingVoucher = async (req, res) => {
  const connection = await pool.getConnection();
  const { id } = req.params;
  const { date_issued, description, entries, prepared_by } = req.body;

  try {
    await connection.beginTransaction();

    // Check status
    const [vouchers] = await connection.query(
      'SELECT * FROM adjusting_vouchers WHERE id = ? LIMIT 1',
      [id]
    );
    if (vouchers.length === 0) {
      await connection.rollback();
      return res.status(404).json({ message: 'Adjusting voucher not found' });
    }
    if (vouchers[0].status !== 'DRAFT') {
      await connection.rollback();
      return res.status(400).json({ message: 'Only DRAFT vouchers can be updated' });
    }

    // Validate balance
    let totalDebit = 0;
    let totalCredit = 0;
    for (const e of entries) {
      if (e.entry_type === 'DEBIT') totalDebit += Number(e.amount);
      else totalCredit += Number(e.amount);
    }
    if (Math.abs(totalDebit - totalCredit) > 0.01) {
      await connection.rollback();
      return res.status(400).json({ message: 'Adjusting entries must balance' });
    }

    // Update voucher
    await connection.query(
      'UPDATE adjusting_vouchers SET date_issued = ?, description = ?, total_amount = ?, prepared_by = ? WHERE id = ?',
      [date_issued, description || null, totalDebit, prepared_by || null, id]
    );

    // Delete old entries and insert new ones
    await connection.query('DELETE FROM adjusting_entries WHERE adjusting_voucher_id = ?', [id]);
    const sqlEntry = `INSERT INTO adjusting_entries (adjusting_voucher_id, account_id, entry_type, amount, description)
                      VALUES (?, ?, ?, ?, ?)`;
    for (const e of entries) {
      await connection.query(sqlEntry, [
        id,
        e.account_id,
        e.entry_type,
        e.amount,
        e.description || null,
      ]);
    }

    await connection.commit();
    res.json({ message: 'Adjusting voucher updated successfully' });
  } catch (err) {
    await connection.rollback();
    console.error('Error updating adjusting voucher:', err);
    res.status(500).json({ message: 'Server error' });
  } finally {
    connection.release();
  }
};

// Delete adjusting voucher (only if DRAFT)
export const deleteAdjustingVoucher = async (req, res) => {
  const { id } = req.params;
  try {
    const [vouchers] = await pool.query(
      'SELECT * FROM adjusting_vouchers WHERE id = ? LIMIT 1',
      [id]
    );
    if (vouchers.length === 0) return res.status(404).json({ message: 'Not found' });
    if (vouchers[0].status !== 'DRAFT') {
      return res.status(400).json({ message: 'Only DRAFT vouchers can be deleted' });
    }

    // Soft delete
    await pool.query('UPDATE adjusting_vouchers SET is_active = 0 WHERE id = ?', [id]);
    res.json({ message: 'Adjusting voucher deleted' });
  } catch (err) {
    console.error('Error deleting adjusting voucher:', err);
    res.status(500).json({ message: 'Server error' });
  }
};