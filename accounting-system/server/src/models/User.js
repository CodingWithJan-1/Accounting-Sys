import { pool } from '../config/database.js';

const table = 'users';

// Get all users
export const getAllUsers = async () => {
  const sql = `SELECT id, username, email, role, status, created_at FROM ${table}`;
  const [rows] = await pool.query(sql);
  return rows;
};

// Create a new user
export const createUser = async ({ username, email, password, role }) => {
  const sql = `INSERT INTO users (username, email, password, role, status) VALUES (?, ?, ?, ?, 'active')`; // No hashing here
  const [result] = await pool.query(sql, [username, email, password, role]);
  const [rows] = await pool.query(`SELECT id, username, email, role, status, created_at FROM users WHERE id = ?`, [result.insertId]); // Use insertId for the new ID
  return rows[0];
};

// Update user info
export const updateUser = async (id, { username, email, role }) => {
  const sql = `UPDATE ${table} SET username = ?, email = ?, role = ? WHERE id = ?`;
  const [result] = await pool.query(sql, [username, email, role, id]);
  return result.affectedRows > 0 ? { id, username, email, role } : null;
};

// Update user status
export const updateUserStatus = async (id, status) => {
  const sql = `UPDATE ${table} SET status = ? WHERE id = ?`;
  const [result] = await pool.query(sql, [status, id]);
  return result.affectedRows > 0 ? { id, status } : null;
};

// Delete user
export const deleteUser = async (id) => {
  const sql = `DELETE FROM ${table} WHERE id = ?`;
  const [result] = await pool.query(sql, [id]);
  return result.affectedRows > 0;
};

// Find user by username or email
export const findUser = async (identifier) => {
  const sql = `SELECT * FROM ${table} WHERE username = ? OR email = ? LIMIT 1`;
  const [rows] = await pool.query(sql, [identifier, identifier]);
  return rows[0];
};