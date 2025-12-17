# 🪟 Windows Installation Guide

## Complete step-by-step guide for Windows users

### Prerequisites Installation

#### 1. Install Node.js
1. Download from: https://nodejs.org/
2. Choose LTS version (recommended)
3. Run installer and follow wizard
4. Verify installation:
   ```powershell
   node --version
   npm --version
   ```

#### 2. Install MongoDB Community Edition
1. Download from: https://www.mongodb.com/try/download/community
2. Choose Windows MSI installer
3. Run installer:
   - Choose "Complete" installation
   - Install MongoDB as a Service
   - Install MongoDB Compass (optional GUI)
4. Verify installation:
   ```powershell
   mongod --version
   ```

#### 3. Install Git (if needed)
1. Download from: https://git-scm.com/download/win
2. Run installer with default settings
3. Verify:
   ```powershell
   git --version
   ```

### Project Setup

#### Step 1: Open PowerShell
- Press `Win + X`
- Select "Windows PowerShell" or "Terminal"
- Navigate to your project folder:
  ```powershell
  cd "C:\Users\HARSH RAJ SHRIVASTAV\OneDrive\Desktop\Online Appointment & slot booking system"
  ```

#### Step 2: Backend Setup

```powershell
# Navigate to backend
cd backend

# Install dependencies
npm install

# This will install all required packages (may take 2-3 minutes)
```

**Create .env file:**
```powershell
# Copy the example file
Copy-Item .env.example .env

# Open in notepad to edit
notepad .env
```

**Edit .env file - Minimum required:**
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/appointment-booking
JWT_SECRET=mySecretKey123!@#$%
JWT_EXPIRE=7d
RAZORPAY_KEY_ID=your_razorpay_key
RAZORPAY_KEY_SECRET=your_razorpay_secret
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASSWORD=your_app_password
EMAIL_FROM=noreply@appointmentbooking.com
FRONTEND_URL=http://localhost:3000
```

**Seed the database:**
```powershell
npm run seed
```

**Start backend server:**
```powershell
npm run dev
```

✅ Backend should be running at: http://localhost:5000

#### Step 3: Frontend Setup (New PowerShell Window)

```powershell
# Open new PowerShell window
# Navigate to project
cd "C:\Users\HARSH RAJ SHRIVASTAV\OneDrive\Desktop\Online Appointment & slot booking system"

# Navigate to frontend
cd frontend

# Install dependencies
npm install

# Copy env file
Copy-Item .env.example .env

# Edit env file
notepad .env
```

**Edit .env file:**
```env
REACT_APP_API_URL=http://localhost:5000/api
REACT_APP_RAZORPAY_KEY_ID=your_razorpay_key
```

**Start frontend server:**
```powershell
npm start
```

✅ Browser should open automatically at: http://localhost:3000

### Common Windows Issues & Solutions

#### Issue 1: MongoDB not starting
**Solution:**
```powershell
# Check if MongoDB service is running
Get-Service MongoDB

# If not running, start it:
Start-Service MongoDB

# Or start manually:
"C:\Program Files\MongoDB\Server\7.0\bin\mongod.exe" --dbpath="C:\data\db"
```

#### Issue 2: Port already in use
**Solution:**
```powershell
# Find what's using the port
netstat -ano | findstr :5000
netstat -ano | findstr :3000

# Kill the process (replace PID with actual number)
taskkill /PID <PID> /F
```

#### Issue 3: Permission denied errors
**Solution:**
- Run PowerShell as Administrator
- Or change directory permissions

#### Issue 4: npm install fails
**Solution:**
```powershell
# Clear npm cache
npm cache clean --force

# Try installing again
npm install
```

#### Issue 5: MongoDB connection error
**Solutions:**
1. Ensure MongoDB service is running
2. Check if port 27017 is free
3. Try connection string: `mongodb://127.0.0.1:27017/appointment-booking`

### Setting up Razorpay (Required for Payments)

1. Go to: https://razorpay.com/
2. Sign up for free account
3. Go to "Settings" → "API Keys"
4. Click "Generate Test Key"
5. Copy:
   - Key ID → Add to both .env files as `RAZORPAY_KEY_ID`
   - Key Secret → Add to backend .env as `RAZORPAY_KEY_SECRET`

### Setting up Email (Optional)

**For Gmail:**
1. Enable 2-Step Verification in Google Account
2. Generate App Password:
   - Go to: https://myaccount.google.com/apppasswords
   - Select "Mail" and "Windows Computer"
   - Copy the generated password
   - Use in backend .env as `EMAIL_PASSWORD`

### Testing the Application

1. **Start MongoDB:** (usually runs as service)
2. **Start Backend:** `npm run dev` in backend folder
3. **Start Frontend:** `npm start` in frontend folder
4. **Open Browser:** http://localhost:3000

**Test Accounts:**
- **Admin:** admin@example.com / admin123
- **User:** user@example.com / user123

**Test Payment Card:**
- Card: 4111 1111 1111 1111
- CVV: 123
- Expiry: Any future date

### Quick Commands Reference

```powershell
# Check if services are running
Get-Service MongoDB
Get-Process node

# Stop all Node processes
taskkill /IM node.exe /F

# Restart MongoDB
Restart-Service MongoDB

# View backend logs
cd backend
npm run dev

# View frontend logs
cd frontend
npm start

# Clear everything and restart
cd backend
Remove-Item node_modules -Recurse -Force
npm install
npm run seed
npm run dev
```

### Firewall Settings (if needed)

If you can't access the app:
1. Open Windows Defender Firewall
2. Click "Allow an app through firewall"
3. Add Node.js
4. Allow both Private and Public networks

### Visual Studio Code Setup (Recommended)

1. Install VS Code: https://code.visualstudio.com/
2. Open project folder in VS Code
3. Install recommended extensions:
   - ESLint
   - Prettier
   - MongoDB for VS Code
   - Thunder Client (for API testing)

4. Use integrated terminal:
   - View → Terminal (or Ctrl + `)
   - Can open multiple terminals for backend/frontend

### Useful VS Code Commands

- Open integrated terminal: `Ctrl + ~`
- Split terminal: Click + icon in terminal
- New terminal: `Ctrl + Shift + ~`

### Environment Setup Checklist

- ✅ Node.js installed
- ✅ MongoDB installed and running
- ✅ Backend dependencies installed
- ✅ Frontend dependencies installed
- ✅ Backend .env configured
- ✅ Frontend .env configured
- ✅ Database seeded
- ✅ Backend server running (port 5000)
- ✅ Frontend server running (port 3000)
- ✅ Can access http://localhost:3000

### Next Steps

1. ✅ Everything installed? → Test login
2. ✅ Login works? → Book an appointment
3. ✅ Booking works? → Test payment
4. ✅ All works? → Explore admin panel

### Troubleshooting Contact

If issues persist:
1. Check all steps completed
2. Check MongoDB is running
3. Check all .env values set
4. Check no port conflicts
5. Review error messages in terminal

### Success! 🎉

You should now have:
- Backend running at: http://localhost:5000
- Frontend running at: http://localhost:3000
- MongoDB running on: localhost:27017
- Demo data loaded
- Ready to test!

---

**Happy Development! 🚀**
