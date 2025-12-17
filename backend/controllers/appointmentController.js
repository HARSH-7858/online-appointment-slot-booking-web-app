const Appointment = require('../models/Appointment');
const Slot = require('../models/Slot');
const { sendBookingConfirmation, sendStatusUpdate } = require('../utils/notifications');
const mongoose = require('mongoose');

// @desc    Create appointment
// @route   POST /api/appointments
// @access  Private
exports.createAppointment = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const { slotId, purpose, notes } = req.body;

    // Find slot with session for transaction
    const slot = await Slot.findById(slotId).session(session);

    if (!slot) {
      await session.abortTransaction();
      return res.status(404).json({
        success: false,
        message: 'Slot not found'
      });
    }

    // Check if slot is blocked
    if (slot.isBlocked) {
      await session.abortTransaction();
      return res.status(400).json({
        success: false,
        message: 'This slot is blocked and unavailable for booking'
      });
    }

    // Check if slot is fully booked
    if (slot.currentBookings >= slot.maxBookings) {
      await session.abortTransaction();
      return res.status(400).json({
        success: false,
        message: 'This slot is fully booked'
      });
    }

    // Check if user already has an appointment in this slot
    const existingAppointment = await Appointment.findOne({
      user: req.user.id,
      slot: slotId,
      status: { $nin: ['cancelled', 'rejected'] }
    }).session(session);

    if (existingAppointment) {
      await session.abortTransaction();
      return res.status(400).json({
        success: false,
        message: 'You already have an appointment in this slot'
      });
    }

    // Create appointment
    const appointment = await Appointment.create([{
      user: req.user.id,
      slot: slotId,
      date: slot.date,
      startTime: slot.startTime,
      endTime: slot.endTime,
      purpose,
      notes,
      amount: 500 // Default appointment fee
    }], { session });

    // Update slot booking count
    slot.currentBookings += 1;
    if (slot.currentBookings >= slot.maxBookings) {
      slot.isBooked = true;
    }
    await slot.save({ session });

    await session.commitTransaction();

    // Populate user data
    const populatedAppointment = await Appointment.findById(appointment[0]._id)
      .populate('user', 'name email phone')
      .populate('slot');

    // Send notification
    try {
      await sendBookingConfirmation(populatedAppointment);
    } catch (notifError) {
      console.error('Notification error:', notifError);
    }

    res.status(201).json({
      success: true,
      message: 'Appointment booked successfully',
      data: populatedAppointment
    });
  } catch (error) {
    await session.abortTransaction();
    res.status(500).json({
      success: false,
      message: error.message
    });
  } finally {
    session.endSession();
  }
};

// @desc    Get user's appointments
// @route   GET /api/appointments/my
// @access  Private
exports.getMyAppointments = async (req, res) => {
  try {
    const { status } = req.query;

    let query = { user: req.user.id };
    if (status) {
      query.status = status;
    }

    const appointments = await Appointment.find(query)
      .populate('slot')
      .populate('approvedBy', 'name email')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: appointments.length,
      data: appointments
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get all appointments
// @route   GET /api/appointments
// @access  Private/Admin
exports.getAllAppointments = async (req, res) => {
  try {
    const { status, date, userId } = req.query;

    let query = {};
    if (status) query.status = status;
    if (userId) query.user = userId;
    if (date) {
      const startOfDay = new Date(date);
      startOfDay.setHours(0, 0, 0, 0);
      const endOfDay = new Date(date);
      endOfDay.setHours(23, 59, 59, 999);
      query.date = { $gte: startOfDay, $lte: endOfDay };
    }

    const appointments = await Appointment.find(query)
      .populate('user', 'name email phone')
      .populate('slot')
      .populate('approvedBy', 'name email')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: appointments.length,
      data: appointments
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get single appointment
// @route   GET /api/appointments/:id
// @access  Private
exports.getAppointment = async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id)
      .populate('user', 'name email phone')
      .populate('slot')
      .populate('approvedBy', 'name email');

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found'
      });
    }

    // Check if user is authorized
    if (appointment.user._id.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to access this appointment'
      });
    }

    res.json({
      success: true,
      data: appointment
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Cancel appointment
// @route   PUT /api/appointments/:id/cancel
// @access  Private
exports.cancelAppointment = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const appointment = await Appointment.findById(req.params.id).session(session);

    if (!appointment) {
      await session.abortTransaction();
      return res.status(404).json({
        success: false,
        message: 'Appointment not found'
      });
    }

    // Check authorization
    if (appointment.user.toString() !== req.user.id && req.user.role !== 'admin') {
      await session.abortTransaction();
      return res.status(403).json({
        success: false,
        message: 'Not authorized to cancel this appointment'
      });
    }

    // Check if already cancelled
    if (appointment.status === 'cancelled') {
      await session.abortTransaction();
      return res.status(400).json({
        success: false,
        message: 'Appointment is already cancelled'
      });
    }

    appointment.status = 'cancelled';
    await appointment.save({ session });

    // Update slot availability
    const slot = await Slot.findById(appointment.slot).session(session);
    if (slot) {
      slot.currentBookings = Math.max(0, slot.currentBookings - 1);
      slot.isBooked = false;
      await slot.save({ session });
    }

    await session.commitTransaction();

    // Send notification
    try {
      await sendStatusUpdate(appointment, 'cancelled');
    } catch (notifError) {
      console.error('Notification error:', notifError);
    }

    res.json({
      success: true,
      message: 'Appointment cancelled successfully',
      data: appointment
    });
  } catch (error) {
    await session.abortTransaction();
    res.status(500).json({
      success: false,
      message: error.message
    });
  } finally {
    session.endSession();
  }
};

// @desc    Update appointment status
// @route   PUT /api/appointments/:id/status
// @access  Private/Admin
exports.updateAppointmentStatus = async (req, res) => {
  try {
    const { status, adminNotes, rejectedReason } = req.body;

    const appointment = await Appointment.findById(req.params.id);

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found'
      });
    }

    appointment.status = status;
    appointment.adminNotes = adminNotes;

    if (status === 'approved') {
      appointment.approvedBy = req.user.id;
      appointment.approvedAt = Date.now();
    }

    if (status === 'rejected') {
      appointment.rejectedReason = rejectedReason;
      
      // Free up the slot
      const slot = await Slot.findById(appointment.slot);
      if (slot) {
        slot.currentBookings = Math.max(0, slot.currentBookings - 1);
        slot.isBooked = false;
        await slot.save();
      }
    }

    await appointment.save();

    const populatedAppointment = await Appointment.findById(appointment._id)
      .populate('user', 'name email phone')
      .populate('slot')
      .populate('approvedBy', 'name email');

    // Send notification
    try {
      await sendStatusUpdate(populatedAppointment, status);
    } catch (notifError) {
      console.error('Notification error:', notifError);
    }

    res.json({
      success: true,
      message: `Appointment ${status} successfully`,
      data: populatedAppointment
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
