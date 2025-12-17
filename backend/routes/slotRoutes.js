const express = require('express');
const router = express.Router();
const {
  createSlots,
  bulkCreateSlots,
  getAvailableSlots,
  getAllSlots,
  toggleBlockSlot,
  deleteSlot,
  updateSlot
} = require('../controllers/slotController');
const { protect, authorize } = require('../middleware/auth');

router.post('/', protect, authorize('admin'), createSlots);
router.post('/bulk', protect, authorize('admin'), bulkCreateSlots);
router.get('/available', getAvailableSlots);
router.get('/', protect, authorize('admin'), getAllSlots);
router.put('/:id/block', protect, authorize('admin'), toggleBlockSlot);
router.put('/:id', protect, authorize('admin'), updateSlot);
router.delete('/:id', protect, authorize('admin'), deleteSlot);

module.exports = router;
