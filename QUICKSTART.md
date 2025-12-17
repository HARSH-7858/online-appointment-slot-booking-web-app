# 🚀 Quick Start Guide

## Prerequisites Check
Before starting, make sure you have:
- ✅ Node.js installed (run `node --version`)
- ✅ MongoDB installed and running (run `mongo --version`)
- ✅ npm or yarn installed

## Step-by-Step Setup (5 minutes)

### 1️⃣ Backend Setup

```bash
# Navigate to backend folder
cd backend

# Install dependencies
npm install

# Create .env file from example
cp .env.example .env

# Open .env and update these REQUIRED fields:
# - MONGODB_URI (default: mongodb://localhost:27017/appointment-booking)
# - JWT_SECRET (use any random string like: mySecretKey123!@#)
# - RAZORPAY_KEY_ID (get from razorpay.com test mode)
# - RAZORPAY_KEY_SECRET (get from razorpay.com test mode)

# Seed database with demo data
npm run seed

# Start backend server
npm run dev
```

✅ Backend should now be running at: http://localhost:5000

### 2️⃣ Frontend Setup

```bash
# Open new terminal and navigate to frontend folder
cd frontend

# Install dependencies
npm install

# Create .env file from example
cp .env.example .env

# Open .env and add your Razorpay key:
# REACT_APP_RAZORPAY_KEY_ID=your_razorpay_key_id

# Start frontend server
npm start
```

✅ Frontend should open automatically at: http://localhost:3000

## 🎯 Test the Application

### Login as User:
- **Email:** user@example.com
- **Password:** user123

### Login as Admin:
- **Email:** admin@example.com
- **Password:** admin123

## 💳 Test Payment (Razorpay Test Mode)

Use these test card details:
- **Card Number:** 4111 1111 1111 1111
- **CVV:** Any 3 digits (e.g., 123)
- **Expiry:** Any future date

## 🔧 Common Issues & Fixes

### Issue: MongoDB connection error
**Fix:** 
```bash
# Start MongoDB
# Windows: mongod
# Mac: brew services start mongodb-community
# Linux: sudo systemctl start mongodb
```

### Issue: Port 5000 or 3000 already in use
**Fix:**
```bash
# Kill the process
npx kill-port 5000
npx kill-port 3000
```

### Issue: Razorpay not loading
**Fix:** 
- Check if Razorpay key is correctly set in both backend and frontend .env
- Ensure you're using TEST mode keys from Razorpay dashboard

### Issue: Email notifications not working
**Fix:** 
- Email notifications are optional
- To enable: Set up Gmail App Password in backend .env
- The app will work fine without email configuration

## 📱 What to Try

1. **As User:**
   - Register a new account
   - Book an appointment
   - Make payment
   - View your appointments
   - Cancel an appointment

2. **As Admin:**
   - View dashboard statistics
   - Create new time slots (single or bulk)
   - Approve/reject appointments
   - Block/unblock slots
   - View analytics
   - Manage users

## 🎉 You're All Set!

The application is now fully functional. Explore all features and test the complete booking workflow.

## 📞 Need Help?

Check the main README.md for:
- Detailed API documentation
- Database schema
- Troubleshooting guide
- Deployment instructions

---

**Happy Coding! 🚀**
