import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, LogIn, Github, Chrome, ShieldCheck, Activity, Zap } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import Button from '../components/Button';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  const { login, signInWithGoogle } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password);
      navigate('/dashboard');
    } catch (err) {
      setError('Invalid clinical credentials. Please verify your email and password.');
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
          <h1>Welcome Back to <span className="text-accent">MediVault</span></h1>
          <p>Your encrypted health legacy is waiting. Sign in to access your records, clinical alarms, and medical identity.</p>
          
          <div className="auth-feature-list">
            <div className="auth-feature">
              <div className="af-icon"><Activity size={20} /></div>
              <div>
                <h4>Real-time Stats</h4>
                <p>Monitor your clinical metrics instantly.</p>
              </div>
            </div>
            <div className="auth-feature">
              <div className="af-icon"><Zap size={20} /></div>
              <div>
                <h4>Instant Sync</h4>
                <p>Records available across all clinical nodes.</p>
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
             <h2>Sign In</h2>
             <p>Enter your credentials to access the vault</p>
          </div>

          {error && <div className="auth-error">{error}</div>}

          <form onSubmit={handleSubmit} className="auth-form-stack">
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

            <div className="auth-meta-row">
              <label className="checkbox-label">
                <input type="checkbox" /> <span>Remember Node</span>
              </label>
              <Link to="/forgot-password">Recover Password</Link>
            </div>

            <Button type="submit" variant="accent" className="btn-auth-submit" isLoading={loading}>
              <LogIn size={18} /> Access Vault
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
            New to the clinical ecosystem? <Link to="/signup">Initialize Account</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
