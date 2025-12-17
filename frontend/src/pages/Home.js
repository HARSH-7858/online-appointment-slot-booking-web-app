import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';
import {
  Calendar,
  Zap,
  Lock,
  Smartphone,
  TrendingUp,
  Users,
  Check,
  ArrowRight,
  Sparkles,
  Shield,
  Clock,
  Rocket,
} from 'lucide-react';

const Home = () => {
  const { isAuthenticated } = useAuth();

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1, delayChildren: 0.2 },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { type: 'spring', stiffness: 100, damping: 10 },
    },
  };

  const featureCards = [
    {
      icon: Calendar,
      title: 'Smart Calendar',
      desc: 'Real-time slot visibility with intelligent availability management',
      color: 'from-blue-500 to-cyan-500',
    },
    {
      icon: Lock,
      title: 'Secure Blocking',
      desc: 'Advanced collision detection prevents double bookings automatically',
      color: 'from-purple-500 to-pink-500',
    },
    {
      icon: Zap,
      title: 'Instant Alerts',
      desc: 'Automated email and SMS notifications for every event',
      color: 'from-orange-500 to-red-500',
    },
    {
      icon: Smartphone,
      title: 'Razorpay Payments',
      desc: 'Secure, PCI-compliant payment processing built-in',
      color: 'from-green-500 to-emerald-500',
    },
    {
      icon: Users,
      title: 'Admin Control',
      desc: 'Comprehensive management dashboard with role-based access',
      color: 'from-indigo-500 to-blue-500',
    },
    {
      icon: TrendingUp,
      title: 'Rich Analytics',
      desc: 'Real-time insights into bookings, revenue, and trends',
      color: 'from-pink-500 to-rose-500',
    },
  ];

  const stats = [
    { number: '10K+', label: 'Appointments', icon: '📅' },
    { number: '99.9%', label: 'Uptime', icon: '⚡' },
    { number: '24/7', label: 'Support', icon: '🎯' },
  ];

  return (
    <div className="min-h-screen" style={{ background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)' }}>
      {/* Hero Section */}
      <section className="hero-section">
        {/* Animated Background Blobs */}
        <div className="hero-background">
          <motion.div
            className="hero-blob hero-blob-1"
            animate={{
              x: [0, 100, 0],
              y: [0, -50, 0],
              scale: [1, 1.2, 1],
            }}
            transition={{ duration: 8, repeat: Infinity }}
          />
          <motion.div
            className="hero-blob hero-blob-2"
            animate={{
              x: [0, -80, 0],
              y: [0, 60, 0],
              scale: [1, 1.15, 1],
            }}
            transition={{ duration: 10, repeat: Infinity }}
          />
        </div>

        {/* Hero Content */}
        <div className="container mx-auto px-4">
          <motion.div
            className="hero-content"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
          >
            {/* Badge */}
            <motion.div variants={itemVariants} className="mb-6">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-effect border border-white/20">
                <Sparkles className="w-4 h-4 text-cyan-400" />
                <span className="text-sm font-medium text-white/80">AI-Powered Booking Platform</span>
              </div>
            </motion.div>

            {/* Main Title */}
            <motion.h1 variants={itemVariants} className="hero-title">
              Smart Appointment
              <span> Booking System</span>
            </motion.h1>

            {/* Subtitle */}
            <motion.p variants={itemVariants} className="hero-subtitle">
              Manage appointments effortlessly with real-time slots, instant notifications, and secure payments.
              Built for modern businesses.
            </motion.p>

            {/* CTA Buttons */}
            <motion.div variants={itemVariants} className="hero-cta">
              {!isAuthenticated ? (
                <>
                  <motion.div
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <Link
                      to="/register"
                      className="btn btn-primary"
                    >
                      <Rocket className="w-5 h-5" />
                      Get Started Free
                    </Link>
                  </motion.div>
                  <motion.div
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <Link
                      to="/login"
                      className="btn btn-outline"
                    >
                      Sign In
                      <ArrowRight className="w-5 h-5" />
                    </Link>
                  </motion.div>
                </>
              ) : (
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Link
                    to="/dashboard"
                    className="btn btn-primary"
                  >
                    <ArrowRight className="w-5 h-5" />
                    Go to Dashboard
                  </Link>
                </motion.div>
              )}
            </motion.div>

            {/* Trust Badge */}
            <motion.div variants={itemVariants} className="mt-16 pt-12 border-t border-white/10">
              <p className="text-white/60 text-sm font-medium mb-4">Trusted by industry leaders</p>
              <div className="flex items-center justify-center gap-8 flex-wrap">
                {['Secure', 'Fast', 'Reliable'].map((badge, idx) => (
                  <motion.div
                    key={idx}
                    className="flex items-center gap-2 text-white/80"
                    whileHover={{ scale: 1.1 }}
                  >
                    <Check className="w-5 h-5 text-green-400" />
                    {badge}
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="relative py-20 px-4">
        <div className="container mx-auto">
          <div className="stats-section">
            {stats.map((stat, idx) => (
              <motion.div
                key={idx}
                className="stat-card"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.15 }}
              >
                <div className="text-4xl mb-4">{stat.icon}</div>
                <motion.div
                  className="stat-number"
                  initial={{ opacity: 0 }}
                  whileInView={{ opacity: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: idx * 0.15 + 0.2, duration: 1.5 }}
                >
                  {stat.number}
                </motion.div>
                <div className="stat-label">{stat.label}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="relative py-32 px-4">
        <div className="container mx-auto">
          <motion.div
            className="text-center mb-20"
            initial={{ opacity: 0, y: -20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
              Powerful Features for
              <span className="text-gradient"> Modern Businesses</span>
            </h2>
            <p className="text-white/70 text-lg max-w-2xl mx-auto">
              Everything you need to manage appointments at scale, with enterprise-grade reliability
            </p>
          </motion.div>

          <div className="features-grid">
            {featureCards.map((feature, idx) => {
              const Icon = feature.icon;
              return (
                <motion.div
                  key={idx}
                  className="feature-card group"
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: idx * 0.1 }}
                  whileHover={{ y: -8 }}
                >
                  <div className="feature-icon">
                    <Icon className="w-8 h-8" />
                  </div>
                  <h3 className="feature-title">{feature.title}</h3>
                  <p className="feature-desc">{feature.desc}</p>
                  <div className="mt-4 h-1 w-0 group-hover:w-full bg-gradient-to-r from-transparent via-primary-light to-transparent transition-all duration-300" />
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="relative py-32 px-4" style={{ background: 'linear-gradient(135deg, rgba(102, 126, 234, 0.05) 0%, rgba(240, 147, 251, 0.05) 100%)' }}>
        <div className="container mx-auto">
          <motion.h2
            className="text-4xl md:text-5xl font-bold text-center text-white mb-20"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
          >
            Simple 4-Step Process
          </motion.h2>

          <div className="max-w-3xl mx-auto">
            {[
              { step: 1, icon: Smartphone, title: 'Sign Up', desc: 'Create account in 30 seconds' },
              { step: 2, icon: Calendar, title: 'Browse', desc: 'Explore available time slots' },
              { step: 3, icon: Shield, title: 'Confirm', desc: 'Secure payment processing' },
              { step: 4, icon: Check, title: 'Booked!', desc: 'Get instant confirmation' },
            ].map((item, idx) => (
              <motion.div
                key={idx}
                className="flex gap-6 mb-8 last:mb-0 items-start"
                initial={{ opacity: 0, x: -50 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.15 }}
              >
                <motion.div
                  className="flex-shrink-0 w-16 h-16 rounded-xl bg-gradient-to-br from-primary-light to-secondary flex items-center justify-center shadow-lg shadow-primary-light/50"
                  whileHover={{ scale: 1.1, rotate: 5 }}
                >
                  <item.icon className="w-8 h-8 text-white" />
                </motion.div>
                <div className="flex-grow pt-2">
                  <div className="flex items-center gap-3 mb-2">
                    <span className="text-2xl font-bold text-primary-light">{String(item.step).padStart(2, '0')}</span>
                    <h3 className="text-xl font-bold text-white">{item.title}</h3>
                  </div>
                  <p className="text-white/60">{item.desc}</p>
                </div>
                {idx < 3 && (
                  <motion.div
                    className="hidden md:block absolute right-0 top-1/2 -translate-y-1/2"
                    animate={{ y: [0, 8, 0] }}
                    transition={{ duration: 1.5, repeat: Infinity }}
                  >
                    <div className="text-primary-light/30">
                      <ArrowRight className="w-6 h-6 rotate-90" />
                    </div>
                  </motion.div>
                )}
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="relative py-32 px-4 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-primary-light/20 to-secondary/20 blur-3xl" />
        <motion.div
          className="absolute -top-40 -right-40 w-80 h-80 bg-primary-light/10 rounded-full blur-3xl"
          animate={{
            scale: [1, 1.2, 1],
            rotate: [0, 180, 360],
          }}
          transition={{ duration: 15, repeat: Infinity }}
        />

        <div className="container mx-auto relative z-10">
          <motion.div
            className="max-w-2xl mx-auto text-center"
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
          >
            <motion.div className="mb-6" initial={{ opacity: 0, y: -20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
              <Zap className="w-16 h-16 mx-auto text-primary-light mb-4" />
            </motion.div>
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
              Ready to Revolutionize Your Bookings?
            </h2>
            <p className="text-white/70 text-lg mb-10">
              Join thousands of businesses managing appointments smarter, faster, and more securely
            </p>
            <motion.div
              className="flex gap-4 justify-center flex-wrap"
              whileHover={{ scale: 1.02 }}
            >
              {!isAuthenticated ? (
                <>
                  <motion.div
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <Link to="/register" className="btn btn-primary btn-large">
                      Start Your Free Trial
                    </Link>
                  </motion.div>
                  <motion.div
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <Link to="/login" className="btn btn-outline btn-large">
                      Sign In
                    </Link>
                  </motion.div>
                </>
              ) : (
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Link to="/dashboard" className="btn btn-primary btn-large">
                    Go to Dashboard
                  </Link>
                </motion.div>
              )}
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/10 py-16 px-4">
        <div className="container mx-auto">
          <div className="grid md:grid-cols-4 gap-8 mb-12">
            <div>
              <div className="text-2xl font-bold text-gradient mb-4">AppointEase</div>
              <p className="text-white/60">Smart appointment and slot booking system powered by modern technology</p>
            </div>
            {[
              {
                title: 'Product',
                links: [{ name: 'Features', href: '#' }, { name: 'Pricing', href: '#' }],
              },
              {
                title: 'Company',
                links: [{ name: 'About', href: '#' }, { name: 'Blog', href: '#' }],
              },
              {
                title: 'Legal',
                links: [{ name: 'Privacy', href: '#' }, { name: 'Terms', href: '#' }],
              },
            ].map((section, idx) => (
              <div key={idx}>
                <h4 className="font-bold text-white mb-4">{section.title}</h4>
                <ul className="space-y-3">
                  {section.links.map((link, i) => (
                    <li key={i}>
                      <a href={link.href} className="text-white/60 hover:text-primary-light transition">
                        {link.name}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="border-t border-white/10 pt-12 flex flex-col md:flex-row justify-between items-center">
            <p className="text-white/50 text-sm">&copy; 2024 AppointEase. All rights reserved.</p>
            <div className="flex gap-6 mt-6 md:mt-0">
              {['Twitter', 'LinkedIn', 'GitHub'].map((social, idx) => (
                <a key={idx} href="#" className="text-white/50 hover:text-primary-light transition">
                  {social}
                </a>
              ))}
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Home;
