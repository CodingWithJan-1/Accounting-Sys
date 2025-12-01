import { pool } from '../config/database.js';
import crypto from 'crypto';

const table = 'journal_entries';

/**
 * Create multiple journal entries for a voucher inside a transaction.
 * entries: [{ account_id, entry_type ('DEBIT'|'CREDIT'), amount }]
 */
export const createJournalEntries = async (voucherId, entries) => {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const inserted = [];
    for (const e of entries) {
      const id = crypto.randomUUID();
      const sql = `INSERT INTO ${table} (id, voucher_id, account_id, entry_type, amount) VALUES (?, ?, ?, ?, ?)`;
      await conn.query(sql, [id, voucherId, e.account_id, e.entry_type, e.amount]);
      inserted.push(id);
    }
    await conn.commit();
    return inserted;
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
};

export const getEntriesByVoucher = async (voucherId) => {
  const [rows] = await pool.query(
    `SELECT je.*, coa.account_code, coa.account_name
     FROM ${table} je
     LEFT JOIN chart_of_accounts coa ON je.account_id = coa.id
     WHERE je.voucher_id = ?`,
    [voucherId]
  );
  return rows;
};

export const getAllJournalEntries = async () => {
  const [rows] = await pool.query(`SELECT * FROM ${table} ORDER BY created_at DESC`);
  return rows;
};