import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Calendar from 'react-calendar';
import 'react-calendar/dist/Calendar.css';
import { toast } from 'react-toastify';
import api from '../utils/api';
import moment from 'moment';

const BookAppointment = () => {
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [availableSlots, setAvailableSlots] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [purpose, setPurpose] = useState('');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (selectedDate) {
      fetchAvailableSlots();
    }
  }, [selectedDate]);

  const fetchAvailableSlots = async () => {
    setLoadingSlots(true);
    try {
      const formattedDate = moment(selectedDate).format('YYYY-MM-DD');
      const response = await api.get(`/slots/available?date=${formattedDate}`);
      setAvailableSlots(response.data.data);
    } catch (error) {
      toast.error('Failed to fetch available slots');
    }
    setLoadingSlots(false);
  };

  const handleDateChange = (date) => {
    setSelectedDate(date);
    setSelectedSlot(null);
  };

  const handleSlotSelect = (slot) => {
    setSelectedSlot(slot);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!selectedSlot) {
      toast.error('Please select a time slot');
      return;
    }

    if (!purpose.trim()) {
      toast.error('Please provide purpose of appointment');
      return;
    }

    setLoading(true);

    try {
      const response = await api.post('/appointments', {
        slotId: selectedSlot._id,
        purpose,
        notes
      });

      toast.success('Appointment booked successfully!');
      
      // Ask if user wants to make payment
      const makePayment = window.confirm('Would you like to proceed with payment now?');
      
      if (makePayment) {
        await initiatePayment(response.data.data);
      } else {
        navigate('/my-appointments');
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to book appointment');
    }

    setLoading(false);
  };

  const initiatePayment = async (appointment) => {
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
            // Verify payment
            await api.post('/payments/verify', {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              appointmentId: appointment._id
            });

            toast.success('Payment successful!');
            navigate('/my-appointments');
          } catch (error) {
            toast.error('Payment verification failed');
          }
        },
        prefill: {
          name: appointment.user?.name,
          email: appointment.user?.email,
          contact: appointment.user?.phone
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

  const isDateDisabled = ({ date }) => {
    return date < new Date(new Date().setHours(0, 0, 0, 0));
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Book an Appointment</h1>
        <p className="text-gray-600 mt-2">Select a date and time slot for your appointment</p>
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        {/* Calendar Section */}
        <div className="card">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Select Date</h2>
          <Calendar
            onChange={handleDateChange}
            value={selectedDate}
            minDate={new Date()}
            tileDisabled={isDateDisabled}
            className="w-full"
          />
          
          <div className="mt-6">
            <p className="text-sm text-gray-600">
              Selected Date: <span className="font-semibold">{moment(selectedDate).format('MMMM DD, YYYY')}</span>
            </p>
          </div>
        </div>

        {/* Time Slots Section */}
        <div className="card">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Available Time Slots</h2>
          
          {loadingSlots ? (
            <div className="flex justify-center py-8">
              <div className="spinner"></div>
            </div>
          ) : availableSlots.length === 0 ? (
            <div className="text-center py-8">
              <div className="text-4xl mb-4">😔</div>
              <p className="text-gray-600">No slots available for this date</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 mb-6">
              {availableSlots.map((slot) => (
                <button
                  key={slot._id}
                  onClick={() => handleSlotSelect(slot)}
                  className={`p-4 border-2 rounded-lg transition-all ${
                    selectedSlot?._id === slot._id
                      ? 'border-primary-600 bg-primary-50'
                      : 'border-gray-200 hover:border-primary-300'
                  }`}
                >
                  <div className="font-semibold text-gray-900">
                    {slot.startTime} - {slot.endTime}
                  </div>
                  <div className="text-sm text-gray-600 mt-1">
                    {slot.maxBookings - slot.currentBookings} slot(s) available
                  </div>
                </button>
              ))}
            </div>
          )}

          {/* Booking Form */}
          {selectedSlot && (
            <form onSubmit={handleSubmit} className="space-y-4 border-t pt-6">
              <div>
                <label htmlFor="purpose">Purpose of Appointment *</label>
                <input
                  id="purpose"
                  type="text"
                  value={purpose}
                  onChange={(e) => setPurpose(e.target.value)}
                  placeholder="e.g., Consultation, Meeting, etc."
                  required
                />
              </div>

              <div>
                <label htmlFor="notes">Additional Notes (Optional)</label>
                <textarea
                  id="notes"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Any additional information..."
                  rows="3"
                />
              </div>

              <div className="bg-blue-50 p-4 rounded-lg">
                <p className="text-sm font-semibold text-blue-900">Booking Summary</p>
                <div className="mt-2 text-sm text-blue-800">
                  <p>Date: {moment(selectedDate).format('MMMM DD, YYYY')}</p>
                  <p>Time: {selectedSlot.startTime} - {selectedSlot.endTime}</p>
                  <p className="font-bold mt-2">Booking Fee: ₹500</p>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="btn btn-primary w-full"
              >
                {loading ? 'Booking...' : 'Book Appointment'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default BookAppointment;
