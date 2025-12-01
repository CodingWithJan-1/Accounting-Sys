import express from 'express';
import { authenticate } from '../middleware/authMiddleware.js';
import { authorizeRole } from '../middleware/roleMiddleware.js';

const router = express.Router();

router.get('/admin', authenticate, authorizeRole(['admin']), (req, res) => {
  res.json({ message: 'Welcome, Admin!' });
});

router.get('/accountant', authenticate, authorizeRole(['admin', 'accountant']), (req, res) => {
  res.json({ message: 'Welcome, Accountant!' });
});

export default router;