import express from 'express';
import {
  getAllAdjustingVouchers,
  getAdjustingVoucherById,
  createAdjustingVoucher,
  postAdjustingVoucher,
  updateAdjustingVoucher,
  deleteAdjustingVoucher,
} from '../controllers/adjustingEntriesController.js';

const router = express.Router();

router.get('/', getAllAdjustingVouchers);
router.get('/:id', getAdjustingVoucherById);
router.post('/', createAdjustingVoucher);
router.post('/:id/post', postAdjustingVoucher); // approve/post the voucher
router.put('/:id', updateAdjustingVoucher);
router.delete('/:id', deleteAdjustingVoucher);

export default router;