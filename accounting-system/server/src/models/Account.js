import { pool } from '../config/database.js';

const table = 'chart_of_accounts';

// Get all accounts
export const getAllAccounts = async () => {
  const sql = `SELECT * FROM ${table} WHERE is_active = TRUE ORDER BY account_code ASC`;
  const [rows] = await pool.query(sql);
  return rows;
};

// Add a new account
export const addAccount = async (accountData) => {
  const {
    account_code,
    account_name,
    account_type,
    normal_balance,
    debit_effect,
    credit_effect,
    description,
  } = accountData;

  const sql = `INSERT INTO ${table} (account_code, account_name, account_type, normal_balance, debit_effect, credit_effect, description)
               VALUES (?, ?, ?, ?, ?, ?, ?)`;
  const [result] = await pool.query(sql, [
    account_code,
    account_name,
    account_type,
    normal_balance,
    debit_effect,
    credit_effect,
    description,
  ]);
  const [rows] = await pool.query(`SELECT * FROM ${table} WHERE id = ?`, [result.insertId]);
  return rows[0];
};

// Edit an account
export const editAccount = async (id, accountData) => {
  const {
    account_code,
    account_name,
    account_type,
    normal_balance,
    debit_effect,
    credit_effect,
    description,
  } = accountData;

  const sql = `UPDATE ${table} SET account_code = ?, account_name = ?, account_type = ?, normal_balance = ?, debit_effect = ?, credit_effect = ?, description = ?
               WHERE id = ?`;
  const [result] = await pool.query(sql, [
    account_code,
    account_name,
    account_type,
    normal_balance,
    debit_effect,
    credit_effect,
    description,
    id,
  ]);
  return result.affectedRows > 0;
};

// Deactivate an account
export const deactivateAccount = async (id) => {
  const sql = `UPDATE ${table} SET is_active = FALSE WHERE id = ?`;
  const [result] = await pool.query(sql, [id]);
  return result.affectedRows > 0;
};