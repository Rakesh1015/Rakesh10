import React, { useState, useEffect } from 'react';
import { 
  ClipboardCheck, 
  FileSearch, 
  AlertCircle, 
  CheckCircle2, 
  Clock,
  ArrowRight
} from 'lucide-react';
import { collection, query, where, getDocs, limit } from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../components/Toast';
import Button from '../components/Button';
import { Link } from 'react-router-dom';

const DoctorPortal = () => {
  const [assignments, setAssignments] = useState([]);
  const [stats, setStats] = useState({ pending: 0, completed: 0 });
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const { showToast } = useToast();

  useEffect(() => {
    const fetchAssignments = async () => {
      try {
        const q = query(
          collection(db, 'abstracts'),
          where('assignedReviewerIds', 'array-contains', user.uid),
          limit(10)
        );
        
        const querySnapshot = await getDocs(q);
        const docs = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        setAssignments(docs);
        
        // Count completed reviews (where user's review exists in the reviews array)
        const completedCount = docs.filter(doc => 
          doc.reviews?.some(r => r.reviewerId === user.uid)
        ).length;

        setStats({ 
          pending: docs.length - completedCount, 
          completed: completedCount 
        });
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    if (user) fetchAssignments();
  }, [user]);

  if (loading) return <div className="container section text-center">Loading portal...</div>;

  return (
    <div className="portal-page container animate-up">
      <div className="section-header reveal">
        <div className="header-text">
          <span className="role-tag">Medical Professional</span>
          <h1>Healthcare Provider Portal</h1>
          <p>Analyze patient records, provide consultations, and share diagnosis insights.</p>
        </div>
      </div>

      <div className="portal-stats-row reveal">
        <div className="card portal-stat-card">
          <div className="p-stat-icon pending">
            <Clock size={20} />
          </div>
          <div className="p-stat-content">
            <span className="p-stat-num">{stats.pending}</span>
            <span className="p-stat-desc">Awaiting Assessment</span>
          </div>
        </div>
        <div className="card portal-stat-card">
          <div className="p-stat-icon completed">
            <ClipboardCheck size={20} />
          </div>
          <div className="p-stat-content">
            <span className="p-stat-num">{stats.completed}</span>
            <span className="p-stat-desc">Consultations Completed</span>
          </div>
        </div>
      </div>

      <div className="portal-layout reveal">
        <div className="portal-main">
          <div className="card flex-1">
            <div className="card-inner-header border-b">
              <h3>Assigned Patient Records</h3>
            </div>
            <div className="portal-feed">
              {assignments.length === 0 ? (
                <div className="empty-feed">
                  <FileSearch size={40} />
                  <p>Your queue is currently clear.</p>
                </div>
              ) : (
                assignments.map((item) => (
                  <div key={item.id} className="portal-record-item">
                    <div className="p-rec-icon">
                      <FileSearch size={18} />
                    </div>
                    <div className="p-rec-info">
                      <h4>{item.title}</h4>
                      <span>{item.category} • Patient ID: {item.authorId.substring(0, 8)}</span>
                    </div>
                    <Link to={`/consultation/${item.id}`} className="btn btn-primary btn-sm">
                      Evaluate <ArrowRight size={14} />
                    </Link>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        <div className="portal-sidebar-info">
          <div className="card p-4 bg-soft">
            <h4 className="flex items-center gap-2 mb-4 text-primary">
              <Shield size={18} /> Standard of Care
            </h4>
            <ul className="healthcare-guidelines">
              <li>Maintain strict HIPAA document standards.</li>
              <li>Provide evidence-based clinical insights.</li>
              <li>Flag critical anomalies immediately.</li>
              <li>Target 24hr response for consultations.</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DoctorPortal;
