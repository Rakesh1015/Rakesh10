import React, { useState } from 'react';
import { 
  User, 
  Mail, 
  Shield, 
  Camera, 
  Save, 
  Lock,
  Globe,
  Briefcase,
  Heart,
  Phone,
  Activity,
  FileText,
  CheckCircle,
  AlertCircle
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import Button from '../components/Button';
import { db } from '../firebase';
import { doc, updateDoc } from 'firebase/firestore';
import { useToast } from '../components/Toast';

const Profile = () => {
  const { user, userData, setUserData } = useAuth();
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  
  // Use a local state for the form to ensure snappy typing
  const [formData, setFormData] = useState({
    displayName: userData?.displayName || user?.displayName || '',
    affiliation: userData?.affiliation || '', 
    bio: userData?.bio || '', 
    expertise: userData?.expertise || [], 
    website: userData?.website || '',
    phone: userData?.phone || '',
    emergencyContact: userData?.emergencyContact || '',
    allergies: userData?.allergies || ''
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  // 🔄 Sync form when userData arrives
  React.useEffect(() => {
    if (userData) {
      setFormData({
        displayName: userData.displayName || user?.displayName || '',
        affiliation: userData.affiliation || '', 
        bio: userData.bio || '', 
        expertise: userData.expertise || [], 
        website: userData.website || '',
        phone: userData.phone || '',
        emergencyContact: userData.emergencyContact || '',
        allergies: userData.allergies || ''
      });
    }
  }, [userData, user]);

  const handleSave = async () => {
    if (!user) return;
    setLoading(true);
    
    try {
      const userRef = doc(db, 'users', user.uid);
      await updateDoc(userRef, formData);
      setUserData(prev => ({ ...prev, ...formData }));
      showToast('✅ Profile clinical data synchronized!', 'success');
    } catch (err) {
      console.error(err);
      showToast('Sync error: ' + err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="profile-page container animate-up">
      <div className="section-header">
        <div className="header-text">
          <span className="role-tag">Medical Identity</span>
          <h1>Health Profile Hub</h1>
          <p>Manage your clinical background, emergency data, and security preferences.</p>
        </div>
      </div>

      <div className="profile-grid">
        {/* LEFT: Identity Card */}
        <div className="profile-identity-card reveal">
          <div className="profile-avatar-big">
            <User size={42} />
            <div className="avatar-badge"><CheckCircle size={14} /></div>
          </div>
          
          <h2 style={{ fontSize: '1.25rem', marginBottom: '0.25rem' }}>
            {formData.displayName || 'Active Member'}
          </h2>
          <span className={`pill-role ${userData?.role || 'patient'}`} style={{ marginBottom: '1rem', display: 'inline-block' }}>
            {userData?.role?.toUpperCase() || 'PATIENT'}
          </span>

          <div className="profile-stat-row">
            <div className="p-stat">
              <span>{userData?.submissions?.length || 0}</span>
              <span>Records</span>
            </div>
            <div className="p-stat">
              <span>{userData?.reminders?.length || 0}</span>
              <span>Alarms</span>
            </div>
          </div>

          <div style={{ textAlign: 'left', marginTop: '1.5rem' }}>
            <div className="meta-item" style={{ marginBottom: '0.75rem' }}>
              <Mail size={14} style={{ opacity: 0.6 }} />
              <span style={{ fontSize: '0.85rem' }}>{user?.email}</span>
            </div>
            <div className="meta-item" style={{ color: 'var(--success)' }}>
              <Shield size={14} />
              <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>Verified Vault Access</span>
            </div>
          </div>

          <Button 
            variant="accent" 
            style={{ width: '100%', marginTop: '2rem' }} 
            onClick={handleSave} 
            isLoading={loading}
          >
            <Save size={18} /> Sync Changes
          </Button>
        </div>

        {/* RIGHT: Clinical Sections */}
        <div className="clinical-sections">
          {/* PERSONAL & EMERGENCY */}
          <div className="clinical-group reveal">
            <div className="group-header">
              <User size={20} />
              <h3>Personal & Emergency Contact</h3>
            </div>
            <div className="form-grid-2">
              <div className="form-group">
                <label>Legal Full Name</label>
                <input 
                  type="text" 
                  name="displayName"
                  className="form-input" 
                  value={formData.displayName}
                  onChange={handleChange}
                  placeholder="John Doe"
                />
              </div>
              <div className="form-group">
                <label>Phone Number (Contact)</label>
                <div className="input-icon-group">
                  <Phone size={14} />
                  <input 
                    type="tel" 
                    name="phone"
                    className="form-input" 
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="+1 (555) 000-0000"
                  />
                </div>
              </div>
              <div className="form-group fw">
                <label>Emergency Contact (Name & Number)</label>
                <input 
                  type="text" 
                  name="emergencyContact"
                  className="form-input" 
                  value={formData.emergencyContact}
                  onChange={handleChange}
                  placeholder="Jane Doe (Wife) - +1 (555) 111-2222"
                />
              </div>
            </div>
          </div>

          {/* CLINICAL DATA */}
          <div className="clinical-group reveal">
            <div className="group-header">
              <Activity size={20} />
              <h3>Clinical Context</h3>
            </div>
            <div className="form-grid-2">
              <div className="form-group">
                <label>Allergy Profile</label>
                <div className="input-icon-group">
                  <AlertCircle size={14} style={{ color: 'var(--warn)' }} />
                  <input 
                    type="text" 
                    name="allergies"
                    className="form-input" 
                    value={formData.allergies}
                    onChange={handleChange}
                    placeholder="e.g. Penicillin, Peanuts"
                  />
                </div>
              </div>
              <div className="form-group">
                <label>Primary Healthcare Institution</label>
                <div className="input-icon-group">
                  <Briefcase size={14} />
                  <input 
                    type="text" 
                    name="affiliation"
                    className="form-input" 
                    value={formData.affiliation}
                    onChange={handleChange}
                    placeholder="e.g. Health City Hospital"
                  />
                </div>
              </div>
              <div className="form-group fw">
                <label>Medical History & Notes</label>
                <textarea 
                  className="form-input" 
                  name="bio"
                  style={{ minHeight: '120px' }}
                  value={formData.bio}
                  onChange={handleChange}
                  placeholder="Briefly describe chronic conditions, surgeries, or general health status..."
                ></textarea>
              </div>
            </div>
          </div>

          {/* INSURANCE / PROVIDER */}
          <div className="clinical-group reveal">
            <div className="group-header">
              <FileText size={20} />
              <h3>Coverage & Security</h3>
            </div>
            <div className="form-grid-2">
              <div className="form-group">
                <label>Insurance / Health Plan</label>
                <div className="input-icon-group">
                  <Globe size={14} />
                  <input 
                    type="text" 
                    name="website"
                    className="form-input" 
                    value={formData.website}
                    onChange={handleChange}
                    placeholder="e.g. Aetna #W12345678"
                  />
                </div>
              </div>
              <div className="form-group">
                <label>Account Credentials</label>
                <button className="btn btn-ghost btn-md" style={{ width: '100%', justifyContent: 'flex-start' }}>
                  <Lock size={16} /> Reset Vault Password
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
