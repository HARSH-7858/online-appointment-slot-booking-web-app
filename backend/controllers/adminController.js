const User = require('../models/User');
const Appointment = require('../models/Appointment');
const Slot = require('../models/Slot');
const Payment = require('../models/Payment');

// @desc    Get dashboard statistics
// @route   GET /api/admin/stats
// @access  Private/Admin
exports.getDashboardStats = async (req, res) => {
  try {
    // Total counts
    const totalUsers = await User.countDocuments({ role: 'user' });
    const totalAppointments = await Appointment.countDocuments();
    const totalSlots = await Slot.countDocuments();
    
    // Appointment stats by status
    const appointmentStats = await Appointment.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    // Payment stats
    const paymentStats = await Payment.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
          totalAmount: { $sum: '$amount' }
        }
      }
    ]);

    // Recent appointments
    const recentAppointments = await Appointment.find()
      .populate('user', 'name email')
      .populate('slot')
      .sort({ createdAt: -1 })
      .limit(5);

    // Upcoming appointments
    const upcomingAppointments = await Appointment.find({
      date: { $gte: new Date() },
      status: 'approved'
    })
      .populate('user', 'name email phone')
      .populate('slot')
      .sort({ date: 1 })
      .limit(10);

    // Monthly revenue
    const monthlyRevenue = await Payment.aggregate([
      {
        $match: {
          status: 'captured',
          createdAt: {
            $gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1)
          }
        }
      },
      {
        $group: {
          _id: null,
          total: { $sum: '$amount' }
        }
      }
    ]);

    res.json({
      success: true,
      data: {
        totalUsers,
        totalAppointments,
        totalSlots,
        appointmentStats,
        paymentStats,
        recentAppointments,
        upcomingAppointments,
        monthlyRevenue: monthlyRevenue[0]?.total || 0
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get all users
// @route   GET /api/admin/users
// @access  Private/Admin
exports.getAllUsers = async (req, res) => {
  try {
    const users = await User.find({ role: 'user' }).sort({ createdAt: -1 });

    res.json({
      success: true,
      count: users.length,
      data: users
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Toggle user active status
// @route   PUT /api/admin/users/:id/toggle-status
// @access  Private/Admin
exports.toggleUserStatus = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    if (user.role === 'admin') {
      return res.status(400).json({
        success: false,
        message: 'Cannot modify admin users'
      });
    }

    user.isActive = !user.isActive;
    await user.save();

    res.json({
      success: true,
      message: `User ${user.isActive ? 'activated' : 'deactivated'} successfully`,
      data: user
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Delete user
// @route   DELETE /api/admin/users/:id
// @access  Private/Admin
exports.deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    if (user.role === 'admin') {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete admin users'
      });
    }

    // Check for active appointments
    const activeAppointments = await Appointment.countDocuments({
      user: user._id,
      status: { $in: ['pending', 'approved'] },
      date: { $gte: new Date() }
    });

    if (activeAppointments > 0) {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete user with active appointments'
      });
    }

    await user.deleteOne();

    res.json({
      success: true,
      message: 'User deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get analytics data
// @route   GET /api/admin/analytics
// @access  Private/Admin
exports.getAnalytics = async (req, res) => {
  try {
    const { period = '30' } = req.query;
    const days = parseInt(period);
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    // Appointments over time
    const appointmentTrend = await Appointment.aggregate([
      {
        $match: {
          createdAt: { $gte: startDate }
        }
      },
      {
        $group: {
          _id: {
            $dateToString: { format: '%Y-%m-%d', date: '$createdAt' }
          },
          count: { $sum: 1 }
        }
      },
      {
        $sort: { _id: 1 }
      }
    ]);

    // Revenue over time
    const revenueTrend = await Payment.aggregate([
      {
        $match: {
          status: 'captured',
          createdAt: { $gte: startDate }
        }
      },
      {
        $group: {
          _id: {
            $dateToString: { format: '%Y-%m-%d', date: '$createdAt' }
          },
          revenue: { $sum: '$amount' }
        }
      },
      {
        $sort: { _id: 1 }
      }
    ]);

    // Slot utilization
    const slotUtilization = await Slot.aggregate([
      {
        $group: {
          _id: null,
          totalSlots: { $sum: 1 },
          bookedSlots: {
            $sum: { $cond: [{ $eq: ['$isBooked', true] }, 1, 0] }
          },
          blockedSlots: {
            $sum: { $cond: [{ $eq: ['$isBlocked', true] }, 1, 0] }
          }
        }
      }
    ]);

    res.json({
      success: true,
      data: {
        appointmentTrend,
        revenueTrend,
        slotUtilization: slotUtilization[0] || {
          totalSlots: 0,
          bookedSlots: 0,
          blockedSlots: 0
        }
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Bulk update appointment status
// @route   PUT /api/admin/appointments/bulk-update
// @access  Private/Admin
exports.bulkUpdateAppointments = async (req, res) => {
  try {
    const { appointmentIds, status, adminNotes } = req.body;

    const updateData = { status, adminNotes };
    
    if (status === 'approved') {
      updateData.approvedBy = req.user.id;
      updateData.approvedAt = Date.now();
    }

    const result = await Appointment.updateMany(
      { _id: { $in: appointmentIds } },
      updateData
    );

    res.json({
      success: true,
      message: `${result.modifiedCount} appointments updated successfully`,
      data: result
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
