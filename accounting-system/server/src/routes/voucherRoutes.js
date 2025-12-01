import express from 'express';
import {
  getAllVouchers,
  getVoucherById,
  createVoucher,
  updateVoucher,
  deleteVoucher, // Ensure this is correctly imported
} from '../controllers/voucherController.js';

const router = express.Router();

// Get all vouchers
router.get('/', getAllVouchers);

// Get a specific voucher
router.get('/:id', getVoucherById);

// Create a new voucher
router.post('/', createVoucher);

// Update an existing voucher
router.put('/:id', updateVoucher);

// Delete a voucher
router.delete('/:id', deleteVoucher);

export default router;