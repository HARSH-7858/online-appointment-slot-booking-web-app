import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';
import { Menu, X } from 'lucide-react';

const Navbar = () => {
  const { isAuthenticated, isAdmin, user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const navItemVariants = {
    hidden: { opacity: 0, y: -20 },
    visible: (i) => ({
      opacity: 1,
      y: 0,
      transition: { delay: i * 0.1, type: 'spring', stiffness: 100 }
    })
  };

  const hoverVariants = {
    hover: {
      scale: 1.05,
      color: '#3b82f6',
      transition: { type: 'spring', stiffness: 400, damping: 10 }
    }
  };

  return (
    <motion.nav 
      className="bg-gradient-to-r from-white to-blue-50 shadow-2xl sticky top-0 z-50"
      initial={{ opacity: 0, y: -100 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: 'spring', stiffness: 100, damping: 20 }}
    >
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          <motion.div
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
          >
            <Link to="/" className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              📅 AppointEase
            </Link>
          </motion.div>

          <div className="hidden md:flex items-center space-x-6">
            {!isAuthenticated ? (
              <>
                <motion.div
                  custom={0}
                  variants={navItemVariants}
                  initial="hidden"
                  animate="visible"
                  whileHover={{ scale: 1.05 }}
                >
                  <Link
                    to="/login"
                    className="text-gray-700 hover:text-blue-600 transition font-medium"
                  >
                    Login
                  </Link>
                </motion.div>
                <motion.button
                  custom={1}
                  variants={navItemVariants}
                  initial="hidden"
                  animate="visible"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Link
                    to="/register"
                    className="btn btn-primary shadow-lg hover:shadow-xl"
                  >
                    Get Started
                  </Link>
                </motion.button>
              </>
            ) : (
              <>
                {isAdmin ? (
                  <>
                    <motion.div custom={0} variants={navItemVariants} initial="hidden" animate="visible" whileHover={{ scale: 1.05 }}>
                      <Link to="/admin" className="text-gray-700 hover:text-blue-600 transition font-medium">Dashboard</Link>
                    </motion.div>
                    <motion.div custom={1} variants={navItemVariants} initial="hidden" animate="visible" whileHover={{ scale: 1.05 }}>
                      <Link to="/admin/appointments" className="text-gray-700 hover:text-blue-600 transition font-medium">Appointments</Link>
                    </motion.div>
                    <motion.div custom={2} variants={navItemVariants} initial="hidden" animate="visible" whileHover={{ scale: 1.05 }}>
                      <Link to="/admin/slots" className="text-gray-700 hover:text-blue-600 transition font-medium">Slots</Link>
                    </motion.div>
                    <motion.div custom={3} variants={navItemVariants} initial="hidden" animate="visible" whileHover={{ scale: 1.05 }}>
                      <Link to="/admin/users" className="text-gray-700 hover:text-blue-600 transition font-medium">Users</Link>
                    </motion.div>
                  </>
                ) : (
                  <>
                    <motion.div custom={0} variants={navItemVariants} initial="hidden" animate="visible" whileHover={{ scale: 1.05 }}>
                      <Link to="/dashboard" className="text-gray-700 hover:text-blue-600 transition font-medium">Dashboard</Link>
                    </motion.div>
                    <motion.div custom={1} variants={navItemVariants} initial="hidden" animate="visible" whileHover={{ scale: 1.05 }}>
                      <Link to="/book-appointment" className="text-gray-700 hover:text-blue-600 transition font-medium">Book Appointment</Link>
                    </motion.div>
                    <motion.div custom={2} variants={navItemVariants} initial="hidden" animate="visible" whileHover={{ scale: 1.05 }}>
                      <Link to="/my-appointments" className="text-gray-700 hover:text-blue-600 transition font-medium">My Appointments</Link>
                    </motion.div>
                  </>
                )}
                <motion.div
                  custom={4}
                  variants={navItemVariants}
                  initial="hidden"
                  animate="visible"
                  className="flex items-center space-x-3 ml-6 pl-6 border-l border-gray-200"
                >
                  <span className="text-sm text-gray-600">
                    Hello, <span className="font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">{user?.name}</span>
                  </span>
                  <motion.button
                    onClick={handleLogout}
                    className="btn btn-secondary text-sm"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    Logout
                  </motion.button>
                </motion.div>
              </>
            )}
          </div>

          {/* Mobile menu button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2"
          >
            <motion.div animate={{ rotate: mobileMenuOpen ? 90 : 0 }}>
              {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </motion.div>
          </button>
        </div>

        {/* Mobile menu */}
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={mobileMenuOpen ? { opacity: 1, height: 'auto' } : { opacity: 0, height: 0 }}
          transition={{ duration: 0.3 }}
          className="md:hidden overflow-hidden pb-4"
        >
          {!isAuthenticated ? (
            <>
              <Link to="/login" className="block text-gray-700 hover:text-blue-600 py-2">Login</Link>
              <Link to="/register" className="block btn btn-primary mt-2">Get Started</Link>
            </>
          ) : (
            <>
              {isAdmin ? (
                <>
                  <Link to="/admin" className="block text-gray-700 hover:text-blue-600 py-2">Dashboard</Link>
                  <Link to="/admin/appointments" className="block text-gray-700 hover:text-blue-600 py-2">Appointments</Link>
                  <Link to="/admin/slots" className="block text-gray-700 hover:text-blue-600 py-2">Slots</Link>
                  <Link to="/admin/users" className="block text-gray-700 hover:text-blue-600 py-2">Users</Link>
                </>
              ) : (
                <>
                  <Link to="/dashboard" className="block text-gray-700 hover:text-blue-600 py-2">Dashboard</Link>
                  <Link to="/book-appointment" className="block text-gray-700 hover:text-blue-600 py-2">Book Appointment</Link>
                  <Link to="/my-appointments" className="block text-gray-700 hover:text-blue-600 py-2">My Appointments</Link>
                </>
              )}
              <button onClick={handleLogout} className="block btn btn-secondary w-full mt-2">Logout</button>
            </>
          )}
        </motion.div>
      </div>
    </motion.nav>
  );
};

export default Navbar;
