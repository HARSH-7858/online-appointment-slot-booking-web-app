const nodemailer = require('nodemailer');
const twilio = require('twilio');

// Email transporter
const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: process.env.EMAIL_PORT,
  secure: false,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD
  }
});

// Twilio client
let twilioClient;
if (process.env.TWILIO_ACCOUNT_SID && 
    process.env.TWILIO_AUTH_TOKEN && 
    process.env.TWILIO_ACCOUNT_SID.startsWith('AC')) {
  twilioClient = twilio(
    process.env.TWILIO_ACCOUNT_SID,
    process.env.TWILIO_AUTH_TOKEN
  );
}

// Send booking confirmation email
exports.sendBookingConfirmation = async (appointment) => {
  try {
    const emailContent = `
      <h2>Appointment Booking Confirmation</h2>
      <p>Dear ${appointment.user.name},</p>
      <p>Your appointment has been successfully booked and is pending approval.</p>
      
      <h3>Appointment Details:</h3>
      <ul>
        <li><strong>Date:</strong> ${new Date(appointment.date).toLocaleDateString()}</li>
        <li><strong>Time:</strong> ${appointment.startTime} - ${appointment.endTime}</li>
        <li><strong>Purpose:</strong> ${appointment.purpose}</li>
        <li><strong>Status:</strong> ${appointment.status.toUpperCase()}</li>
        <li><strong>Amount:</strong> ₹${appointment.amount}</li>
      </ul>
      
      <p>You will receive another notification once your appointment is approved by the admin.</p>
      <p>To complete your booking, please proceed with the payment.</p>
      
      <p>Thank you for choosing our service!</p>
      
      <hr>
      <p style="font-size: 12px; color: #666;">
        This is an automated message. Please do not reply to this email.
      </p>
    `;

    const mailOptions = {
      from: process.env.EMAIL_FROM,
      to: appointment.user.email,
      subject: 'Appointment Booking Confirmation',
      html: emailContent
    };

    await transporter.sendMail(mailOptions);
    console.log(`Booking confirmation email sent to ${appointment.user.email}`);

    // Send SMS if Twilio is configured
    if (twilioClient && appointment.user.phone) {
      const smsMessage = `Your appointment for ${new Date(appointment.date).toLocaleDateString()} at ${appointment.startTime} has been booked successfully. Status: Pending Approval.`;
      
      await twilioClient.messages.create({
        body: smsMessage,
        from: process.env.TWILIO_PHONE_NUMBER,
        to: appointment.user.phone
      });
      
      console.log(`Booking confirmation SMS sent to ${appointment.user.phone}`);
    }

    return { success: true };
  } catch (error) {
    console.error('Notification error:', error);
    return { success: false, error: error.message };
  }
};

// Send status update notification
exports.sendStatusUpdate = async (appointment, newStatus) => {
  try {
    let statusMessage = '';
    let emailSubject = '';

    switch (newStatus) {
      case 'approved':
        statusMessage = 'Your appointment has been approved!';
        emailSubject = 'Appointment Approved';
        break;
      case 'rejected':
        statusMessage = `Your appointment has been rejected. Reason: ${appointment.rejectedReason || 'Not specified'}`;
        emailSubject = 'Appointment Rejected';
        break;
      case 'completed':
        statusMessage = 'Your appointment has been marked as completed. Thank you for your visit!';
        emailSubject = 'Appointment Completed';
        break;
      case 'cancelled':
        statusMessage = 'Your appointment has been cancelled.';
        emailSubject = 'Appointment Cancelled';
        break;
      default:
        statusMessage = `Your appointment status has been updated to: ${newStatus}`;
        emailSubject = 'Appointment Status Update';
    }

    const emailContent = `
      <h2>${emailSubject}</h2>
      <p>Dear ${appointment.user.name},</p>
      <p>${statusMessage}</p>
      
      <h3>Appointment Details:</h3>
      <ul>
        <li><strong>Date:</strong> ${new Date(appointment.date).toLocaleDateString()}</li>
        <li><strong>Time:</strong> ${appointment.startTime} - ${appointment.endTime}</li>
        <li><strong>Purpose:</strong> ${appointment.purpose}</li>
        <li><strong>Status:</strong> ${newStatus.toUpperCase()}</li>
      </ul>
      
      ${appointment.adminNotes ? `<p><strong>Admin Notes:</strong> ${appointment.adminNotes}</p>` : ''}
      
      <p>If you have any questions, please contact us.</p>
      
      <hr>
      <p style="font-size: 12px; color: #666;">
        This is an automated message. Please do not reply to this email.
      </p>
    `;

    const mailOptions = {
      from: process.env.EMAIL_FROM,
      to: appointment.user.email,
      subject: emailSubject,
      html: emailContent
    };

    await transporter.sendMail(mailOptions);
    console.log(`Status update email sent to ${appointment.user.email}`);

    // Send SMS if Twilio is configured
    if (twilioClient && appointment.user.phone) {
      const smsMessage = `Appointment Update: ${statusMessage} Date: ${new Date(appointment.date).toLocaleDateString()} at ${appointment.startTime}`;
      
      await twilioClient.messages.create({
        body: smsMessage,
        from: process.env.TWILIO_PHONE_NUMBER,
        to: appointment.user.phone
      });
      
      console.log(`Status update SMS sent to ${appointment.user.phone}`);
    }

    return { success: true };
  } catch (error) {
    console.error('Notification error:', error);
    return { success: false, error: error.message };
  }
};

// Send payment confirmation
exports.sendPaymentConfirmation = async (appointment, paymentId) => {
  try {
    const emailContent = `
      <h2>Payment Confirmation</h2>
      <p>Dear ${appointment.user.name},</p>
      <p>Your payment has been received successfully!</p>
      
      <h3>Payment Details:</h3>
      <ul>
        <li><strong>Payment ID:</strong> ${paymentId}</li>
        <li><strong>Amount:</strong> ₹${appointment.amount}</li>
        <li><strong>Date:</strong> ${new Date().toLocaleDateString()}</li>
      </ul>
      
      <h3>Appointment Details:</h3>
      <ul>
        <li><strong>Date:</strong> ${new Date(appointment.date).toLocaleDateString()}</li>
        <li><strong>Time:</strong> ${appointment.startTime} - ${appointment.endTime}</li>
        <li><strong>Purpose:</strong> ${appointment.purpose}</li>
      </ul>
      
      <p>Your appointment is confirmed. We look forward to seeing you!</p>
      
      <hr>
      <p style="font-size: 12px; color: #666;">
        This is an automated message. Please do not reply to this email.
      </p>
    `;

    const mailOptions = {
      from: process.env.EMAIL_FROM,
      to: appointment.user.email,
      subject: 'Payment Confirmation - Appointment Booking',
      html: emailContent
    };

    await transporter.sendMail(mailOptions);
    console.log(`Payment confirmation email sent to ${appointment.user.email}`);

    return { success: true };
  } catch (error) {
    console.error('Notification error:', error);
    return { success: false, error: error.message };
  }
};

// Send reminder notification
exports.sendReminder = async (appointment) => {
  try {
    const emailContent = `
      <h2>Appointment Reminder</h2>
      <p>Dear ${appointment.user.name},</p>
      <p>This is a reminder for your upcoming appointment.</p>
      
      <h3>Appointment Details:</h3>
      <ul>
        <li><strong>Date:</strong> ${new Date(appointment.date).toLocaleDateString()}</li>
        <li><strong>Time:</strong> ${appointment.startTime} - ${appointment.endTime}</li>
        <li><strong>Purpose:</strong> ${appointment.purpose}</li>
      </ul>
      
      <p>Please arrive 5-10 minutes early.</p>
      <p>If you need to cancel or reschedule, please do so at least 24 hours in advance.</p>
      
      <p>See you soon!</p>
      
      <hr>
      <p style="font-size: 12px; color: #666;">
        This is an automated message. Please do not reply to this email.
      </p>
    `;

    const mailOptions = {
      from: process.env.EMAIL_FROM,
      to: appointment.user.email,
      subject: 'Appointment Reminder',
      html: emailContent
    };

    await transporter.sendMail(mailOptions);
    console.log(`Reminder email sent to ${appointment.user.email}`);

    // Send SMS if Twilio is configured
    if (twilioClient && appointment.user.phone) {
      const smsMessage = `Reminder: You have an appointment tomorrow at ${appointment.startTime}. Please arrive 5-10 minutes early.`;
      
      await twilioClient.messages.create({
        body: smsMessage,
        from: process.env.TWILIO_PHONE_NUMBER,
        to: appointment.user.phone
      });
      
      console.log(`Reminder SMS sent to ${appointment.user.phone}`);
    }

    return { success: true };
  } catch (error) {
    console.error('Notification error:', error);
    return { success: false, error: error.message };
  }
};
