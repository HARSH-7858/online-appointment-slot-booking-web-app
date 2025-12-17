import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import api from '../../utils/api';
import moment from 'moment';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardStats();
  }, []);

  const fetchDashboardStats = async () => {
    try {
      const response = await api.get('/admin/stats');
      setStats(response.data.data);
      setLoading(false);
    } catch (error) {
      toast.error('Failed to fetch dashboard stats');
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
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
        <p className="text-gray-600 mt-2">System overview and statistics</p>
      </div>

      {/* Stats Grid */}
      <div className="grid md:grid-cols-4 gap-6 mb-8">
        <div className="card bg-gradient-to-br from-blue-500 to-blue-600 text-white">
          <h3 className="text-lg font-semibold mb-2">Total Users</h3>
          <p className="text-4xl font-bold">{stats.totalUsers}</p>
        </div>

        <div className="card bg-gradient-to-br from-green-500 to-green-600 text-white">
          <h3 className="text-lg font-semibold mb-2">Total Appointments</h3>
          <p className="text-4xl font-bold">{stats.totalAppointments}</p>
        </div>

        <div className="card bg-gradient-to-br from-purple-500 to-purple-600 text-white">
          <h3 className="text-lg font-semibold mb-2">Total Slots</h3>
          <p className="text-4xl font-bold">{stats.totalSlots}</p>
        </div>

        <div className="card bg-gradient-to-br from-yellow-500 to-yellow-600 text-white">
          <h3 className="text-lg font-semibold mb-2">Monthly Revenue</h3>
          <p className="text-4xl font-bold">₹{stats.monthlyRevenue}</p>
        </div>
      </div>

      {/* Appointment Stats */}
      <div className="grid md:grid-cols-2 gap-6 mb-8">
        <div className="card">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Appointment Status</h2>
          <div className="space-y-3">
            {stats.appointmentStats.map((stat) => (
              <div key={stat._id} className="flex justify-between items-center">
                <span className={getStatusBadge(stat._id)}>{stat._id}</span>
                <span className="font-bold text-gray-900">{stat.count}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Payment Status</h2>
          <div className="space-y-3">
            {stats.paymentStats.map((stat) => (
              <div key={stat._id} className="flex justify-between items-center">
                <span className={getStatusBadge(stat._id)}>{stat._id}</span>
                <div className="text-right">
                  <div className="font-bold text-gray-900">{stat.count} payments</div>
                  <div className="text-sm text-gray-600">₹{stat.totalAmount}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid md:grid-cols-3 gap-6 mb-8">
        <Link to="/admin/appointments" className="card hover:shadow-xl transition-all">
          <div className="text-center">
            <div className="text-5xl mb-3">📋</div>
            <h3 className="text-xl font-bold text-gray-900">Manage Appointments</h3>
            <p className="text-gray-600 mt-2">Review and approve appointments</p>
          </div>
        </Link>

        <Link to="/admin/slots" className="card hover:shadow-xl transition-all">
          <div className="text-center">
            <div className="text-5xl mb-3">🕐</div>
            <h3 className="text-xl font-bold text-gray-900">Manage Slots</h3>
            <p className="text-gray-600 mt-2">Create and manage time slots</p>
          </div>
        </Link>

        <Link to="/admin/users" className="card hover:shadow-xl transition-all">
          <div className="text-center">
            <div className="text-5xl mb-3">👥</div>
            <h3 className="text-xl font-bold text-gray-900">Manage Users</h3>
            <p className="text-gray-600 mt-2">View and manage users</p>
          </div>
        </Link>
      </div>

      {/* Upcoming Appointments */}
      <div className="card mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Upcoming Appointments</h2>
        {stats.upcomingAppointments.length === 0 ? (
          <p className="text-gray-600 text-center py-8">No upcoming appointments</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-3 px-4">User</th>
                  <th className="text-left py-3 px-4">Date</th>
                  <th className="text-left py-3 px-4">Time</th>
                  <th className="text-left py-3 px-4">Purpose</th>
                  <th className="text-left py-3 px-4">Contact</th>
                </tr>
              </thead>
              <tbody>
                {stats.upcomingAppointments.map((appointment) => (
                  <tr key={appointment._id} className="border-b hover:bg-gray-50">
                    <td className="py-3 px-4">{appointment.user.name}</td>
                    <td className="py-3 px-4">
                      {moment(appointment.date).format('MMM DD, YYYY')}
                    </td>
                    <td className="py-3 px-4">
                      {appointment.startTime} - {appointment.endTime}
                    </td>
                    <td className="py-3 px-4">{appointment.purpose}</td>
                    <td className="py-3 px-4">
                      <div className="text-sm">
                        <div>{appointment.user.email}</div>
                        <div className="text-gray-600">{appointment.user.phone}</div>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Recent Appointments */}
      <div className="card">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Recent Appointments</h2>
        {stats.recentAppointments.length === 0 ? (
          <p className="text-gray-600 text-center py-8">No recent appointments</p>
        ) : (
          <div className="space-y-4">
            {stats.recentAppointments.map((appointment) => (
              <div key={appointment._id} className="p-4 bg-gray-50 rounded-lg">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="font-semibold text-gray-900">{appointment.user.name}</p>
                    <p className="text-sm text-gray-600">{appointment.user.email}</p>
                    <p className="text-sm text-gray-600 mt-1">
                      {moment(appointment.date).format('MMM DD, YYYY')} • {appointment.startTime} - {appointment.endTime}
                    </p>
                  </div>
                  <span className={getStatusBadge(appointment.status)}>
                    {appointment.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
