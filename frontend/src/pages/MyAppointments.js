import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import api from '../utils/api';
import moment from 'moment';

const MyAppointments = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetchAppointments();
  }, [filter]);

  const fetchAppointments = async () => {
    setLoading(true);
    try {
      const url = filter === 'all' ? '/appointments/my' : `/appointments/my?status=${filter}`;
      const response = await api.get(url);
      setAppointments(response.data.data);
    } catch (error) {
      toast.error('Failed to fetch appointments');
    }
    setLoading(false);
  };

  const handleCancelAppointment = async (appointmentId) => {
    if (!window.confirm('Are you sure you want to cancel this appointment?')) {
      return;
    }

    try {
      await api.put(`/appointments/${appointmentId}/cancel`);
      toast.success('Appointment cancelled successfully');
      fetchAppointments();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to cancel appointment');
    }
  };

  const handlePayment = async (appointment) => {
    try {
      // Create Razorpay order
      const orderResponse = await api.post('/payments/create-order', {
        appointmentId: appointment._id,
        amount: appointment.amount
      });

      const { orderId, amount, currency, keyId } = orderResponse.data.data;

      // Initialize Razorpay
      const options = {
        key: keyId || process.env.REACT_APP_RAZORPAY_KEY_ID,
        amount: amount,
        currency: currency,
        name: 'AppointEase',
        description: 'Appointment Booking Payment',
        order_id: orderId,
        handler: async function (response) {
          try {
            await api.post('/payments/verify', {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              appointmentId: appointment._id
            });

            toast.success('Payment successful!');
            fetchAppointments();
          } catch (error) {
            toast.error('Payment verification failed');
          }
        },
        theme: {
          color: '#3b82f6'
        }
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (error) {
      toast.error('Failed to initiate payment');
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
        <h1 className="text-3xl font-bold text-gray-900">My Appointments</h1>
        <p className="text-gray-600 mt-2">View and manage your appointments</p>
      </div>

      {/* Filter Tabs */}
      <div className="card mb-6">
        <div className="flex flex-wrap gap-2">
          {['all', 'pending', 'approved', 'rejected', 'completed', 'cancelled'].map((status) => (
            <button
              key={status}
              onClick={() => setFilter(status)}
              className={`px-4 py-2 rounded-lg font-medium transition-all ${
                filter === status
                  ? 'bg-primary-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {status.charAt(0).toUpperCase() + status.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Appointments List */}
      {appointments.length === 0 ? (
        <div className="card text-center py-12">
          <div className="text-6xl mb-4">📭</div>
          <p className="text-gray-600 mb-4">No appointments found</p>
        </div>
      ) : (
        <div className="space-y-4">
          {appointments.map((appointment) => (
            <div key={appointment._id} className="card hover:shadow-lg transition-all">
              <div className="grid md:grid-cols-4 gap-6">
                {/* Date & Time */}
                <div>
                  <h3 className="text-sm font-semibold text-gray-500 mb-2">Date & Time</h3>
                  <p className="font-bold text-gray-900">
                    {moment(appointment.date).format('MMM DD, YYYY')}
                  </p>
                  <p className="text-gray-600">
                    {appointment.startTime} - {appointment.endTime}
                  </p>
                </div>

                {/* Purpose */}
                <div>
                  <h3 className="text-sm font-semibold text-gray-500 mb-2">Purpose</h3>
                  <p className="text-gray-900">{appointment.purpose}</p>
                  {appointment.notes && (
                    <p className="text-sm text-gray-600 mt-1">{appointment.notes}</p>
                  )}
                </div>

                {/* Status */}
                <div>
                  <h3 className="text-sm font-semibold text-gray-500 mb-2">Status</h3>
                  <div className="space-y-2">
                    <div>
                      <span className={getStatusBadge(appointment.status)}>
                        {appointment.status}
                      </span>
                    </div>
                    <div>
                      <span className="text-xs text-gray-600">Payment: </span>
                      <span className={getStatusBadge(appointment.paymentStatus)}>
                        {appointment.paymentStatus}
                      </span>
                    </div>
                  </div>
                  {appointment.rejectedReason && (
                    <p className="text-sm text-red-600 mt-2">
                      Reason: {appointment.rejectedReason}
                    </p>
                  )}
                  {appointment.adminNotes && (
                    <p className="text-sm text-gray-600 mt-2">
                      Admin Note: {appointment.adminNotes}
                    </p>
                  )}
                </div>

                {/* Actions */}
                <div>
                  <h3 className="text-sm font-semibold text-gray-500 mb-2">Actions</h3>
                  <div className="space-y-2">
                    {appointment.status === 'approved' && appointment.paymentStatus === 'pending' && (
                      <button
                        onClick={() => handlePayment(appointment)}
                        className="btn btn-success w-full text-sm"
                      >
                        Pay Now (₹{appointment.amount})
                      </button>
                    )}
                    
                    {(appointment.status === 'pending' || appointment.status === 'approved') && (
                      <button
                        onClick={() => handleCancelAppointment(appointment._id)}
                        className="btn btn-danger w-full text-sm"
                      >
                        Cancel
                      </button>
                    )}

                    {appointment.status === 'cancelled' || appointment.status === 'rejected' ? (
                      <span className="text-sm text-gray-500">No actions available</span>
                    ) : null}
                  </div>
                </div>
              </div>

              {/* Booking Info Footer */}
              <div className="mt-4 pt-4 border-t text-xs text-gray-500">
                Booked on: {moment(appointment.createdAt).format('MMM DD, YYYY hh:mm A')}
                {appointment.approvedAt && (
                  <span className="ml-4">
                    • Approved on: {moment(appointment.approvedAt).format('MMM DD, YYYY hh:mm A')}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyAppointments;
