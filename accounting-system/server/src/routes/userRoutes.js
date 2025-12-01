import express from 'express';
import { authenticate } from '../middleware/authMiddleware.js';
import { authorizeRole } from '../middleware/roleMiddleware.js';
import {
  listUsers,
  registerUser,
  updateUser,
  toggleUserStatus,
  deleteUser,
} from '../controllers/userController.js';

const router = express.Router();

// List all users (Admin only)
router.get('/', authenticate, authorizeRole(['admin']), listUsers);

// Add new user (Admin only)
router.post('/register', authenticate, authorizeRole(['admin']), registerUser);

// Update user info (Admin only)
router.put('/:id', authenticate, authorizeRole(['admin']), updateUser);

// Deactivate/reactivate user (Admin only)
router.patch('/:id/status', authenticate, authorizeRole(['admin']), toggleUserStatus);

// Hard delete user (Optional, Admin only)
router.delete('/:id', authenticate, authorizeRole(['admin']), deleteUser);

export default router;