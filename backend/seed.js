const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

// Models
const User = require('./models/User');
const Slot = require('./models/Slot');

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('MongoDB Connected');
  } catch (error) {
    console.error('Error:', error.message);
    process.exit(1);
  }
};

const seedData = async () => {
  try {
    // Clear existing data
    await User.deleteMany({});
    await Slot.deleteMany({});
    console.log('Cleared existing data');

    // Create Admin User
    const adminPassword = await bcrypt.hash('admin123', 10);
    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@example.com',
      password: adminPassword,
      phone: '+1234567890',
      role: 'admin',
      isActive: true
    });
    console.log('Admin user created:', admin.email);

    // Create Regular User
    const userPassword = await bcrypt.hash('user123', 10);
    const user = await User.create({
      name: 'John Doe',
      email: 'user@example.com',
      password: userPassword,
      phone: '+1234567891',
      role: 'user',
      isActive: true
    });
    console.log('Regular user created:', user.email);

    // Create sample slots for next 7 days
    const slots = [];
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const timeSlots = [
      { startTime: '09:00', endTime: '10:00' },
      { startTime: '10:00', endTime: '11:00' },
      { startTime: '11:00', endTime: '12:00' },
      { startTime: '14:00', endTime: '15:00' },
      { startTime: '15:00', endTime: '16:00' },
      { startTime: '16:00', endTime: '17:00' }
    ];

    for (let i = 0; i < 7; i++) {
      const date = new Date(today);
      date.setDate(date.getDate() + i);

      for (const timeSlot of timeSlots) {
        slots.push({
          date: date,
          startTime: timeSlot.startTime,
          endTime: timeSlot.endTime,
          isBooked: false,
          isBlocked: false,
          maxBookings: 1,
          currentBookings: 0
        });
      }
    }

    await Slot.insertMany(slots);
    console.log(`Created ${slots.length} slots for the next 7 days`);

    console.log('\n=================================');
    console.log('Database seeded successfully!');
    console.log('=================================');
    console.log('\nDemo Credentials:');
    console.log('\nAdmin:');
    console.log('  Email: admin@example.com');
    console.log('  Password: admin123');
    console.log('\nUser:');
    console.log('  Email: user@example.com');
    console.log('  Password: user123');
    console.log('=================================\n');

    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

// Run seed
connectDB().then(() => seedData());
