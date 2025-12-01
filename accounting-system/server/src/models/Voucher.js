import { pool } from '../config/database.js';

const table = 'vouchers';

// Get all vouchers
export const getAllVouchers = async () => {
  const sql = `SELECT * FROM ${table}`;
  const [rows] = await pool.query(sql);
  return rows;
};

// Get a specific voucher by ID
export const getVoucherById = async (id) => {
  const sql = `SELECT * FROM ${table} WHERE id = ?`;
  const [rows] = await pool.query(sql, [id]);
  return rows[0];
};

// Create a new voucher
export const createVoucher = async (voucherData) => {
  const {
    voucher_type,
    voucher_number,
    date_issued,
    payee,
    description,
    total_amount,
    prepared_by,
    approved_by,
  } = voucherData;

  const sql = `INSERT INTO ${table} (voucher_type, voucher_number, date_issued, payee, description, total_amount, prepared_by, approved_by)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?)`;
  const [result] = await pool.query(sql, [
    voucher_type,
    voucher_number,
    date_issued,
    payee,
    description,
    total_amount,
    prepared_by || null,
    approved_by || null,
  ]);
  const [rows] = await pool.query(`SELECT * FROM ${table} WHERE id = ?`, [result.insertId]);
  return rows[0];
};

// Update an existing voucher
export const updateVoucher = async (id, voucherData) => {
  const {
    voucher_type,
    voucher_number,
    date_issued,
    payee,
    description,
    total_amount,
    prepared_by,
    approved_by,
  } = voucherData;

  const sql = `UPDATE ${table} SET voucher_type = ?, voucher_number = ?, date_issued = ?, payee = ?, description = ?, total_amount = ?, prepared_by = ?, approved_by = ?
               WHERE id = ?`;
  const [result] = await pool.query(sql, [
    voucher_type,
    voucher_number,
    date_issued,
    payee,
    description,
    total_amount,
    prepared_by,
    approved_by,
    id,
  ]);
  return result.affectedRows > 0;
};

// Delete a voucher
export const deleteVoucher = async (id) => {
  const sql = `DELETE FROM ${table} WHERE id = ?`;
  const [result] = await pool.query(sql, [id]);
  return result.affectedRows > 0;
};