import { pool } from '../config/database.js';
import crypto from 'crypto';

const table = 'ledger_entries';

export const createLedgerEntry = async ({ accountId, date, description, debit = 0, credit = 0, balance }) => {
  const id = crypto.randomUUID();
  const sql = `INSERT INTO ${table} (id, account_id, date, description, debit, credit, balance) VALUES (?, ?, ?, ?, ?, ?, ?)`;
  await pool.query(sql, [id, accountId, date, description, debit, credit, balance]);
  const [rows] = await pool.query(`SELECT * FROM ${table} WHERE id = ?`, [id]);
  return rows[0];
};

export const getLedgerEntriesByAccount = async (accountId) => {
  const [rows] = await pool.query(`SELECT * FROM ${table} WHERE account_id = ? ORDER BY date ASC`, [accountId]);
  return rows;
};

export const getAllLedgerEntries = async () => {
  const [rows] = await pool.query(`SELECT * FROM ${table} ORDER BY date ASC`);
  return rows;
};

export const updateLedgerEntry = async (id, { description, debit, credit, balance }) => {
  const sql = `UPDATE ${table} SET description = ?, debit = ?, credit = ?, balance = ? WHERE id = ?`;
  await pool.query(sql, [description, debit, credit, balance, id]);
  const [rows] = await pool.query(`SELECT * FROM ${table} WHERE id = ?`, [id]);
  return rows[0];
};

export const deleteLedgerEntry = async (id) => {
  const sql = `DELETE FROM ${table} WHERE id = ?`;
  const [result] = await pool.query(sql, [id]);
  return result.affectedRows > 0;
};