const express = require('express');
const router = express.Router();
const {
  createOrder,
  verifyPayment,
  getPayment,
  getMyPayments,
  getAllPayments,
  initiateRefund
} = require('../controllers/paymentController');
const { protect, authorize } = require('../middleware/auth');

router.post('/create-order', protect, createOrder);
router.post('/verify', protect, verifyPayment);
router.get('/my/history', protect, getMyPayments);
router.get('/', protect, authorize('admin'), getAllPayments);
router.get('/:id', protect, getPayment);
router.post('/:id/refund', protect, authorize('admin'), initiateRefund);

module.exports = router;
