import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import { toast } from 'react-toastify';
import moment from 'moment';
import { motion } from 'framer-motion';
import { Calendar, Clock, CheckCircle, AlertCircle } from 'lucide-react';

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    approved: 0,
    completed: 0
  });
  const [recentAppointments, setRecentAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const response = await api.get('/appointments/my');
      const appointments = response.data.data;

      // Calculate stats
      const stats = {
        total: appointments.length,
        pending: appointments.filter(a => a.status === 'pending').length,
        approved: appointments.filter(a => a.status === 'approved').length,
        completed: appointments.filter(a => a.status === 'completed').length
      };

      setStats(stats);
      setRecentAppointments(appointments.slice(0, 5));
      setLoading(false);
    } catch (error) {
      toast.error('Failed to fetch dashboard data');
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    const badges = {
      pending: 'badge-pending',
      approved: 'badge-approved',
      rejected: 'badge-rejected',
      completed: 'badge-completed',
      cancelled: 'badge-cancelled'
    };
    return `badge ${badges[status]}`;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
          className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full"
        />
      </div>
    );
  }

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.2,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        type: 'spring',
        stiffness: 100,
        damping: 10,
      },
    },
  };

  const statCards = [
    {
      icon: Calendar,
      label: 'Total Appointments',
      value: stats.total,
      color: 'from-blue-500 to-blue-600',
      delay: 0,
    },
    {
      icon: AlertCircle,
      label: 'Pending',
      value: stats.pending,
      color: 'from-yellow-500 to-yellow-600',
      delay: 0.1,
    },
    {
      icon: CheckCircle,
      label: 'Approved',
      value: stats.approved,
      color: 'from-green-500 to-green-600',
      delay: 0.2,
    },
    {
      icon: Clock,
      label: 'Completed',
      value: stats.completed,
      color: 'from-purple-500 to-purple-600',
      delay: 0.3,
    },
  ];

  return (
    <div className="container mx-auto px-4 py-8">
      <motion.div
        className="mb-8"
        initial={{ opacity: 0, x: -50 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.5 }}
      >
        <h1 className="text-5xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
          Welcome, {user?.name}!
        </h1>
        <p className="text-gray-600 mt-2 text-lg">Manage your appointments and bookings</p>
      </motion.div>

      {/* Stats Cards */}
      <motion.div
        className="grid md:grid-cols-4 gap-6 mb-8"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        {statCards.map((stat, idx) => {
          const Icon = stat.icon;
          return (
            <motion.div
              key={idx}
              variants={itemVariants}
              whileHover={{ scale: 1.05, y: -10 }}
              className={`card bg-gradient-to-br ${stat.color} text-white shadow-xl`}
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-semibold opacity-90">{stat.label}</p>
                  <motion.p
                    className="text-4xl font-bold mt-2"
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.3 + idx * 0.1, type: 'spring', stiffness: 100 }}
                  >
                    {stat.value}
                  </motion.p>
                </div>
                <motion.div
                  animate={{ rotate: [0, 10, -10, 0] }}
                  transition={{ duration: 2, repeat: Infinity }}
                >
                  <Icon size={32} className="opacity-50" />
                </motion.div>
              </div>
            </motion.div>
          );
        })}
      </motion.div>

      {/* Quick Actions */}
      <motion.div
        className="grid md:grid-cols-2 gap-6 mb-8"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        <motion.div variants={itemVariants}>
          <Link 
            to="/book-appointment" 
            className="card hover:shadow-2xl transition-all group"
          >
            <motion.div 
              className="flex items-center"
              whileHover={{ x: 10 }}
            >
              <motion.div
                className="text-5xl mr-4"
                animate={{ rotate: [0, -10, 10, 0] }}
                transition={{ duration: 2, repeat: Infinity }}
              >
                📅
              </motion.div>
              <div>
                <h3 className="text-xl font-bold text-gray-900 group-hover:text-blue-600 transition">Book New Appointment</h3>
                <p className="text-gray-600">Schedule a new appointment slot</p>
              </div>
            </motion.div>
          </Link>
        </motion.div>

        <motion.div variants={itemVariants}>
          <Link 
            to="/my-appointments" 
            className="card hover:shadow-2xl transition-all group"
          >
            <motion.div 
              className="flex items-center"
              whileHover={{ x: 10 }}
            >
              <motion.div
                className="text-5xl mr-4"
                animate={{ rotate: [0, 10, -10, 0] }}
                transition={{ duration: 2, repeat: Infinity }}
              >
                📋
              </motion.div>
              <div>
                <h3 className="text-xl font-bold text-gray-900 group-hover:text-blue-600 transition">View All Appointments</h3>
                <p className="text-gray-600">Manage your existing appointments</p>
              </div>
            </motion.div>
          </Link>
        </motion.div>
      </motion.div>

      {/* Recent Appointments */}
      <motion.div
        className="card"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
      >
        <h2 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-6">
          Recent Appointments
        </h2>
        
        {recentAppointments.length === 0 ? (
          <motion.div
            className="text-center py-12"
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.6 }}
          >
            <motion.div
              className="text-6xl mb-4 inline-block"
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              📭
            </motion.div>
            <p className="text-gray-600 mb-4">No appointments yet</p>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Link to="/book-appointment" className="btn btn-primary">
                Book Your First Appointment
              </Link>
            </motion.button>
          </motion.div>
        ) : (
          <motion.div
            className="overflow-x-auto"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
          >
            <table className="w-full">
              <thead>
                <tr className="border-b bg-gray-50">
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Date</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Time</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Purpose</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Status</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Payment</th>
                </tr>
              </thead>
              <tbody>
                {recentAppointments.map((appointment, idx) => (
                  <motion.tr
                    key={appointment._id}
                    className="border-b hover:bg-blue-50 transition"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.1 }}
                    whileHover={{ scale: 1.02 }}
                  >
                    <td className="py-3 px-4">
                      {moment(appointment.date).format('MMM DD, YYYY')}
                    </td>
                    <td className="py-3 px-4">
                      {appointment.startTime} - {appointment.endTime}
                    </td>
                    <td className="py-3 px-4">{appointment.purpose}</td>
                    <td className="py-3 px-4">
                      <motion.span
                        className={getStatusBadge(appointment.status)}
                        whileHover={{ scale: 1.1 }}
                      >
                        {appointment.status}
                      </motion.span>
                    </td>
                    <td className="py-3 px-4">
                      <motion.span
                        className={getStatusBadge(appointment.paymentStatus)}
                        whileHover={{ scale: 1.1 }}
                      >
                        {appointment.paymentStatus}
                      </motion.span>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </motion.div>
        )}
      </motion.div>
    </div>
  );
};

export default Dashboard;
