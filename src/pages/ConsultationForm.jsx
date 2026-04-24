import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  ClipboardCheck, 
  Star, 
  MessageSquare, 
  ChevronLeft,
  Save,
  CheckCircle,
  FileText,
  ExternalLink
} from 'lucide-react';
import { doc, getDoc, updateDoc, arrayUnion } from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../components/Toast';
import Button from '../components/Button';

const ConsultationForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { showToast } = useToast();
  const [record, setRecord] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [consultation, setConsultation] = useState({
    symptomsSeverity: 5,
    urgencyLevel: 5,
    diagnosticClarity: 5,
    riskFactor: 5,
    comment: '',
    recommendation: 'follow_up'
  });

  useEffect(() => {
    const fetchRecord = async () => {
      try {
        const docRef = doc(db, 'abstracts', id);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setRecord({ id: docSnap.id, ...docSnap.data() });
        } else {
          showToast('Health record not found', 'error');
          navigate('/dashboard');
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchRecord();
  }, [id, navigate, showToast]);

  const handleScoreChange = (field, value) => {
    setConsultation(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      const consultationData = {
        reviewerId: user?.uid,
        reviewerName: userData?.displayName || user?.displayName || user?.email,
        ...consultation,
        submittedAt: new Date().toISOString()
      };

      const recordRef = doc(db, 'abstracts', id);
      await updateDoc(recordRef, {
        reviews: arrayUnion(consultationData),
        status: 'reviewed'
      });

      showToast('Consultation report submitted successfully!', 'success');
      navigate('/dashboard');
    } catch (err) {
      console.error(err);
      showToast('Error submitting consultation: ' + err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="container section text-center">Loading assignment...</div>;

  return (
    <div className="consultation-form-page container animate-up">
      <div className="header-actions">
        <button className="btn btn-ghost btn-sm" onClick={() => navigate(-1)}>
          <ChevronLeft size={16} /> Dashboard
        </button>
      </div>

      <div className="consultation-layout">
        <div className="consultation-main">
          {/* Record Preview Card */}
          <div className="card record-preview-card mb-6">
            <div className="card-inner-header flex justify-between items-start">
              <div>
                <span className="pill-category mb-2">{record.category || 'Clinical Record'}</span>
                <h2>{record.title}</h2>
              </div>
              <span className="rec-date-large">{new Date(record.submittedAt).toLocaleDateString()}</span>
            </div>
            <div className="record-details-preview">
              <div className="preview-label">Physician Notes / Symptoms</div>
              <div className="preview-content-box">
                {record.content}
              </div>
            </div>
            {record.fileURL && (
              <div className="preview-attachments mt-4">
                <a href={record.fileURL} target="_blank" rel="noreferrer" className="btn btn-outline btn-sm">
                  <FileText size={16} /> Review Technical Report <ExternalLink size={14} />
                </a>
              </div>
            )}
          </div>

          {/* Assessment Form Card */}
          <div className="card assessment-card">
            <div className="card-inner-header">
              <h3>Professional Clinical Assessment</h3>
              <p>Evaluate the case markers and provide your diagnostic feedback.</p>
            </div>
            
            <div className="assessment-metrics-grid">
              {[
                { label: 'Symptom Severity', field: 'symptomsSeverity' },
                { label: 'Clinical Urgency', field: 'urgencyLevel' },
                { label: 'Diagnostic Clarity', field: 'diagnosticClarity' },
                { label: 'Overall Risk %', field: 'riskFactor' }
              ].map((item) => (
                <div key={item.field} className="metric-item">
                  <label>{item.label}</label>
                  <div className="rating-row">
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(num => (
                      <button 
                        type="button"
                        key={num} 
                        onClick={() => handleScoreChange(item.field, num)}
                        className={`rating-tick ${consultation[item.field] >= num ? 'active' : ''}`}
                      ></button>
                    ))}
                    <span className="rating-value">{consultation[item.field]}/10</span>
                  </div>
                </div>
              ))}
            </div>

            <div className="form-group mt-8">
              <label>Consultation Findings & Advice</label>
              <textarea 
                className="form-input" 
                style={{ minHeight: '220px', padding: '1rem' }}
                placeholder="Share your expert analysis, potential diagnosis, or further instructions..."
                value={consultation.comment}
                onChange={(e) => setConsultation({...consultation, comment: e.target.value})}
              ></textarea>
            </div>

            <div className="form-group">
              <label>Recommended Clinical Path</label>
              <select 
                className="form-input" 
                value={consultation.recommendation}
                onChange={(e) => setConsultation({...consultation, recommendation: e.target.value})}
              >
                <option value="routine">Routine Observation</option>
                <option value="medication">Medication Adjustment</option>
                <option value="test">Diagnostic Testing Required</option>
                <option value="urgent">Urgent Outpatient Care</option>
                <option value="emergency">Immediate Emergency Response</option>
              </select>
            </div>

            <div className="submit-row">
              <button 
                className="btn btn-accent btn-lg w-full md:w-auto" 
                onClick={handleSubmit} 
                disabled={submitting}
              >
                {submitting ? 'Submitting...' : 'Sign & Submit Consultation'} <ClipboardCheck size={20} />
              </button>
            </div>
          </div>
        </div>

        <div className="consultation-sidebar">
          <div className="card sticky-sidebar">
            <h3>Submission Matrix</h3>
            <div className="matrix-steps">
              <div className={`m-step ${consultation.comment?.length > 20 ? 'm-done' : ''}`}>
                <div className="m-dot"></div> Details Provided
              </div>
              <div className={`m-step ${Object.values(consultation).filter(v => typeof v === 'number').every(v => v > 0) ? 'm-done' : ''}`}>
                <div className="m-dot"></div> Metrics Evaluated
              </div>
              <div className="m-step m-done">
                <div className="m-dot"></div> Action Plan Defined
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ConsultationForm;
