import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import api from '../../utils/api';

const Analytics = () => {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState('30');

  useEffect(() => {
    fetchAnalytics();
  }, [period]);

  const fetchAnalytics = async () => {
    setLoading(true);
    try {
      const response = await api.get(`/admin/analytics?period=${period}`);
      setAnalytics(response.data.data);
      setLoading(false);
    } catch (error) {
      toast.error('Failed to fetch analytics');
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="spinner"></div>
      </div>
    );
  }

  const utilizationPercentage = analytics.slotUtilization.totalSlots > 0
    ? ((analytics.slotUtilization.bookedSlots / analytics.slotUtilization.totalSlots) * 100).toFixed(1)
    : 0;

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8 flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Analytics</h1>
          <p className="text-gray-600 mt-2">View system analytics and trends</p>
        </div>
        <div>
          <select
            value={period}
            onChange={(e) => setPeriod(e.target.value)}
            className="px-4 py-2 border rounded-lg"
          >
            <option value="7">Last 7 Days</option>
            <option value="30">Last 30 Days</option>
            <option value="90">Last 90 Days</option>
          </select>
        </div>
      </div>

      {/* Slot Utilization */}
      <div className="card mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Slot Utilization</h2>
        <div className="grid md:grid-cols-4 gap-6">
          <div className="text-center">
            <p className="text-gray-600 mb-2">Total Slots</p>
            <p className="text-4xl font-bold text-gray-900">
              {analytics.slotUtilization.totalSlots}
            </p>
          </div>
          <div className="text-center">
            <p className="text-gray-600 mb-2">Booked Slots</p>
            <p className="text-4xl font-bold text-green-600">
              {analytics.slotUtilization.bookedSlots}
            </p>
          </div>
          <div className="text-center">
            <p className="text-gray-600 mb-2">Blocked Slots</p>
            <p className="text-4xl font-bold text-red-600">
              {analytics.slotUtilization.blockedSlots}
            </p>
          </div>
          <div className="text-center">
            <p className="text-gray-600 mb-2">Utilization Rate</p>
            <p className="text-4xl font-bold text-blue-600">{utilizationPercentage}%</p>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mt-6">
          <div className="w-full bg-gray-200 rounded-full h-4">
            <div
              className="bg-gradient-to-r from-blue-500 to-blue-600 h-4 rounded-full transition-all"
              style={{ width: `${utilizationPercentage}%` }}
            ></div>
          </div>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        {/* Appointment Trend */}
        <div className="card">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Appointment Trend</h2>
          {analytics.appointmentTrend.length === 0 ? (
            <p className="text-gray-600 text-center py-8">No data available</p>
          ) : (
            <div className="space-y-3">
              {analytics.appointmentTrend.map((item) => (
                <div key={item._id} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                  <span className="font-semibold text-gray-900">{item._id}</span>
                  <div className="flex items-center gap-3">
                    <div className="w-32 bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-blue-600 h-2 rounded-full"
                        style={{
                          width: `${(item.count / Math.max(...analytics.appointmentTrend.map(a => a.count))) * 100}%`
                        }}
                      ></div>
                    </div>
                    <span className="font-bold text-blue-600 w-12 text-right">{item.count}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Revenue Trend */}
        <div className="card">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Revenue Trend</h2>
          {analytics.revenueTrend.length === 0 ? (
            <p className="text-gray-600 text-center py-8">No revenue data available</p>
          ) : (
            <div className="space-y-3">
              {analytics.revenueTrend.map((item) => (
                <div key={item._id} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                  <span className="font-semibold text-gray-900">{item._id}</span>
                  <div className="flex items-center gap-3">
                    <div className="w-32 bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-green-600 h-2 rounded-full"
                        style={{
                          width: `${(item.revenue / Math.max(...analytics.revenueTrend.map(r => r.revenue))) * 100}%`
                        }}
                      ></div>
                    </div>
                    <span className="font-bold text-green-600 w-16 text-right">₹{item.revenue}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
          {analytics.revenueTrend.length > 0 && (
            <div className="mt-6 pt-6 border-t">
              <div className="flex justify-between items-center">
                <span className="text-lg font-semibold text-gray-900">Total Revenue:</span>
                <span className="text-2xl font-bold text-green-600">
                  ₹{analytics.revenueTrend.reduce((sum, item) => sum + item.revenue, 0)}
                </span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid md:grid-cols-3 gap-6 mt-8">
        <div className="card text-center bg-gradient-to-br from-blue-500 to-blue-600 text-white">
          <h3 className="text-lg font-semibold mb-2">Avg Appointments/Day</h3>
          <p className="text-4xl font-bold">
            {analytics.appointmentTrend.length > 0
              ? (
                  analytics.appointmentTrend.reduce((sum, item) => sum + item.count, 0) /
                  analytics.appointmentTrend.length
                ).toFixed(1)
              : 0}
          </p>
        </div>

        <div className="card text-center bg-gradient-to-br from-green-500 to-green-600 text-white">
          <h3 className="text-lg font-semibold mb-2">Avg Revenue/Day</h3>
          <p className="text-4xl font-bold">
            ₹
            {analytics.revenueTrend.length > 0
              ? (
                  analytics.revenueTrend.reduce((sum, item) => sum + item.revenue, 0) /
                  analytics.revenueTrend.length
                ).toFixed(0)
              : 0}
          </p>
        </div>

        <div className="card text-center bg-gradient-to-br from-purple-500 to-purple-600 text-white">
          <h3 className="text-lg font-semibold mb-2">Available Slots</h3>
          <p className="text-4xl font-bold">
            {analytics.slotUtilization.totalSlots -
              analytics.slotUtilization.bookedSlots -
              analytics.slotUtilization.blockedSlots}
          </p>
        </div>
      </div>
    </div>
  );
};

export default Analytics;
