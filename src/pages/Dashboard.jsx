import React, { useState, useEffect } from 'react';
import { 
  FileText, Clock, CheckCircle, AlertCircle, 
  TrendingUp, Plus, ArrowRight, ClipboardList,
  ShieldCheck, Activity, Bell, Upload, User,
  Stethoscope, ChevronRight, Info
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import Button from '../components/Button';
import { Link, useNavigate } from 'react-router-dom';
import { collection, query, where, getDocs, limit } from 'firebase/firestore';
import { db } from '../firebase';

const Dashboard = () => {
  const { user, userData } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState({ totalRecords: 0, activeReminders: 0, secureVault: 'Encrypted' });
  const [recentItems, setRecentItems] = useState([]);
  const [reminders, setReminders] = useState([]);
  const [loading, setLoading] = useState(true);

  const isPatient = !userData?.role || userData?.role === 'patient' || userData?.role === 'author';
  const isDoctor = userData?.role === 'doctor' || userData?.role === 'reviewer';
  const isAdmin = userData?.role === 'admin';

  useEffect(() => {
    const fetchDashboardData = async () => {
      if (!user) return;
      try {
        let items = [];

        if (isPatient) {
          // Fetch records (abstracts)
          const q = query(collection(db, 'abstracts'), where('authorId', '==', user.uid), limit(10));
          const snap = await getDocs(q);
          items = snap.docs.map(d => ({ id: d.id, ...d.data() }));
          items.sort((a, b) => new Date(b.submittedAt) - new Date(a.submittedAt));
          items = items.slice(0, 5);

          // Fetch reminders
          const remSnap = await getDocs(query(collection(db, 'reminders'), where('userId', '==', user.uid)));
          const allReminders = remSnap.docs.map(d => ({ id: d.id, ...d.data() }));
          allReminders.sort((a, b) => (a.time || '').localeCompare(b.time || ''));
          setReminders(allReminders);
          setStats({ totalRecords: items.length, activeReminders: allReminders.length, secureVault: 'Verified' });

        } else if (isDoctor) {
          const q = query(collection(db, 'abstracts'), where('status', '==', 'stored'), limit(5));
          const snap = await getDocs(q);
          items = snap.docs.map(d => ({ id: d.id, ...d.data() }));
          setStats({ totalRecords: items.length, activeReminders: 0, secureVault: 'Verified' });

        } else if (isAdmin) {
          const snap = await getDocs(collection(db, 'abstracts'));
          items = snap.docs.map(d => ({ id: d.id, ...d.data() }));
          items.sort((a, b) => new Date(b.submittedAt) - new Date(a.submittedAt));
          items = items.slice(0, 5);
          setStats({ totalRecords: items.length, activeReminders: 0, secureVault: 'Verified' });
        }

        setRecentItems(items);
      } catch (err) {
        console.error("Dashboard fetch error:", err);
      } finally {
        setLoading(false);
      }
    };

    if (user && userData) {
      fetchDashboardData();
    }
  }, [user, userData, isPatient, isDoctor, isAdmin]);

  const formatTime = (t) => {
    if (!t) return '';
    const [h, m] = t.split(':');
    const hr = parseInt(h);
    return `${hr % 12 || 12}:${m} ${hr >= 12 ? 'PM' : 'AM'}`;
  };

  // Onboarding checklist for first-time patients
  const checklist = [
    { id: 1, done: !!user, label: 'Create your account', link: null, icon: <User size={16} /> },
    { id: 2, done: stats.totalRecords > 0, label: 'Upload your first record', link: '/upload', icon: <Upload size={16} /> },
    { id: 3, done: stats.activeReminders > 0, label: 'Set your first medicine alarm', link: '/reminders', icon: <Bell size={16} /> },
    { id: 4, done: !!(userData?.affiliation || userData?.bio), label: 'Complete health profile', link: '/profile', icon: <ClipboardList size={16} /> },
  ];
  const completedSteps = checklist.filter(c => c.done).length;
  const showOnboarding = isPatient && completedSteps < 4;

  if (loading) return (
    <div className="loading-screen">
      <div className="spinner"></div>
      <p>Consulting your records...</p>
    </div>
  );

  return (
    <div className="dashboard-page container animate-up">
      {/* Header */}
      <div className="dashboard-header reveal">
        <div className="header-text">
          <span className="role-tag">
            {isDoctor ? 'Authorized Professional' : isAdmin ? 'System Administrator' : 'Patient Access'}
          </span>
          <h1>Welcome, {user?.displayName?.split(' ')[0] || 'Member'}</h1>
          <p>Your health journey is secure and organized.</p>
        </div>
        <div className="header-actions">
          {isPatient && (
            <>
              <Link to="/reminders" className="btn btn-outline btn-md">
                <Bell size={18} /> Alarms
                {stats.activeReminders > 0 && <span className="badge">{stats.activeReminders}</span>}
              </Link>
              <Link to="/upload" className="btn btn-accent btn-md">
                <Plus size={18} /> New Record
              </Link>
            </>
          )}
          {isDoctor && (
            <Link to="/doctor/portal" className="btn btn-primary btn-md">
              <Stethoscope size={18} /> Professional Portal
            </Link>
          )}
        </div>
      </div>

      {/* Onboarding Checklist */}
      {showOnboarding && (
        <div className="onboarding-card reveal">
          <div className="onboarding-header">
            <div>
              <h3><Activity size={18} style={{color:'var(--primary)'}}/> Getting Started</h3>
              <p>Complete these steps to fully secure your health profile.</p>
            </div>
            <div className="progress-wrap">
              <div className="progress-bar">
                <div className="progress-fill" style={{ width: `${(completedSteps / checklist.length) * 100}%` }} />
              </div>
              <span>{completedSteps}/{checklist.length} Complete</span>
            </div>
          </div>
          <div className="onboarding-steps">
            {checklist.map((item) => (
              <div 
                key={item.id}
                className={`ob-step ${item.done ? 'ob-done' : ''}`}
                onClick={() => item.link && !item.done && navigate(item.link)}
              >
                <div className={`step-check ${item.done ? 'chk' : ''}`}>
                  {item.done ? <CheckCircle size={16} /> : item.icon}
                </div>
                <span>{item.label}</span>
                {item.done && <span className="done-tag">Done</span>}
                {!item.done && item.link && <ChevronRight size={14} style={{ marginLeft: 'auto', opacity: 0.5 }} />}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Stats */}
      <div className="stats-grid reveal">
        <div className="stat-card">
          <div className="stat-icon" style={{ backgroundColor: 'var(--primary-lt)', color: 'var(--primary)' }}>
            <FileText size={22} />
          </div>
          <div className="stat-info">
            <span className="stat-value">{isPatient ? stats.totalRecords : recentItems.length}</span>
            <span className="stat-label">{isPatient ? 'Stored Records' : 'Cases to Review'}</span>
          </div>
        </div>
        {isPatient && (
          <div className="stat-card" style={{ cursor: 'pointer' }} onClick={() => navigate('/reminders')}>
            <div className="stat-icon" style={{ backgroundColor: 'var(--teal-lt)', color: 'var(--teal)' }}>
              <Bell size={22} />
            </div>
            <div className="stat-info">
              <span className="stat-value">{stats.activeReminders}</span>
              <span className="stat-label">Daily Alarms</span>
            </div>
          </div>
        )}
        <div className="stat-card">
          <div className="stat-icon" style={{ backgroundColor: 'rgba(16,185,129,0.1)', color: 'var(--success)' }}>
            <ShieldCheck size={22} />
          </div>
          <div className="stat-info">
            <span className="stat-value">{stats.secureVault}</span>
            <span className="stat-label">Security Status</span>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ backgroundColor: 'rgba(6,182,212,0.1)', color: 'var(--accent)' }}>
            <Activity size={22} />
          </div>
          <div className="stat-info">
            <span className="stat-value">Active</span>
            <span className="stat-label">Health Sync</span>
          </div>
        </div>
      </div>

      <div className="dashboard-content">
        {/* Column 1: Main Feed & Timeline (Primary Focus) */}
        <div className="main-feed reveal">
          <div className="feed-header">
            <h3>{isPatient ? 'Your Health Timeline' : 'Case Management'}</h3>
            <Link to={isPatient ? '/records' : '/doctor/portal'} className="view-all">
              {isPatient ? 'Full History' : 'All Cases'} <ArrowRight size={14} />
            </Link>
          </div>

          <div className="feed-body">
            {recentItems.length === 0 ? (
              <div className="empty-feed">
                <ClipboardList size={32} />
                <p>No activity yet.</p>
                {isPatient && (
                  <Button variant="outline" size="sm" onClick={() => navigate('/upload')} style={{marginTop:'1rem'}}>
                    Upload First Record
                  </Button>
                )}
              </div>
            ) : isPatient ? (
              <div className="health-timeline">
                {recentItems.map((item) => (
                  <div key={item.id} className="timeline-item" onClick={() => navigate(`/record/${item.id}`)}>
                    <div className="timeline-date">
                      {item.submittedAt ? new Date(item.submittedAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) : 'Recent'}
                    </div>
                    <div className="timeline-card shadow-sm">
                      <div className="flex-between">
                        <div className="flex gap-3">
                          <div className="item-icon bg-primary-lt"><FileText size={16} /></div>
                          <div>
                            <h4 className="text-sm font-bold">{item.title || 'Report Entry'}</h4>
                            <p className="text-xs text-muted">{item.category || 'General Diagnostic'}</p>
                          </div>
                        </div>
                        <span className={`status-pill ${item.status || 'stored'}`}>
                          {item.status || 'Stored'}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="feed-items">
                {recentItems.map((item) => (
                  <div key={item.id} className="feed-item" onClick={() => navigate(`/record/${item.id}`)}>
                    <div className="item-icon"><User size={18} /></div>
                    <div className="item-details">
                      <h4>{item.title || 'Untitled Report'}</h4>
                      <p>{item.submittedBy || 'Patient'} • {item.submittedAt ? new Date(item.submittedAt).toLocaleDateString() : 'Recent'}</p>
                    </div>
                    <span className={`status-pill ${item.status || 'stored'}`}>
                      {item.status || 'Review Needed'}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Column 2: Health Sidebar (Stats & Widgets) */}
        <div className="side-panel reveal">
          {/* Health Summary Card - Premium Utility */}
          {isPatient && (
            <div className="side-widget health-summary-card shadow-sm">
              <div className="health-header-mini">
                <ShieldCheck size={16} />
                <span className="text-sm font-bold">Health Summary</span>
              </div>
              <div className="health-body-mini">
                <div className="health-data-row">
                  <span className="hdr-label">Blood Group</span>
                  <span className="hdr-value">{userData?.bloodType || 'Not Set'}</span>
                </div>
                <div className="health-data-row">
                  <span className="hdr-label">Height / Weight</span>
                  <span className="hdr-value">{userData?.height || '--'} cm / {userData?.weight || '--'} kg</span>
                </div>
                <div className="health-data-row">
                  <span className="hdr-label">Primary Care</span>
                  <span className="hdr-value">{userData?.primaryDoctor || 'Not Assigned'}</span>
                </div>
                <Link to="/profile" className="btn btn-ghost btn-sm w-full mt-2">
                  Update Vitals
                </Link>
              </div>
            </div>
          )}

          {/* Alarms widget */}
          {isPatient && (
            <div className="side-widget">
              <div className="widget-header">
                <h3><Clock size={16} /> Daily Reminders</h3>
                <Link to="/reminders" className="view-all">Manage</Link>
              </div>
              {reminders.length === 0 ? (
                <div className="empty-feed" style={{padding:'1rem 0'}}>
                  <p style={{fontSize:'.8rem'}}>No active medicine alarms.</p>
                </div>
              ) : (
                <div className="reminder-list">
                  {reminders.slice(0, 3).map(rem => (
                    <div key={rem.id} className="reminder-row">
                      <div className="rem-pill"><Bell size={12} /></div>
                      <div className="rem-info">
                        <span className="rem-name">{rem.medicineName}</span>
                        <span className="rem-time">{formatTime(rem.time)}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Quick Actions */}
          <div className="side-widget">
            <div className="widget-header">
              <h3><Plus size={16} /> Quick Actions</h3>
            </div>
            <div className="quick-action-list">
              {isPatient ? (
                <>
                  <button className="quick-action-btn" onClick={() => navigate('/upload')}>
                    <Upload size={16} /> Secure Upload
                  </button>
                  <button className="quick-action-btn" onClick={() => navigate('/reminders')}>
                    <Clock size={16} /> Set Reminder
                  </button>
                  <button className="quick-action-btn" onClick={() => navigate('/profile')}>
                    <User size={16} /> App Settings
                  </button>
                </>
              ) : (
                <button className="quick-action-btn" onClick={() => navigate('/profile')}>
                  <User size={16} /> Account Portal
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
