import React, { useState, useEffect } from 'react';
import { FileText, Clock, ExternalLink, BadgeAlert, CheckCircle2, Clipboard, Receipt } from 'lucide-react';
import { collection, query, where, getDocs, orderBy } from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from '../hooks/useAuth';
import Button from '../components/Button';
import { Link } from 'react-router-dom';

const HealthRecords = () => {
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    const fetchSubmissions = async () => {
      try {
        const q = query(
          collection(db, 'abstracts'),
          where('authorId', '==', user.uid)
        );
        const querySnapshot = await getDocs(q);
        const docs = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        // Sort client-side to avoid index requirement
        docs.sort((a, b) => new Date(b.submittedAt) - new Date(a.submittedAt));
        setSubmissions(docs);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    if (user) fetchSubmissions();
  }, [user]);

  const getStatusColor = (status) => {
    switch (status) {
      case 'accepted': 
      case 'stored': return 'var(--success)';
      case 'under_review': return 'var(--warning)';
      case 'rejected': return 'var(--error)';
      default: return 'var(--accent)';
    }
  };

  if (loading) return (
    <div className="loading-screen">
      <div className="spinner"></div>
      <p>Retrieving your health vault...</p>
    </div>
  );

  return (
    <div className="records-page container animate-up">
      <div className="section-header">
        <div className="header-text">
          <span className="role-tag">Digital Vault</span>
          <h1>My Health Records</h1>
          <p>Secure, encrypted storage for your complete medical history.</p>
        </div>
        <Link to="/upload" className="btn btn-accent btn-md">
          <FileText size={18} /> Upload New
        </Link>
      </div>

      <div className="records-grid">
        {submissions.length === 0 ? (
          <div className="empty-feed">
            <Clipboard size={48} />
            <h3>Your Vault is Empty</h3>
            <p>Start building your digital health history by uploading your first record.</p>
            <Link to="/upload" style={{marginTop:'1.5rem'}}>
              <Button variant="accent">Upload Initial Record</Button>
            </Link>
          </div>
        ) : (
          submissions.map((sub) => (
            <div key={sub.id} className="record-card">
              <div className="rec-header">
                <span className={`status-pill ${sub.status || 'stored'}`}>
                  {sub.status === 'stored' ? 'Securely Stored' : 
                   sub.status === 'under_review' ? 'Under Review' : 
                   sub.status.replace('_', ' ')}
                </span>
                <span className="rec-date">{new Date(sub.submittedAt).toLocaleDateString()}</span>
              </div>
              <div className="rec-body">
                <h3>{sub.title}</h3>
                <div className="rec-category">
                  {sub.category === 'Medical Receipt / Billing' ? <Receipt size={12} /> : <Activity size={12} />} 
                  {sub.category}
                </div>
              </div>
              <div className="rec-footer">
                <div className="rec-meta">
                  <Clock size={12} />
                  <span>Modified {new Date(sub.submittedAt).toLocaleDateString()}</span>
                </div>
                <Link to={`/record/${sub.id}`} className="btn btn-ghost btn-sm">
                  Review <ExternalLink size={12} />
                </Link>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default HealthRecords;

