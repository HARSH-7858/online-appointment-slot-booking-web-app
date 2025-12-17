import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import api from '../../utils/api';
import moment from 'moment';

const ManageAppointments = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [adminNotes, setAdminNotes] = useState('');
  const [rejectedReason, setRejectedReason] = useState('');

  useEffect(() => {
    fetchAppointments();
  }, [filter]);

  const fetchAppointments = async () => {
    setLoading(true);
    try {
      const url = filter === 'all' ? '/appointments' : `/appointments?status=${filter}`;
      const response = await api.get(url);
      setAppointments(response.data.data);
    } catch (error) {
      toast.error('Failed to fetch appointments');
    }
    setLoading(false);
  };

  const handleStatusUpdate = async (appointmentId, status) => {
    try {
      await api.put(`/appointments/${appointmentId}/status`, {
        status,
        adminNotes,
        rejectedReason: status === 'rejected' ? rejectedReason : undefined
      });
      toast.success(`Appointment ${status} successfully`);
      setShowModal(false);
      setAdminNotes('');
      setRejectedReason('');
      fetchAppointments();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update status');
    }
  };

  const openModal = (appointment) => {
    setSelectedAppointment(appointment);
    setShowModal(true);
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
        <h1 className="text-3xl font-bold text-gray-900">Manage Appointments</h1>
        <p className="text-gray-600 mt-2">Review and manage all appointments</p>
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

      {/* Appointments Table */}
      {appointments.length === 0 ? (
        <div className="card text-center py-12">
          <div className="text-6xl mb-4">📭</div>
          <p className="text-gray-600">No appointments found</p>
        </div>
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b">
                <th className="text-left py-3 px-4">User</th>
                <th className="text-left py-3 px-4">Date & Time</th>
                <th className="text-left py-3 px-4">Purpose</th>
                <th className="text-left py-3 px-4">Status</th>
                <th className="text-left py-3 px-4">Payment</th>
                <th className="text-left py-3 px-4">Actions</th>
              </tr>
            </thead>
            <tbody>
              {appointments.map((appointment) => (
                <tr key={appointment._id} className="border-b hover:bg-gray-50">
                  <td className="py-3 px-4">
                    <div>
                      <div className="font-semibold">{appointment.user.name}</div>
                      <div className="text-sm text-gray-600">{appointment.user.email}</div>
                      <div className="text-sm text-gray-600">{appointment.user.phone}</div>
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <div>
                      <div className="font-semibold">
                        {moment(appointment.date).format('MMM DD, YYYY')}
                      </div>
                      <div className="text-sm text-gray-600">
                        {appointment.startTime} - {appointment.endTime}
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <div>{appointment.purpose}</div>
                    {appointment.notes && (
                      <div className="text-sm text-gray-600 mt-1">{appointment.notes}</div>
                    )}
                  </td>
                  <td className="py-3 px-4">
                    <span className={getStatusBadge(appointment.status)}>
                      {appointment.status}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <span className={getStatusBadge(appointment.paymentStatus)}>
                      {appointment.paymentStatus}
                    </span>
                    <div className="text-sm text-gray-600 mt-1">₹{appointment.amount}</div>
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex gap-2">
                      {appointment.status === 'pending' && (
                        <>
                          <button
                            onClick={() => {
                              openModal(appointment);
                            }}
                            className="btn btn-success text-xs"
                          >
                            Review
                          </button>
                        </>
                      )}
                      {appointment.status === 'approved' && (
                        <button
                          onClick={() => handleStatusUpdate(appointment._id, 'completed')}
                          className="btn btn-primary text-xs"
                        >
                          Complete
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Review Modal */}
      {showModal && selectedAppointment && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Review Appointment</h2>
            
            <div className="space-y-4 mb-6">
              <div>
                <p className="text-sm text-gray-600">User</p>
                <p className="font-semibold">{selectedAppointment.user.name}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Date & Time</p>
                <p className="font-semibold">
                  {moment(selectedAppointment.date).format('MMM DD, YYYY')} •{' '}
                  {selectedAppointment.startTime} - {selectedAppointment.endTime}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Purpose</p>
                <p className="font-semibold">{selectedAppointment.purpose}</p>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label htmlFor="adminNotes">Admin Notes (Optional)</label>
                <textarea
                  id="adminNotes"
                  value={adminNotes}
                  onChange={(e) => setAdminNotes(e.target.value)}
                  placeholder="Add any notes..."
                  rows="3"
                />
              </div>

              <div>
                <label htmlFor="rejectedReason">Rejection Reason (if rejecting)</label>
                <textarea
                  id="rejectedReason"
                  value={rejectedReason}
                  onChange={(e) => setRejectedReason(e.target.value)}
                  placeholder="Reason for rejection..."
                  rows="2"
                />
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => handleStatusUpdate(selectedAppointment._id, 'approved')}
                  className="btn btn-success flex-1"
                >
                  Approve
                </button>
                <button
                  onClick={() => handleStatusUpdate(selectedAppointment._id, 'rejected')}
                  className="btn btn-danger flex-1"
                >
                  Reject
                </button>
              </div>

              <button
                onClick={() => {
                  setShowModal(false);
                  setAdminNotes('');
                  setRejectedReason('');
                }}
                className="btn btn-secondary w-full"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageAppointments;
