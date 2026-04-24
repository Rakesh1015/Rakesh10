import React, { useState } from 'react';
import { NavLink, Link, useNavigate, useLocation } from 'react-router-dom';
import { Menu, X, Activity, User, LogOut, Bell, PlusCircle, CheckCircle, Clock, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import Button from './Button';
import { useAuth } from '../hooks/useAuth';
import useReminderAlarm from '../hooks/useReminderAlarm';

const Layout = ({ children }) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const { user, userData, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // 🔔 Activate the medicine reminder alarm (polls every 30s)
  useReminderAlarm();

  // ✨ Global Scroll Reveal Logic
  React.useEffect(() => {
    let observer;
    const timeout = setTimeout(() => {
      observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
          }
        });
      }, { threshold: 0.1 });

      const revealedElements = document.querySelectorAll('.reveal');
      revealedElements.forEach(el => observer.observe(el));
    }, 250); // Slightly more buffer for full render

    return () => {
      clearTimeout(timeout);
      if (observer) observer.disconnect();
    };
  }, [location.pathname]);

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/login');
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="layout-root">
      <header className="navbar-wrapper">
        <nav className="navbar container">
          <Link to="/" className="nav-logo">
            <Activity className="logo-icon" size={24} />
            <div className="logo-text">
              <span className="logo-main">Medi</span>
              <span className="logo-sub">Vault</span>
            </div>
          </Link>

          {/* Desktop Menu */}
          <ul className="nav-links desktop-only">
            <li><NavLink to="/" end>Home</NavLink></li>
            {user && (
              <>
                <li><NavLink to="/dashboard">Dashboard</NavLink></li>
                {(userData?.role === 'patient' || userData?.role === 'author') && (
                  <>
                    <li><NavLink to="/records">Records</NavLink></li>
                    <li><NavLink to="/reminders">Reminders</NavLink></li>
                    <li><NavLink to="/upload" className="nav-accent-link"><PlusCircle size={14} /> Upload</NavLink></li>
                  </>
                )}
                {(userData?.role === 'doctor' || userData?.role === 'reviewer') && (
                  <li><NavLink to="/doctor/portal">Doctor Portal</NavLink></li>
                )}
              </>
            )}
            <li><NavLink to="/how-it-works">How It Works</NavLink></li>
          </ul>

          <div className="nav-actions desktop-only">
            {user ? (
              <div className="nav-user-utils">
                <div className="notification-wrapper">
                  <button 
                    className={`nav-icon-btn ${isNotifOpen ? 'active' : ''}`}
                    onClick={() => setIsNotifOpen(!isNotifOpen)}
                  >
                    <Bell size={18} />
                    <span className="badge-pulse"></span>
                  </button>
                  
                  <AnimatePresence>
                    {isNotifOpen && (
                      <motion.div 
                        initial={{ opacity: 0, y: 10, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 10, scale: 0.95 }}
                        className="notification-dropdown shadow-lg"
                      >
                        <div className="notif-header">
                          <h4>Notifications</h4>
                          <button className="text-xs text-primary" onClick={() => setIsNotifOpen(false)}>Close</button>
                        </div>
                        <div className="notif-body">
                          <div className="notif-item unread">
                            <div className="notif-icon bg-primary-lt"><Clock size={14}/></div>
                            <div className="notif-content">
                              <p><strong>Reminder:</strong> Metformin at 9:00 PM</p>
                              <span>2 minutes ago</span>
                            </div>
                          </div>
                          <div className="notif-item">
                            <div className="notif-icon bg-teal-lt"><CheckCircle size={14}/></div>
                            <div className="notif-content">
                              <p><strong>Review ready:</strong> Blood Report Apr 2025</p>
                              <span>1 hour ago</span>
                            </div>
                          </div>
                          <div className="notif-item">
                            <div className="notif-icon bg-accent-lt"><PlusCircle size={14}/></div>
                            <div className="notif-content">
                              <p>Successfully vaulted: MRI Scan</p>
                              <span>Yesterday</span>
                            </div>
                          </div>
                        </div>
                        <Link to="/reminders" className="notif-footer" onClick={() => setIsNotifOpen(false)}>
                          Review all alerts <ChevronRight size={14}/>
                        </Link>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                <Link to="/profile" className="user-profile-mini">
                  <User size={16} />
                  <span className="user-role-tag">{userData?.role || 'Patient'}</span>
                </Link>
                <button className="nav-icon-btn" onClick={handleLogout} title="Logout">
                  <LogOut size={18} />
                </button>
              </div>
            ) : (
              <div className="flex" style={{ gap: '0.75rem' }}>
                <Link to="/login" className="btn btn-ghost btn-sm">Login</Link>
                <Link to="/signup" className="btn btn-primary btn-sm">Get Started</Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Toggle */}
          <button className="mobile-toggle mobile-only" onClick={() => setIsMenuOpen(!isMenuOpen)}>
            {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </nav>

        {/* Mobile menu dropdown */}
        <AnimatePresence>
          {isMenuOpen && (
            <motion.div 
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="mobile-menu mobile-only"
            >
              <ul className="mobile-nav-links">
                <li><Link to="/" onClick={() => setIsMenuOpen(false)}>Home</Link></li>
                {user ? (
                  <>
                    <li><Link to="/dashboard" onClick={() => setIsMenuOpen(false)}>Dashboard</Link></li>
                    {(userData?.role === 'patient' || userData?.role === 'author') && (
                      <>
                        <li><Link to="/records" onClick={() => setIsMenuOpen(false)}>My Records</Link></li>
                        <li><Link to="/reminders" onClick={() => setIsMenuOpen(false)}>Reminders</Link></li>
                        <li><Link to="/upload" onClick={() => setIsMenuOpen(false)}>Upload New Record</Link></li>
                      </>
                    )}
                    {(userData?.role === 'doctor' || userData?.role === 'reviewer') && (
                      <li><Link to="/doctor/portal" onClick={() => setIsMenuOpen(false)}>Doctor Portal</Link></li>
                    )}
                    <li><Link to="/profile" onClick={() => setIsMenuOpen(false)}>Profile Settings</Link></li>
                    <li><button className="mobile-logout" onClick={() => { handleLogout(); setIsMenuOpen(false); }}>Logout</button></li>
                  </>
                ) : (
                  <>
                    <li><Link to="/login" onClick={() => setIsMenuOpen(false)}>Login</Link></li>
                    <li><Link to="/signup" onClick={() => setIsMenuOpen(false)}>Sign Up</Link></li>
                  </>
                )}
              </ul>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <AnimatePresence mode="wait">
        <motion.main 
          key={location.pathname}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.2 }}
          className="main-content"
        >
          {children}
        </motion.main>
      </AnimatePresence>

      <footer className="footer">
        <div className="container footer-grid">
          <div className="footer-brand">
            <div className="nav-logo">
              <Activity className="logo-icon" size={24} style={{ color: 'var(--accent)' }} />
              <div className="logo-text">
                <span className="logo-main" style={{ color: '#fff' }}>Medi</span>
                <span className="logo-sub" style={{ color: 'var(--accent)' }}>Vault</span>
              </div>
            </div>
            <p className="footer-tagline">Securely managing your personal health journey with premium encryption and real-time medical reminders.</p>
          </div>
          <div className="footer-links">
            <h4>Application</h4>
            <ul>
              <li><Link to="/how-it-works">How It Works</Link></li>
              <li><Link to="/dashboard">User Dashboard</Link></li>
              <li><Link to="/profile">Health Profile</Link></li>
            </ul>
          </div>
          <div className="footer-links">
            <h4>Health Services</h4>
            <ul>
              <li><Link to="/records">Health Records</Link></li>
              <li><Link to="/reminders">Daily Reminders</Link></li>
              <li><Link to="/#security">Security Vault</Link></li>
            </ul>
          </div>
        </div>
        <div className="footer-bottom container">
          <p>&copy; {new Date().getFullYear()} MediVault. Built for your complete wellness.</p>
        </div>
      </footer>
    </div>
  );
};

export default Layout;
