import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import Calendar from 'react-calendar';
import api from '../../utils/api';
import moment from 'moment';

const ManageSlots = () => {
  const [slots, setSlots] = useState([]);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [loading, setLoading] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showBulkModal, setShowBulkModal] = useState(false);

  // Single slot creation
  const [newSlot, setNewSlot] = useState({
    date: new Date(),
    startTime: '09:00',
    endTime: '10:00',
    maxBookings: 1
  });

  // Bulk slot creation
  const [bulkSlot, setBulkSlot] = useState({
    startDate: new Date(),
    endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
    timeSlots: [{ startTime: '09:00', endTime: '10:00' }],
    maxBookings: 1
  });

  useEffect(() => {
    fetchSlots();
  }, [selectedDate]);

  const fetchSlots = async () => {
    setLoading(true);
    try {
      const date = moment(selectedDate).format('YYYY-MM-DD');
      const response = await api.get(`/slots?date=${date}`);
      setSlots(response.data.data);
    } catch (error) {
      toast.error('Failed to fetch slots');
    }
    setLoading(false);
  };

  const handleCreateSlot = async (e) => {
    e.preventDefault();
    try {
      await api.post('/slots', newSlot);
      toast.success('Slot created successfully');
      setShowCreateModal(false);
      setNewSlot({
        date: new Date(),
        startTime: '09:00',
        endTime: '10:00',
        maxBookings: 1
      });
      fetchSlots();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create slot');
    }
  };

  const handleBulkCreate = async (e) => {
    e.preventDefault();
    try {
      await api.post('/slots/bulk', bulkSlot);
      toast.success('Bulk slots created successfully');
      setShowBulkModal(false);
      fetchSlots();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create bulk slots');
    }
  };

  const handleToggleBlock = async (slotId, isBlocked) => {
    const reason = isBlocked ? prompt('Enter reason for blocking:') : null;
    if (isBlocked && !reason) return;

    try {
      await api.put(`/slots/${slotId}/block`, {
        isBlocked,
        blockedReason: reason
      });
      toast.success(`Slot ${isBlocked ? 'blocked' : 'unblocked'} successfully`);
      fetchSlots();
    } catch (error) {
      toast.error('Failed to update slot');
    }
  };

  const handleDeleteSlot = async (slotId) => {
    if (!window.confirm('Are you sure you want to delete this slot?')) return;

    try {
      await api.delete(`/slots/${slotId}`);
      toast.success('Slot deleted successfully');
      fetchSlots();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to delete slot');
    }
  };

  const addTimeSlot = () => {
    setBulkSlot({
      ...bulkSlot,
      timeSlots: [...bulkSlot.timeSlots, { startTime: '09:00', endTime: '10:00' }]
    });
  };

  const removeTimeSlot = (index) => {
    const newTimeSlots = bulkSlot.timeSlots.filter((_, i) => i !== index);
    setBulkSlot({ ...bulkSlot, timeSlots: newTimeSlots });
  };

  const updateTimeSlot = (index, field, value) => {
    const newTimeSlots = [...bulkSlot.timeSlots];
    newTimeSlots[index][field] = value;
    setBulkSlot({ ...bulkSlot, timeSlots: newTimeSlots });
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8 flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Manage Slots</h1>
          <p className="text-gray-600 mt-2">Create and manage appointment slots</p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => setShowCreateModal(true)}
            className="btn btn-primary"
          >
            Create Single Slot
          </button>
          <button
            onClick={() => setShowBulkModal(true)}
            className="btn btn-success"
          >
            Bulk Create Slots
          </button>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Calendar */}
        <div className="card">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Select Date</h2>
          <Calendar
            onChange={setSelectedDate}
            value={selectedDate}
            className="w-full"
          />
        </div>

        {/* Slots List */}
        <div className="lg:col-span-2">
          <div className="card">
            <h2 className="text-xl font-bold text-gray-900 mb-4">
              Slots for {moment(selectedDate).format('MMMM DD, YYYY')}
            </h2>

            {loading ? (
              <div className="flex justify-center py-8">
                <div className="spinner"></div>
              </div>
            ) : slots.length === 0 ? (
              <div className="text-center py-12">
                <div className="text-4xl mb-4">📭</div>
                <p className="text-gray-600">No slots for this date</p>
              </div>
            ) : (
              <div className="space-y-3">
                {slots.map((slot) => (
                  <div
                    key={slot._id}
                    className={`p-4 rounded-lg border-2 ${
                      slot.isBlocked
                        ? 'border-red-300 bg-red-50'
                        : slot.isBooked
                        ? 'border-green-300 bg-green-50'
                        : 'border-gray-200 bg-gray-50'
                    }`}
                  >
                    <div className="flex justify-between items-center">
                      <div>
                        <div className="font-bold text-lg">
                          {slot.startTime} - {slot.endTime}
                        </div>
                        <div className="text-sm text-gray-600 mt-1">
                          Bookings: {slot.currentBookings} / {slot.maxBookings}
                        </div>
                        {slot.isBlocked && (
                          <div className="text-sm text-red-600 mt-1">
                            Blocked: {slot.blockedReason}
                          </div>
                        )}
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleToggleBlock(slot._id, !slot.isBlocked)}
                          className={`btn text-xs ${
                            slot.isBlocked ? 'btn-success' : 'btn-secondary'
                          }`}
                        >
                          {slot.isBlocked ? 'Unblock' : 'Block'}
                        </button>
                        {slot.currentBookings === 0 && (
                          <button
                            onClick={() => handleDeleteSlot(slot._id)}
                            className="btn btn-danger text-xs"
                          >
                            Delete
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Create Single Slot Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Create Slot</h2>
            <form onSubmit={handleCreateSlot} className="space-y-4">
              <div>
                <label>Date</label>
                <input
                  type="date"
                  value={moment(newSlot.date).format('YYYY-MM-DD')}
                  onChange={(e) => setNewSlot({ ...newSlot, date: new Date(e.target.value) })}
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label>Start Time</label>
                  <input
                    type="time"
                    value={newSlot.startTime}
                    onChange={(e) => setNewSlot({ ...newSlot, startTime: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <label>End Time</label>
                  <input
                    type="time"
                    value={newSlot.endTime}
                    onChange={(e) => setNewSlot({ ...newSlot, endTime: e.target.value })}
                    required
                  />
                </div>
              </div>
              <div>
                <label>Max Bookings</label>
                <input
                  type="number"
                  min="1"
                  value={newSlot.maxBookings}
                  onChange={(e) => setNewSlot({ ...newSlot, maxBookings: parseInt(e.target.value) })}
                  required
                />
              </div>
              <div className="flex gap-3">
                <button type="submit" className="btn btn-primary flex-1">
                  Create Slot
                </button>
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="btn btn-secondary flex-1"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Bulk Create Modal */}
      {showBulkModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 overflow-y-auto">
          <div className="bg-white rounded-lg p-6 max-w-2xl w-full mx-4 my-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Bulk Create Slots</h2>
            <form onSubmit={handleBulkCreate} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label>Start Date</label>
                  <input
                    type="date"
                    value={moment(bulkSlot.startDate).format('YYYY-MM-DD')}
                    onChange={(e) => setBulkSlot({ ...bulkSlot, startDate: new Date(e.target.value) })}
                    required
                  />
                </div>
                <div>
                  <label>End Date</label>
                  <input
                    type="date"
                    value={moment(bulkSlot.endDate).format('YYYY-MM-DD')}
                    onChange={(e) => setBulkSlot({ ...bulkSlot, endDate: new Date(e.target.value) })}
                    required
                  />
                </div>
              </div>

              <div>
                <label>Max Bookings per Slot</label>
                <input
                  type="number"
                  min="1"
                  value={bulkSlot.maxBookings}
                  onChange={(e) => setBulkSlot({ ...bulkSlot, maxBookings: parseInt(e.target.value) })}
                  required
                />
              </div>

              <div>
                <div className="flex justify-between items-center mb-2">
                  <label className="mb-0">Time Slots</label>
                  <button
                    type="button"
                    onClick={addTimeSlot}
                    className="btn btn-primary text-xs"
                  >
                    + Add Time Slot
                  </button>
                </div>
                <div className="space-y-2">
                  {bulkSlot.timeSlots.map((timeSlot, index) => (
                    <div key={index} className="flex gap-2 items-center">
                      <input
                        type="time"
                        value={timeSlot.startTime}
                        onChange={(e) => updateTimeSlot(index, 'startTime', e.target.value)}
                        required
                      />
                      <span>to</span>
                      <input
                        type="time"
                        value={timeSlot.endTime}
                        onChange={(e) => updateTimeSlot(index, 'endTime', e.target.value)}
                        required
                      />
                      {bulkSlot.timeSlots.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeTimeSlot(index)}
                          className="btn btn-danger text-xs"
                        >
                          Remove
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex gap-3">
                <button type="submit" className="btn btn-success flex-1">
                  Create Slots
                </button>
                <button
                  type="button"
                  onClick={() => setShowBulkModal(false)}
                  className="btn btn-secondary flex-1"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageSlots;
