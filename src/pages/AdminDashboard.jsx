import React, { useState, useEffect } from 'react';
import { 
  Users, 
  FileText, 
  ShieldCheck, 
  Settings, 
  TrendingUp, 
  MoreVertical,
  Search,
  CheckCircle,
  XCircle,
  Clock
} from 'lucide-react';
import { collection, getDocs, query, orderBy, doc, updateDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../components/Toast';
import Button from '../components/Button';

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('records');
  const [selectedAbstract, setSelectedAbstract] = useState(null);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [users, setUsers] = useState([]);
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user: currentUser } = useAuth();
  const { showToast } = useToast();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const usersSnap = await getDocs(collection(db, 'users'));
        setUsers(usersSnap.docs.map(doc => ({ id: doc.id, ...doc.data() })));

        const abstractsSnap = await getDocs(query(collection(db, 'abstracts'), orderBy('submittedAt', 'desc')));
        setRecords(abstractsSnap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleUpdateStatus = async (id, newStatus) => {
    try {
      await updateDoc(doc(db, 'abstracts', id), { status: newStatus });
      setRecords(prev => prev.map(a => a.id === id ? { ...a, status: newStatus } : a));
      showToast(`Record ${newStatus} successfully!`, 'success');
    } catch (err) {
      console.error(err);
      showToast('Error updating status.', 'error');
    }
  };

  const handleAssignReviewer = async (abstractId, reviewerId) => {
    try {
      const abstractRef = doc(db, 'abstracts', abstractId);
      const currentAbstract = records.find(a => a.id === abstractId);
      const assigned = currentAbstract.assignedReviewerIds || [];
      
      if (!assigned.includes(reviewerId)) {
        const newAssigned = [...assigned, reviewerId];
        await updateDoc(abstractRef, { 
          assignedReviewerIds: newAssigned,
          status: 'reviewed' 
        });
        setRecords(prev => prev.map(a => a.id === abstractId ? { ...a, assignedReviewerIds: newAssigned, status: 'reviewed' } : a));
        showToast('Medical Professional assigned successfully!', 'success');
      }
      setShowAssignModal(false);
    } catch (err) {
      console.error(err);
      showToast('Error assigning reviewer.', 'error');
    }
  };

  const handleUpdateRole = async (userId, newRole) => {
    try {
      await updateDoc(doc(db, 'users', userId), { role: newRole });
      setUsers(prev => prev.map(u => u.id === userId ? { ...u, role: newRole } : u));
      showToast(`User role updated to ${newRole}`, 'success');
    } catch (err) {
      console.error(err);
      showToast('Error updating role.', 'error');
    }
  };

  const consultants = users.filter(u => u.role === 'doctor' || u.role === 'reviewer');

  if (loading) return <div className="container section text-center">Loading admin portal...</div>;

  return (
    <div className="admin-page container section">
      <div className="section-header">
        <h1>MediVault Administration</h1>
        <p>System-wide management of medical records, professional consultations, and user accounts.</p>
      </div>

      <div className="stats-grid" style={{ marginBottom: 'var(--space-12)' }}>
        <div className="stat-card glass">
          <div className="stat-icon" style={{ backgroundColor: 'rgba(30,39,97,0.1)', color: 'var(--primary)' }}>
            <Users size={24} />
          </div>
          <div className="stat-info">
            <span className="stat-value">{users.length}</span>
            <span className="stat-label">Total Users</span>
          </div>
        </div>
        <div className="stat-card glass">
          <div className="stat-icon" style={{ backgroundColor: 'rgba(14,165,233,0.1)', color: '#0EA5E9' }}>
            <FileText size={24} />
          </div>
          <div className="stat-info">
            <span className="stat-value">{records.length}</span>
            <span className="stat-label">Total Health Records</span>
          </div>
        </div>
        <div className="stat-card glass">
          <div className="stat-icon" style={{ backgroundColor: 'rgba(16,185,129,0.1)', color: 'var(--success)' }}>
            <CheckCircle size={24} />
          </div>
          <div className="stat-info">
            <span className="stat-value">{records.filter(a => a.status === 'reviewed').length}</span>
            <span className="stat-label">Reviewed Records</span>
          </div>
        </div>
      </div>

      <div className="tabs">
        <button 
          className={`tab-btn ${activeTab === 'records' ? 'active' : ''}`}
          onClick={() => setActiveTab('records')}
        >
          Health Records
        </button>
        <button 
          className={`tab-btn ${activeTab === 'users' ? 'active' : ''}`}
          onClick={() => setActiveTab('users')}
        >
          User Management
        </button>
      </div>

      <div className="admin-content glass" style={{ padding: 'var(--space-6)' }}>
        {activeTab === 'records' ? (
          <div className="admin-table-container">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Record Title</th>
                  <th>Patient ID</th>
                  <th>Status</th>
                  <th>Consultations</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {records.map((abs) => (
                  <tr key={abs.id}>
                    <td style={{ maxWidth: '250px' }}><strong>{abs.title}</strong></td>
                    <td>{abs.authorId.substring(0, 8)}...</td>
                    <td>
                      <span className={`status-badge ${abs.status}`}>{abs.status.replace('_', ' ')}</span>
                    </td>
                    <td>{abs.assignedReviewerIds?.length || 0} assigned</td>
                    <td>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <Button size="sm" variant="outline" onClick={() => { setSelectedAbstract(abs); setShowAssignModal(true); }}>Assign Doctor</Button>
                        <Button size="sm" variant="ghost" title="Mark Reviewed" onClick={() => handleUpdateStatus(abs.id, 'reviewed')}><CheckCircle size={14} /></Button>
                        <Button size="sm" variant="ghost" title="Flag Emergency" onClick={() => handleUpdateStatus(abs.id, 'emergency')}><XCircle size={14} /></Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="admin-table-container">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Display Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id}>
                    <td>{u.displayName || 'N/A'}</td>
                    <td>{u.email}</td>
                    <td><span className={`role-badge ${u.role}`} style={{ textTransform: 'capitalize' }}>{u.role}</span></td>
                    <td>
                      <select 
                        className="form-input" 
                        style={{ padding: '4px', fontSize: '12px', width: 'auto' }}
                        value={u.role}
                        onChange={(e) => handleUpdateRole(u.id, e.target.value)}
                      >
                        <option value="patient">Patient</option>
                        <option value="doctor">Doctor</option>
                        <option value="admin">Admin</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Assign Modal */}
      {showAssignModal && (
        <div className="modal-overlay">
          <div className="modal-content glass">
            <h3>Assign Medical Representative</h3>
            <p>Select a specialist for: <strong>{selectedAbstract?.title}</strong></p>
            <div className="reviewer-list" style={{ marginTop: 'var(--space-4)', maxHeight: '300px', overflowY: 'auto' }}>
              {consultants.map(rev => (
                <div key={rev.id} className="feed-item" style={{ justifyContent: 'space-between', padding: '12px' }}>
                  <div>
                    <strong>{rev.displayName}</strong>
                    <p>{rev.email}</p>
                  </div>
                  <Button size="sm" variant="accent" onClick={() => handleAssignReviewer(selectedAbstract.id, rev.id)}>Assign</Button>
                </div>
              ))}
              {consultants.length === 0 && <p>No medical professionals found in the system.</p>}
            </div>
            <div style={{ marginTop: 'var(--space-6)', display: 'flex', justifyContent: 'flex-end' }}>
              <Button variant="ghost" onClick={() => setShowAssignModal(false)}>Cancel</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
