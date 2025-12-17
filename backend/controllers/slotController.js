const Slot = require('../models/Slot');
const moment = require('moment');

// @desc    Create new slots
// @route   POST /api/slots
// @access  Private/Admin
exports.createSlots = async (req, res) => {
  try {
    const { date, startTime, endTime, maxBookings } = req.body;

    // Check if slot already exists
    const existingSlot = await Slot.findOne({ date, startTime, endTime });
    if (existingSlot) {
      return res.status(400).json({
        success: false,
        message: 'Slot already exists for this time'
      });
    }

    const slot = await Slot.create({
      date,
      startTime,
      endTime,
      maxBookings: maxBookings || 1
    });

    res.status(201).json({
      success: true,
      message: 'Slot created successfully',
      data: slot
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Bulk create slots
// @route   POST /api/slots/bulk
// @access  Private/Admin
exports.bulkCreateSlots = async (req, res) => {
  try {
    const { startDate, endDate, timeSlots, maxBookings } = req.body;

    const slots = [];
    let currentDate = moment(startDate);
    const end = moment(endDate);

    while (currentDate <= end) {
      for (const timeSlot of timeSlots) {
        const slotData = {
          date: currentDate.toDate(),
          startTime: timeSlot.startTime,
          endTime: timeSlot.endTime,
          maxBookings: maxBookings || 1
        };

        // Check if slot already exists
        const existingSlot = await Slot.findOne({
          date: slotData.date,
          startTime: slotData.startTime,
          endTime: slotData.endTime
        });

        if (!existingSlot) {
          slots.push(slotData);
        }
      }
      currentDate.add(1, 'days');
    }

    const createdSlots = await Slot.insertMany(slots);

    res.status(201).json({
      success: true,
      message: `${createdSlots.length} slots created successfully`,
      data: createdSlots
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get available slots
// @route   GET /api/slots/available
// @access  Public
exports.getAvailableSlots = async (req, res) => {
  try {
    const { date, startDate, endDate } = req.query;

    let query = {
      isBlocked: false,
      $expr: { $lt: ['$currentBookings', '$maxBookings'] }
    };

    if (date) {
      const queryDate = moment(date).startOf('day').toDate();
      const nextDay = moment(date).add(1, 'day').startOf('day').toDate();
      query.date = { $gte: queryDate, $lt: nextDay };
    } else if (startDate && endDate) {
      query.date = {
        $gte: moment(startDate).startOf('day').toDate(),
        $lte: moment(endDate).endOf('day').toDate()
      };
    } else {
      // Default: get slots from today onwards
      query.date = { $gte: moment().startOf('day').toDate() };
    }

    const slots = await Slot.find(query).sort({ date: 1, startTime: 1 });

    res.json({
      success: true,
      count: slots.length,
      data: slots
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get all slots
// @route   GET /api/slots
// @access  Private/Admin
exports.getAllSlots = async (req, res) => {
  try {
    const { date, startDate, endDate } = req.query;

    let query = {};

    if (date) {
      const queryDate = moment(date).startOf('day').toDate();
      const nextDay = moment(date).add(1, 'day').startOf('day').toDate();
      query.date = { $gte: queryDate, $lt: nextDay };
    } else if (startDate && endDate) {
      query.date = {
        $gte: moment(startDate).startOf('day').toDate(),
        $lte: moment(endDate).endOf('day').toDate()
      };
    }

    const slots = await Slot.find(query)
      .populate('blockedBy', 'name email')
      .sort({ date: 1, startTime: 1 });

    res.json({
      success: true,
      count: slots.length,
      data: slots
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Block/Unblock slot
// @route   PUT /api/slots/:id/block
// @access  Private/Admin
exports.toggleBlockSlot = async (req, res) => {
  try {
    const { isBlocked, blockedReason } = req.body;

    const slot = await Slot.findById(req.params.id);
    
    if (!slot) {
      return res.status(404).json({
        success: false,
        message: 'Slot not found'
      });
    }

    slot.isBlocked = isBlocked;
    slot.blockedReason = isBlocked ? blockedReason : null;
    slot.blockedBy = isBlocked ? req.user.id : null;

    await slot.save();

    res.json({
      success: true,
      message: `Slot ${isBlocked ? 'blocked' : 'unblocked'} successfully`,
      data: slot
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Delete slot
// @route   DELETE /api/slots/:id
// @access  Private/Admin
exports.deleteSlot = async (req, res) => {
  try {
    const slot = await Slot.findById(req.params.id);
    
    if (!slot) {
      return res.status(404).json({
        success: false,
        message: 'Slot not found'
      });
    }

    // Check if slot has bookings
    if (slot.currentBookings > 0) {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete slot with existing bookings'
      });
    }

    await slot.deleteOne();

    res.json({
      success: true,
      message: 'Slot deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Update slot
// @route   PUT /api/slots/:id
// @access  Private/Admin
exports.updateSlot = async (req, res) => {
  try {
    const { maxBookings } = req.body;

    const slot = await Slot.findByIdAndUpdate(
      req.params.id,
      { maxBookings },
      { new: true, runValidators: true }
    );

    if (!slot) {
      return res.status(404).json({
        success: false,
        message: 'Slot not found'
      });
    }

    res.json({
      success: true,
      message: 'Slot updated successfully',
      data: slot
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
