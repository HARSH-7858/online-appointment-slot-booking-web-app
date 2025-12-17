const express = require('express');
const router = express.Router();
const {
  createAppointment,
  getMyAppointments,
  getAllAppointments,
  getAppointment,
  cancelAppointment,
  updateAppointmentStatus
} = require('../controllers/appointmentController');
const { protect, authorize } = require('../middleware/auth');

router.post('/', protect, createAppointment);
router.get('/my', protect, getMyAppointments);
router.get('/', protect, authorize('admin'), getAllAppointments);
router.get('/:id', protect, getAppointment);
router.put('/:id/cancel', protect, cancelAppointment);
router.put('/:id/status', protect, authorize('admin'), updateAppointmentStatus);

module.exports = router;
