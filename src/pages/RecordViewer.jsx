import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { 
  FileText, 
  Download, 
  MessageSquare, 
  User, 
  Calendar, 
  ChevronLeft,
  CheckCircle,
  AlertCircle,
  Clock
} from 'lucide-react';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from '../hooks/useAuth';
import Button from '../components/Button';

const RecordViewer = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [record, setRecord] = useState(null);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    const fetchRecord = async () => {
      try {
        const docRef = doc(db, 'abstracts', id);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setRecord({ id: docSnap.id, ...docSnap.data() });
        } else {
          alert('Record not found');
          navigate('/records');
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchRecord();
  }, [id, navigate]);

  if (loading) return <div className="container section text-center">Loading record...</div>;
  if (!record) return null;

  return (
    <div className="record-viewer-page container animate-up">
      <div className="header-actions">
        <button className="btn btn-ghost btn-sm" onClick={() => navigate(-1)}>
          <ChevronLeft size={16} /> Back to Records
        </button>
      </div>

      <div className="viewer-layout">
        <div className="viewer-main-content">
          {/* Main Record Card */}
          <div className="card record-detail-card">
            <div className="record-detail-header">
              <span className="pill-category">{record.category}</span>
              <h1>{record.title}</h1>
              <div className="detail-meta-row">
                <div className="meta-item">
                  <User size={14} /> 
                  <span>{user?.uid === record.authorId ? 'Your Private Record' : 'Patient Record'}</span>
                </div>
                <div className="meta-item">
                  <Calendar size={14} /> 
                  <span>{new Date(record.submittedAt).toLocaleDateString()}</span>
                </div>
              </div>
            </div>

            <div className="record-detail-body">
              <h3 className="section-subtitle">Observations & Context</h3>
              <div className="clinical-text-box">
                {record.content}
              </div>
              
              <div className="tag-cloud-section">
                <h4 className="flex items-center gap-2"><Activity size={14} /> Health Tags</h4>
                <div className="tag-cloud">
                  {record.keywords.map((k, i) => <span key={i} className="tag-chip">{k}</span>)}
                </div>
              </div>
            </div>
          </div>

          {/* Attachments Card */}
          {record.fileURL && (
            <div className="card attachment-card mt-6">
              <div className="card-inner-header">
                <h3>Digital Documents</h3>
              </div>
              <div className="attachment-row">
                <div className="att-icon-box">
                  <FileText size={24} />
                </div>
                <div className="att-info">
                  <strong>{record.fileName || 'Lab Report / Scanned Document'}</strong>
                  <span>Stored on {new Date(record.submittedAt).toLocaleDateString()}</span>
                </div>
                <a href={record.fileURL} target="_blank" rel="noreferrer" className="btn btn-primary btn-sm">
                  <Download size={16} /> Download
                </a>
              </div>
            </div>
          )}
        </div>

        <div className="viewer-sidebar">
          {/* Status Tracker */}
          <div className="card status-tracker-card">
            <div className="card-inner-header">
              <h3>Security Status</h3>
            </div>
            <div className={`status-vibe-box ${record.status || 'stored'}`}>
              <div className="vibe-icon">
                {record.status === 'reviewed' ? <MessageSquare size={20} /> : <Shield size={20} />}
              </div>
              <div className="vibe-text">
                <strong>{record.status === 'stored' ? 'Securely Vaulted' : record.status.replace('_', ' ')}</strong>
                <p>
                  {record.status === 'stored' && "Encrypted and accessible only by you and authorized physicians."}
                  {record.status === 'reviewed' && "Professional medical consultation notes are available below."}
                </p>
              </div>
            </div>
          </div>

          {/* Consultation Notes */}
          <div className="card consultations-card mt-6">
            <div className="card-inner-header">
              <h3>Physician Consultations</h3>
            </div>
            <div className="consultations-list">
              {!record.reviews || record.reviews.length === 0 ? (
                <div className="empty-consultations">
                  <Clock size={32} />
                  <p>Awaiting clinical review from our medical network.</p>
                </div>
              ) : (
                record.reviews.map((rev, i) => (
                  <div key={i} className="consultation-note-item">
                    <div className="note-header">
                      <strong>Dr. {rev.reviewerName?.split(' ')[0] || 'Medical Expert'}</strong>
                      <span>{new Date(rev.submittedAt || Date.now()).toLocaleDateString()}</span>
                    </div>
                    <p className="note-preview">{rev.comment}</p>
                    <div className="note-footer">
                      <span className={`recommendation-tag ${rev.recommendation || 'routine'}`}>
                        {rev.recommendation || 'Routine'}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Contacts */}
          <div className="card contacts-card mt-6">
            <div className="card-inner-header">
              <h3>Emergency Contacts</h3>
            </div>
            <div className="contacts-mini-list">
              {!record.coAuthors || record.coAuthors.length === 0 ? (
                <p className="text-muted text-sm">No secondary contacts listed.</p>
              ) : (
                record.coAuthors.map((author, i) => (
                  <div key={i} className="contact-mini-item">
                    <strong>{author.name}</strong>
                    <span>{author.affiliation}</span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RecordViewer;
