import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Shield, 
  Lock, 
  Key, 
  FileText, 
  Upload, 
  Bell, 
  Clock, 
  Activity, 
  Stethoscope, 
  CheckCircle,
  ArrowRight,
  ShieldCheck,
  Smartphone,
  Server
} from 'lucide-react';
import Button from '../components/Button';

const HowItWorks = () => {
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
    <div className="how-it-works-page">
      {/* Educational Header */}
      <section className="how-hero bg-soft">
        <div className="container text-center">
          <span className="role-tag reveal">Platform Architecture</span>
          <h1 className="reveal">The MediVault Ecosystem</h1>
          <p className="reveal max-w-2xl mx-auto">
            A comprehensive guide to how we secure your medical history, automate your recovery, 
            and synchronize your clinical data with healthcare providers.
          </p>
        </div>
      </section>

      {/* Deep Dive Steps */}
      <section className="how-steps-deep">
        <div className="container">
          <div className="how-grid-deep">
            {/* Step 1 */}
            <div className="how-row reveal">
              <div className="how-content">
                <div className="step-count">Phase 01</div>
                <h2>Biometric & Encrypted Identity</h2>
                <p>
                  Every patient account is initialized with unique cryptographic keys. This ensures that even our 
                  system administrators cannot view your raw medical files. Your identity is linked to your 
                  biometric signature for secure mobile access.
                </p>
                <ul className="check-list">
                  <li><CheckCircle size={16}/> HIPAA-Compliant Data Silos</li>
                  <li><CheckCircle size={16}/> AES-256 Bit Encryption</li>
                  <li><CheckCircle size={16}/> Multi-Factor Authentication</li>
                </ul>
              </div>
              <div className="how-visual">
                <div className="visual-card glass">
                  <Lock size={48} className="text-primary mb-4" />
                  <div className="shimmer-line w-3/4 mb-2"></div>
                  <div className="shimmer-line w-1/2"></div>
                </div>
              </div>
            </div>

            {/* Step 2 */}
            <div className="how-row reverse reveal">
              <div className="how-content">
                <div className="step-count">Phase 02</div>
                <h2>The Smart Asset Vault</h2>
                <p>
                  When you upload a record—be it an MRI scan or a prescription—it is processed into our Smart Asset Vault. 
                  Our system extracts key metadata like date, provider name, and category while keeping the 
                  original file in cold-storage for maximum security.
                </p>
                <ul className="check-list">
                  <li><CheckCircle size={16}/> Instant OCR Indexing</li>
                  <li><CheckCircle size={16}/> Universal Format Support</li>
                  <li><CheckCircle size={16}/> Automated Categorization</li>
                </ul>
              </div>
              <div className="how-visual">
                <div className="visual-card glass">
                  <Server size={48} className="text-accent mb-4" />
                  <div className="shimmer-line w-1/2 mb-2"></div>
                  <div className="shimmer-line w-2/3"></div>
                </div>
              </div>
            </div>

            {/* Step 3 */}
            <div className="how-row reveal">
              <div className="how-content">
                <div className="step-count">Phase 03</div>
                <h2>Real-Time Clinical Alarms</h2>
                <p>
                  MediVault isn't just a static storage locker. It's an active health companion. By syncing 
                  prescriptions to our alarm engine, we provide precise, high-priority notifications across 
                  all your devices.
                </p>
                <ul className="check-list">
                  <li><CheckCircle size={16}/> Browser & Mobile Push</li>
                  <li><CheckCircle size={16}/> Audible Clinical Chimes</li>
                  <li><CheckCircle size={16}/> Missed Dose Tracking</li>
                </ul>
              </div>
              <div className="how-visual">
                <div className="visual-card glass">
                  <Bell size={48} className="text-warning mb-4" />
                  <div className="shimmer-line w-2/3 mb-2"></div>
                  <div className="shimmer-line w-1/3"></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Security Architecture */}
      <section className="security-section bg-dark text-white text-center">
        <div className="container">
          <ShieldCheck size={64} className="mx-auto mb-6 text-accent" />
          <h2 className="reveal">Clinical-Grade Infrastructure</h2>
          <div className="security-grid-stats reveal">
            <div className="sec-stat">
              <h3>99.9%</h3>
              <p>Encrypted Uptime</p>
            </div>
            <div className="sec-stat">
              <h3>256-Bit</h3>
              <p>Security Standard</p>
            </div>
            <div className="sec-stat">
              <h3>Zero</h3>
              <p>Shared Data Policy</p>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ/Comparison */}
      <section className="comparison-section container">
        <div className="text-center mb-12">
          <h2 className="reveal">Why MediVault?</h2>
        </div>
        <div className="comparison-grid reveal">
          <div className="comp-card">
            <h4>Traditional Methods</h4>
            <ul>
              <li>Physical folders easily lost</li>
              <li>Handwritten notes unsearchable</li>
              <li>No proactive reminders</li>
              <li>Fragmented history</li>
            </ul>
          </div>
          <div className="comp-card premium">
            <div className="best-tag">Recommended</div>
            <h4>MediVault Ecosystem</h4>
            <ul>
              <li>Instant global access 24/7</li>
              <li>AI-powered searchable vault</li>
              <li>Automatic medicine tracking</li>
              <li>Unified clinical timeline</li>
            </ul>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="cta-section">
        <div className="cta-box reveal">
          <h2>Ready to Secure Your Health Heritage?</h2>
          <p>It takes less than 2 minutes to initialize your first encrypted vault.</p>
          <div className="flex justify-center gap-4 mt-8">
            <Button variant="accent" size="lg" onClick={() => navigate('/signup')}>
              Create Secure Account <ArrowRight size={18}/>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HowItWorks;
