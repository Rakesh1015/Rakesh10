import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  FileText, 
  Activity, 
  Upload, 
  CheckCircle, 
  ChevronLeft, 
  ChevronRight, 
  Save,
  Trash2,
  Plus,
  Stethoscope,
  Clipboard,
  Search
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../components/Toast';
import Button from '../components/Button';
import { db, storage } from '../firebase';
import { collection, addDoc, doc, updateDoc, arrayUnion } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';

const UploadRecord = () => {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    title: '',
    category: 'General Checkup',
    keywords: '',
    content: '',
    coAuthors: [], // We'll keep this as 'Emergency Contacts' or 'Interested Doctors' if needed, or hide it
    file: null,
    fileName: ''
  });

  const [newCoAuthor, setNewCoAuthor] = useState({ name: '', affiliation: '', email: '' });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const addCoAuthor = () => {
    if (newCoAuthor.name && newCoAuthor.email) {
      setFormData(prev => ({
        ...prev,
        coAuthors: [...prev.coAuthors, newCoAuthor]
      }));
      setNewCoAuthor({ name: '', affiliation: '', email: '' });
    }
  };

  const removeCoAuthor = (index) => {
    setFormData(prev => ({
      ...prev,
      coAuthors: prev.coAuthors.filter((_, i) => i !== index)
    }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFormData(prev => ({ ...prev, file, fileName: file.name }));
    }
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      let fileURL = '';
      if (formData.file) {
        const storageRef = ref(storage, `records/${user.uid}/${Date.now()}_${formData.fileName}`);
        const uploadRes = await uploadBytes(storageRef, formData.file);
        fileURL = await getDownloadURL(uploadRes.ref);
      }

      const recordData = {
        title: formData.title,
        category: formData.category,
        keywords: formData.keywords.split(',').map(k => k.trim()),
        content: formData.content,
        coAuthors: formData.coAuthors,
        fileURL,
        authorId: user.uid,
        status: 'stored', // was 'submitted'
        submittedAt: new Date().toISOString(),
        reviews: []
      };

      const docRef = await addDoc(collection(db, 'abstracts'), recordData); // Use existing collection to avoid complex migrations
      
      // Update user's records
      await updateDoc(doc(db, 'users', user.uid), {
        submissions: arrayUnion(docRef.id)
      });

      showToast('Health record stored successfully!', 'success');
      navigate('/dashboard');
    } catch (err) {
      console.error(err);
      showToast('Error storing record: ' + err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  const nextStep = () => setStep(prev => Math.min(prev + 1, 4));
  const prevStep = () => setStep(prev => Math.max(prev - 1, 1));

  return (
    <div className="upload-page container animate-up">
      <div className="upload-card card">
        {/* Stepper Header */}
        <div className="stepper-header">
          {[1, 2, 3, 4].map((s) => (
            <div key={s} className={`step-item ${step === s ? 'step-active' : ''} ${step > s ? 'step-done' : ''}`}>
              <div className="step-number">{step > s ? <CheckCircle size={14} /> : s}</div>
              <span className="step-label">{['Details', 'Summary', 'Contacts', 'Upload'][s-1]}</span>
            </div>
          ))}
        </div>

        <div className="step-container">
          {step === 1 && (
            <div className="step-view">
              <div className="step-title">
                <h2>Record Fundamentals</h2>
                <p>Basic information about your medical visit.</p>
              </div>
              <div className="form-grid-stack">
                <div className="form-group">
                  <label>Record Title / Reason for Visit</label>
                  <input 
                    type="text" 
                    name="title"
                    className="form-input" 
                    placeholder="e.g. Annual Health Checkup" 
                    value={formData.title}
                    onChange={handleInputChange}
                  />
                </div>
                <div className="form-group">
                  <label>Category of Document</label>
                  <select name="category" className="form-input" value={formData.category} onChange={handleInputChange}>
                    <option>General Checkup</option>
                    <option>Lab Results</option>
                    <option>Prescription</option>
                    <option>Imaging (X-Ray/MRI)</option>
                    <option>Vaccination Record</option>
                    <option>Medical Receipt / Billing</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Search Keywords (comma separated)</label>
                  <input 
                    type="text" 
                    name="keywords"
                    className="form-input" 
                    placeholder="e.g. Heart, Blood Pressure, High Glucose" 
                    value={formData.keywords}
                    onChange={handleInputChange}
                  />
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="step-view">
              <div className="step-title">
                <h2>Health Symptoms & Observations</h2>
                <p>Provide details that help your future self or doctors understand the context.</p>
              </div>
              <div className="form-group">
                <label>Observations / Notes</label>
                <textarea 
                  name="content"
                  className="form-input" 
                  style={{ minHeight: '260px', padding: '1rem' }}
                  placeholder="Describe how you felt, doctor's recommendations, or summary of results..." 
                  value={formData.content}
                  onChange={handleInputChange}
                ></textarea>
                <div className="word-count-tag">
                  {formData.content.trim() ? formData.content.trim().split(/\s+/).length : 0} words recorded
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="step-view">
              <div className="step-title">
                <h2>Medical Contacts</h2>
                <p>Identify doctors or emergency contacts associated with this record.</p>
              </div>
              
              <div className="contact-list">
                {formData.coAuthors.length === 0 ? (
                  <div className="empty-mini-state">No contacts added yet.</div>
                ) : (
                  formData.coAuthors.map((author, idx) => (
                    <div key={idx} className="contact-item">
                      <div className="contact-info">
                        <strong>{author.name}</strong>
                        <span>{author.affiliation} • {author.email}</span>
                      </div>
                      <button onClick={() => removeCoAuthor(idx)} className="btn-icon-delete"><Trash2 size={16} /></button>
                    </div>
                  ))
                )}
              </div>
              
              <div className="add-contact-box">
                <h4>Quick Add Contact</h4>
                <div className="mini-form-grid">
                  <input 
                    type="text" 
                    placeholder="Full Name" 
                    className="form-input"
                    value={newCoAuthor.name}
                    onChange={(e) => setNewCoAuthor({...newCoAuthor, name: e.target.value})}
                  />
                  <input 
                    type="email" 
                    placeholder="Doctor/Contact Email" 
                    className="form-input"
                    value={newCoAuthor.email}
                    onChange={(e) => setNewCoAuthor({...newCoAuthor, email: e.target.value})}
                  />
                  <input 
                    type="text" 
                    placeholder="Hospital / Institution" 
                    className="form-input"
                    value={newCoAuthor.affiliation}
                    onChange={(e) => setNewCoAuthor({...newCoAuthor, affiliation: e.target.value})}
                  />
                </div>
                <button type="button" className="btn btn-secondary btn-sm" onClick={addCoAuthor} style={{marginTop:'1rem'}}>
                  <Plus size={14} /> Add to Record
                </button>
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="step-view">
              <div className="step-title">
                <h2>Secure Document Vault</h2>
                <p>Upload the physical document or image for encrypted storage.</p>
              </div>
              
              <div className="upload-summary">
                <div className="sum-item"><span>Reason:</span> <strong>{formData.title || 'General Update'}</strong></div>
                <div className="sum-item"><span>Type:</span> <strong>{formData.category}</strong></div>
              </div>

              <div className="dropzone-area">
                <label className="dropzone-card">
                  <input type="file" onChange={handleFileChange} hidden accept=".pdf,.doc,.docx,image/*" />
                  <div className="dropzone-inner">
                    <Upload size={32} className="upload-icon-pulse" />
                    <div className="dropzone-text">
                      <p>{formData.fileName || 'Drop medical report here or Click to browse'}</p>
                      <span>Supports PDF, DOC, and high-res Images</span>
                    </div>
                  </div>
                </label>
              </div>
            </div>
          )}
        </div>

        <div className="stepper-footer">
          {step > 1 && (
            <button className="btn btn-ghost" onClick={prevStep}>
              <ChevronLeft size={18} /> Previous
            </button>
          )}
          <div className="step-actions-right">
            {step < 4 ? (
              <button className="btn btn-primary btn-md" onClick={nextStep}>
                Next Step <ChevronRight size={18} />
              </button>
            ) : (
              <Button variant="accent" onClick={handleSubmit} isLoading={loading}>
                <Save size={18} /> Encrypt & Store Record
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default UploadRecord;

