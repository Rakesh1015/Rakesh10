import React, { useState, useEffect } from 'react';
import { Pill, Clock, Plus, Trash2, Bell, BellOff, Calendar, Activity, AlarmClock } from 'lucide-react';
import { collection, query, where, getDocs, addDoc, deleteDoc, doc } from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from '../hooks/useAuth';
import Button from '../components/Button';
import { useToast } from '../components/Toast';

const Reminders = () => {
  const [reminders, setReminders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [showAdd, setShowAdd] = useState(false);
  const [notifPerm, setNotifPerm] = useState(typeof Notification !== 'undefined' ? Notification.permission : 'denied');
  const { user } = useAuth();
  const { showToast } = useToast();

  const requestNotifPermission = async () => {
    if (!('Notification' in window)) return;
    const perm = await Notification.requestPermission();
    setNotifPerm(perm);
    if (perm === 'granted') showToast('✅ Notifications enabled! You will get alarms.', 'success');
  };

  const [newReminder, setNewReminder] = useState({
    medicineName: '',
    dosage: '',
    time: '',
    frequency: 'Daily',
    notes: ''
  });

  useEffect(() => {
    const fetchReminders = async () => {
      if (!user) return;
      try {
        // Simple query without orderBy to avoid requiring Firestore composite index
        const q = query(
          collection(db, 'reminders'),
          where('userId', '==', user.uid)
        );
        const querySnapshot = await getDocs(q);
        const docs = querySnapshot.docs.map(d => ({ id: d.id, ...d.data() }));
        // Sort client-side by time
        docs.sort((a, b) => (a.time || '').localeCompare(b.time || ''));
        setReminders(docs);
      } catch (err) {
        console.error('Error fetching reminders:', err);
        showToast('Could not load reminders. Please refresh.', 'error');
      } finally {
        setLoading(false);
      }
    };

    fetchReminders();
  }, [user]);

  const handleAddReminder = async (e) => {
    e.preventDefault();
    if (!newReminder.medicineName || !newReminder.time) {
      showToast('Please fill in medicine name and time', 'error');
      return;
    }

    const tempId = Date.now().toString();
    const reminderData = {
      ...newReminder,
      userId: user.uid,
      createdAt: new Date().toISOString(),
      enabled: true
    };

    // Optimistic Update
    const previousReminders = [...reminders];
    const newEntry = { id: tempId, ...reminderData, isOptimistic: true };
    setReminders(prev => [...prev, newEntry].sort((a, b) => (a.time || '').localeCompare(b.time || '')));
    setShowAdd(false);
    setNewReminder({ medicineName: '', dosage: '', time: '', frequency: 'Daily', notes: '' });
    showToast('Adding reminder...', 'info');

    try {
      const docRef = await addDoc(collection(db, 'reminders'), reminderData);
      setReminders(prev => prev.map(r => r.id === tempId ? { ...r, id: docRef.id, isOptimistic: false } : r));
      showToast('✅ Reminder secured!', 'success');
    } catch (err) {
      console.error('Error adding reminder:', err);
      setReminders(previousReminders);
      showToast('Failed to save reminder.', 'error');
    }
  };

  const handleDelete = async (id) => {
    // Optimistic Update
    const previousReminders = [...reminders];
    setReminders(prev => prev.filter(r => r.id !== id));
    showToast('Deleting...', 'info');

    try {
      await deleteDoc(doc(db, 'reminders', id));
      showToast('Reminder removed', 'success');
    } catch (err) {
      console.error('Error deleting reminder:', err);
      setReminders(previousReminders);
      showToast('Failed to delete reminder', 'error');
    }
  };

  const formatTime = (t) => {
    if (!t) return '';
    const [h, m] = t.split(':');
    const hour = parseInt(h);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour % 12 || 12;
    return `${displayHour}:${m} ${ampm}`;
  };

  if (loading) return (
    <div className="loading-screen">
      <div className="spinner"></div>
      <p>Syncing your pillbox...</p>
    </div>
  );

  return (
    <div className="reminders-page container animate-up">
      {/* Notification Permission Banner */}
      {notifPerm !== 'granted' && (
        <div className="notif-banner reveal">
          <div className="banner-icon"><Bell size={20} /></div>
          <div className="banner-text">
            <strong>Enable Live Reminders</strong>
            <p>We'll notify you exactly when it's time for your medication.</p>
          </div>
          {notifPerm === 'denied' ? (
            <span className="notif-blocked">Enable in settings</span>
          ) : (
            <button className="btn btn-accent btn-sm" onClick={requestNotifPermission}>
              Enable Now
            </button>
          )}
        </div>
      )}

      <div className="section-header reveal">
        <div className="header-text">
          <span className="role-tag">Health Management</span>
          <h1>Medicine Alarms</h1>
          <p>Automated tracking for your daily wellness routine.</p>
        </div>
        <button className={`btn ${showAdd ? 'btn-ghost' : 'btn-accent'} btn-md`} onClick={() => setShowAdd(!showAdd)}>
          {showAdd ? 'Cancel' : <><Plus size={18} /> Add New Alarm</>}
        </button>
      </div>

      {/* Stats Row */}
      <div className="stats-grid reveal">
        <div className="stat-card">
          <div className="stat-icon" style={{ backgroundColor: 'var(--teal-lt)', color: 'var(--teal)' }}>
            <Calendar size={20} />
          </div>
          <div className="stat-info">
            <span className="stat-value">{reminders.length}</span>
            <span className="stat-label">Active Alarms</span>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ backgroundColor: 'rgba(16,185,129,0.1)', color: 'var(--success)' }}>
            <Pill size={20} />
          </div>
          <div className="stat-info">
            <span className="stat-value">{reminders.filter(r => r.enabled).length}</span>
            <span className="stat-label">Medicines</span>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ backgroundColor: 'var(--primary-lt)', color: 'var(--primary)' }}>
            <AlarmClock size={20} />
          </div>
          <div className="stat-info">
            <span className="stat-value">{reminders[0]?.time ? formatTime(reminders[0].time) : '--:--'}</span>
            <span className="stat-label">First Dose</span>
          </div>
        </div>
      </div>

      {showAdd && (
        <div className="add-reminder-card card animate-up">
          <div className="card-header">
            <h3>Configure New Alarm</h3>
            <p>Set a precise schedule for your medication.</p>
          </div>
          <form onSubmit={handleAddReminder} className="reminder-form">
            <div className="form-grid">
              <div className="form-group">
                <label>Medicine Name</label>
                <input 
                  type="text" 
                  className="form-input" 
                  placeholder="e.g. Paracetamol"
                  value={newReminder.medicineName}
                  onChange={e => setNewReminder({...newReminder, medicineName: e.target.value})}
                  required
                />
              </div>
              <div className="form-group">
                <label>Dosage/Details</label>
                <input 
                  type="text" 
                  className="form-input" 
                  placeholder="e.g. 500mg, 1 Capsule"
                  value={newReminder.dosage}
                  onChange={e => setNewReminder({...newReminder, dosage: e.target.value})}
                />
              </div>
              <div className="form-group">
                <label>Daily Time</label>
                <input 
                  type="time" 
                  className="form-input" 
                  value={newReminder.time}
                  onChange={e => setNewReminder({...newReminder, time: e.target.value})}
                  required
                />
              </div>
              <div className="form-group">
                <label>Frequency</label>
                <select 
                  className="form-input"
                  value={newReminder.frequency}
                  onChange={e => setNewReminder({...newReminder, frequency: e.target.value})}
                >
                  <option>Daily</option>
                  <option>Twice a day</option>
                  <option>Thrice a day</option>
                  <option>Weekly</option>
                  <option>As needed</option>
                </select>
              </div>
              <div className="form-group fw">
                <label>Instructions & Notes</label>
                <textarea 
                  className="form-input" 
                  placeholder="e.g. Take with food, avoid alcohol..."
                  value={newReminder.notes}
                  onChange={e => setNewReminder({...newReminder, notes: e.target.value})}
                  rows="2"
                ></textarea>
              </div>
            </div>
            <div className="form-actions">
              <button type="button" className="btn btn-ghost" onClick={() => setShowAdd(false)}>Cancel</button>
              <Button type="submit" variant="accent" isLoading={adding}>
                <Bell size={16} /> Save Active Alarm
              </Button>
            </div>
          </form>
        </div>
      )}

      <div className="reminders-grid reveal">
        {reminders.length === 0 ? (
          <div className="empty-feed">
            <BellOff size={48} />
            <h3>No Active Alarms</h3>
            <p>Your pillbox is currently empty.</p>
            {!showAdd && (
              <button className="btn btn-outline" onClick={() => setShowAdd(true)} style={{marginTop:'1.5rem'}}>
                Set First Reminder
              </button>
            )}
          </div>
        ) : (
          reminders.map((rem) => (
            <div key={rem.id} className={`reminder-card ${rem.isOptimistic ? 'optimistic' : ''}`}>
              <div className="rem-header">
                <div className="rem-pill-icon"><Pill size={20} /></div>
                <button 
                  onClick={() => handleDelete(rem.id)} 
                  className="rem-delete"
                  title="Delete alarm"
                >
                  <Trash2 size={16} />
                </button>
              </div>
              <div className="rem-body">
                <h3>{rem.medicineName}</h3>
                <div className="rem-time-bold">{formatTime(rem.time)}</div>
                <div className="rem-meta-row">
                  <span className="rem-tag">{rem.frequency}</span>
                  {rem.dosage && <span className="rem-tag">{rem.dosage}</span>}
                </div>
                {rem.notes && <p className="rem-notes">{rem.notes}</p>}
              </div>
              <div className="rem-footer">
                <div className="rem-status"><Activity size={12} /> Active Monitoring</div>
                <div className="rem-type"><Clock size={12} /> Recurring</div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Reminders;
