import React, { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Shield, Bell, Upload, FileText, CheckCircle, Lock, Clock, Activity, ArrowRight, Stethoscope, Pill, ClipboardList, User } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import Button from '../components/Button';
import { Heart } from 'lucide-react';

const STEPS = [
  { 
    icon: <User size={28}/>, 
    step:'01', 
    title:'Initialize Profile', 
    desc:'Secure your identity with HIPAA-compliant encryption. Set up your medical background in seconds.',
    color:'#0A6EBD',
    metric: '99.9% Encrypted'
  },
  { 
    icon: <Upload size={28}/>, 
    step:'02', 
    title:'Vault Records', 
    desc:'Upload diagnostics, prescriptions, and lab reports. Our AI-ready vault keeps them organized and searchable.',
    color:'#0891B2',
    metric: 'All Formats Supported'
  },
  { 
    icon: <Bell size={28}/>, 
    step:'03', 
    title:'Activate Alarms', 
    desc:'Never miss a dose. MediVault rings a clinical chime and notifies you exactly when medicine is due.',
    color:'#10B981',
    metric: 'Real-time Sync'
  },
];

const FEATURES = [
  { icon: <Lock size={22}/>, title:'Clinical-Grade Security', desc:'End-to-end encryption ensures your medical data is seen only by you and your authorized doctors.' },
  { icon: <Bell size={22}/>, title:'Intelligent Alerts', desc:'Synchronized browser notifications and audio alarms for every medication in your schedule.' },
  { icon: <FileText size={22}/>, title:'Universal Record Hub', desc:'From MRI scans to handwritten prescriptions, store every piece of your health journey in one place.' },
  { icon: <Stethoscope size={22}/>, title:'Seamless Consultation', desc:'Directly share records with medical professionals for faster, more accurate clinical assessments.' },
  { icon: <Pill size={22}/>, title:'Smart Dosage Tracker', desc:'Manage complex medication schedules with clear frequency, dosage, and time-of-day tracking.' },
  { icon: <ClipboardList size={22}/>, title:'Health Audit Log', desc:'A unified timeline tracking every upload, review, and medication event for a complete overview.' },
];

const Home = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const io = new IntersectionObserver(
      entries => entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible'); }),
      { threshold: 0.1 }
    );
    document.querySelectorAll('.reveal').forEach(el => io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <div className="home-page">
      {/* HERO */}
      <section className="hero-section">
        <div className="container">
          <div className="hero-layout">
            {/* Left */}
            <div>
              <div className="hero-badge"><Activity size={13}/> Enterprise Health Intelligence</div>
              <h1 className="hero-title">
                The Secure Vault for<br/>
                <span className="hero-gradient">Your Medical Life</span>
              </h1>
              <p className="hero-subtitle">
                MediVault is a premium platform for managing health records and medication schedules. 
                Experience real-time clinical alerts and professional-grade security.
              </p>
              <div className="hero-actions">
                {user ? (
                  <Button variant="accent" size="lg" onClick={() => navigate('/dashboard')}>
                    Access Dashboard <ArrowRight size={18}/>
                  </Button>
                ) : (<>
                  <Button variant="accent" size="lg" onClick={() => navigate('/signup')}>
                    Start Your Health Vault <ArrowRight size={18}/>
                  </Button>
                  <Button variant="outline" size="lg" onClick={() => navigate('/login')}>
                    Sign In
                  </Button>
                </>)}
              </div>
              <div className="hero-trust">
                <span><CheckCircle size={13}/> Secured by AES-256</span>
                <span><CheckCircle size={13}/> Live Medicine Alarms</span>
                <span><CheckCircle size={13}/> Doctor-Ready Exports</span>
              </div>
            </div>

            {/* Right — Dashboard Preview */}
            <div className="hero-preview reveal">
              <div className="preview-header">
                <div className="preview-dots"><span/><span/><span/></div>
                <span className="preview-title-bar">MediVault Clinical View</span>
              </div>
              <div className="preview-body">
                <div className="preview-stats">
                  <div className="preview-stat bg-primary-lt"><FileText size={14}/> 5 Records</div>
                  <div className="preview-stat warn"><Clock size={14}/> 2 Active Alarms</div>
                </div>
                <div className="preview-items-list">
                  {['MRI Scan — Lumbar Spine','CBC Report — Apr 2025','Prescription — Dr. Gupta'].map((item, i) => (
                    <div key={i} className="preview-row" style={{opacity: 1 - i*0.2}}>
                      <FileText size={13} style={{color:'var(--primary)'}}/>
                      <span>{item}</span>
                      <div className={`p-dot ${i===0?'green':i===1?'blue':'yellow'}`}/>
                    </div>
                  ))}
                </div>
                <div className="preview-alert shadow-sm">
                  <Bell size={15}/>
                  <span><strong>Clinical Reminder:</strong> Lisinopril 10mg — 10:00 AM</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURES */}

      {/* FEATURES */}
      <section className="features-section" id="security">
        <div className="container">
          <div className="section-eyebrow reveal">Features</div>
          <h2 className="section-title reveal">Everything You Need</h2>
          <div className="features-grid">
            {FEATURES.map((f,i) => (
              <div key={i} className="feat-card reveal">
                <div className="feat-icon">{f.icon}</div>
                <h3>{f.title}</h3>
                <p>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ROLES */}
      <section className="roles-section">
        <div className="container text-center">
          <h2 className="section-title reveal">Who is MediVault for?</h2>
          <div className="roles-grid">
            <div className="role-card reveal">
              <div className="role-icon-wrap" style={{background:'var(--primary-lt)',color:'var(--primary)'}}><User size={32}/></div>
              <h3>Patients</h3>
              <ul>
                <li><CheckCircle size={14}/> Store & access health records</li>
                <li><CheckCircle size={14}/> Set daily medicine alarms</li>
                <li><CheckCircle size={14}/> Track health history</li>
                <li><CheckCircle size={14}/> Share records with doctors</li>
              </ul>
              <Link to="/signup"><Button variant="primary" style={{width:'100%'}}>Sign Up as Patient</Button></Link>
            </div>
            <div className="role-card reveal">
              <div className="role-icon-wrap" style={{background:'var(--teal-lt)',color:'var(--teal)'}}><Stethoscope size={32}/></div>
              <h3>Medical Professionals</h3>
              <ul>
                <li><CheckCircle size={14}/> Access assigned patient records</li>
                <li><CheckCircle size={14}/> Add consultation notes</li>
                <li><CheckCircle size={14}/> Provide recommendations</li>
                <li><CheckCircle size={14}/> Manage patient cases</li>
              </ul>
              <Link to="/signup"><Button variant="outline" style={{width:'100%'}}>Register as Doctor</Button></Link>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="cta-section">
        <div className="cta-box">
          <Activity size={40} style={{color:'rgba(255,255,255,.8)',marginBottom:'1rem'}}/>
          <h2>Take Control of Your Health Today</h2>
          <p>Join MediVault — your all-in-one secure health companion.</p>
          <Button variant="accent" size="lg" onClick={() => navigate(user?'/dashboard':'/signup')}
            style={{background:'#fff',color:'var(--primary)'}}>
            {user ? 'Open Dashboard' : 'Get Started — Free'} <ArrowRight size={18}/>
          </Button>
        </div>
      </section>
    </div>
  );
};

export default Home;
