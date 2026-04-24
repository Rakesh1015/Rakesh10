import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, User, UserPlus, Github, Chrome, ShieldCheck, Activity, Zap } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import Button from '../components/Button';

const Signup = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [role, setRole] = useState('patient');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  const { signup, signInWithGoogle } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await signup(email, password, displayName, role);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    try {
      await signInWithGoogle();
      navigate('/dashboard');
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="split-auth-container">
      {/* Brand Panel */}
      <div className="auth-brand-panel">
        <div className="auth-brand-content">
          <div className="brand-badge">
            <ShieldCheck size={16} /> Clinical Security Node
          </div>
          <h1>Join the <span className="text-accent">MediVault</span> Ecosystem</h1>
          <p>Initialize your clinical vault today. Secure your medical heritage with 256-bit encryption and biometric identity sync.</p>
          
          <div className="auth-feature-list">
            <div className="auth-feature">
              <div className="af-icon"><Activity size={20} /></div>
              <div>
                <h4>Universal Records</h4>
                <p>One vault for all your clinical data.</p>
              </div>
            </div>
            <div className="auth-feature">
              <div className="af-icon"><Zap size={20} /></div>
              <div>
                <h4>Smart Alarms</h4>
                <p>Never miss a dose with clinical alerts.</p>
              </div>
            </div>
          </div>
        </div>
        <div className="auth-mesh-gradient"></div>
      </div>

      {/* Form Panel */}
      <div className="auth-form-panel">
        <div className="auth-form-inner">
          <div className="auth-mobile-header">
             <h2>MediVault</h2>
          </div>
          
          <div className="auth-title-box">
             <h2>Create Account</h2>
             <p>Initialize your secure health profile</p>
          </div>

          {error && <div className="auth-error">{error}</div>}

          <form onSubmit={handleSubmit} className="auth-form-stack">
            <div className="form-group-modern">
              <label>Full Name</label>
              <div className="input-modern-wrapper">
                <User size={18} />
                <input 
                  type="text" 
                  placeholder="John Doe" 
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  required 
                />
              </div>
            </div>

            <div className="form-group-modern">
              <label>Email Address</label>
              <div className="input-modern-wrapper">
                <Mail size={18} />
                <input 
                  type="email" 
                  placeholder="name@clinic.com" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required 
                />
              </div>
            </div>

            <div className="form-group-modern">
              <label>Password</label>
              <div className="input-modern-wrapper">
                <Lock size={18} />
                <input 
                  type="password" 
                  placeholder="••••••••" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required 
                />
              </div>
            </div>

            <div className="form-group-modern">
              <label>I am a...</label>
              <select 
                className="input-modern-wrapper select-modern" 
                value={role}
                onChange={(e) => setRole(e.target.value)}
              >
                <option value="patient">Patient / Individual</option>
                <option value="doctor">Medical Professional / Doctor</option>
              </select>
            </div>

            <Button type="submit" variant="accent" className="btn-auth-submit" isLoading={loading}>
              <UserPlus size={18} /> Initialize Vault
            </Button>
          </form>

          <div className="auth-modern-divider">
            <span>Security-First Authentication</span>
          </div>

          <div className="auth-social-stack">
            <button type="button" onClick={handleGoogleSignIn} className="btn-social-modern">
              <Chrome size={20} /> Continue with Google Verified
            </button>
          </div>

          <p className="auth-redirect">
            Already have a vault? <Link to="/login">Sign In</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Signup;
