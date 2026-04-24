import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ChevronLeft, 
  ChevronRight, 
  ShieldCheck, 
  Users, 
  Zap, 
  Activity, 
  Rocket, 
  CheckCircle2 
} from 'lucide-react';
import './PresentationDeck.css';

const slides = [
  {
    type: 'title',
    title: 'Medivault',
    subtitle: 'Secure Medical Record Management System',
    author: 'Project Presentation',
    icon: ShieldCheck
  },
  {
    type: 'content',
    title: 'Testing Definition & Types',
    items: [
      {
        header: 'What is Software Testing?',
        text: 'The process of evaluating and verifying that a software application or product does what it is supposed to do. Testing prevents bugs, reduces development costs, and improves performance.'
      },
      {
        header: 'Core Testing Types in Medivault',
        subitems: [
          '**Unit Testing**: Testing individual components and hooks (e.g., useAuth, Button).',
          '**Integration Testing**: Verifying interactions between Firebase and the React frontend.',
          '**Security Testing**: Ensuring role-based access control (RBAC) and data privacy.',
          '**UI/UX Testing**: Validating the responsive design and user workflows.'
        ]
      }
    ]
  },
  {
    type: 'table',
    title: 'Critical Test Cases',
    headers: ['Test ID', 'Feature', 'Expectation', 'Status'],
    rows: [
      ['TC-01', 'User Authentication', 'User can sign up/login with Firebase Auth', 'Passed'],
      ['TC-02', 'Record Upload', 'Encrypted file is stored in Firebase Storage', 'Passed'],
      ['TC-03', 'Access Control', 'Restricts access to unauthorized routes', 'Passed'],
      ['TC-04', 'Doctor Portal', 'Doctors can view assigned patient records', 'Passed']
    ]
  },
  {
    type: 'image',
    title: 'Application Output: Dashboard',
    image: '/assets/presentation/dashboard.png',
    description: 'Centralized health monitoring with quick access to recent records and reminders.'
  },
  {
    type: 'image',
    title: 'Application Output: Record Viewer',
    image: '/assets/presentation/viewer.png',
    description: 'Secure, high-fidelity medical document viewing with integrated metadata.'
  },
  {
    type: 'content',
    title: 'Project Limitations',
    items: [
      {
        header: 'Connectivity Dependencies',
        text: 'Real-time synchronization requires a stable internet connection for Firebase interaction.'
      },
      {
        header: 'Storage Quotas',
        text: 'Free-tier Firebase Storage limits total data size and daily bandwidth.'
      },
      {
        header: 'Offline Support',
        text: 'Initial version lacks a robust offline caching mechanism for health records.'
      }
    ]
  },
  {
    type: 'content',
    title: 'Future Scope & Enhancements',
    items: [
      {
        header: 'AI Diagnosis Assistance',
        text: 'Integration with LLMs to summarize medical reports and highlight critical findings.'
      },
      {
        header: 'Wearable Integration',
        text: 'Auto-syncing vitals from IoT devices like Apple Watch and Fitbit.'
      },
      {
        header: 'Blockchain Security',
        text: 'Utilizing decentralized ledgers for absolute immutability of medical history.'
      }
    ]
  },
  {
    type: 'title',
    title: 'Conclusion',
    subtitle: 'Medivault empowers patients and providers with secure, accessible health data.',
    icon: Rocket
  }
];

export default function PresentationDeck() {
  const [currentSlide, setCurrentSlide] = useState(0);

  const nextSlide = () => {
    if (currentSlide < slides.length - 1) setCurrentSlide(prev => prev + 1);
  };

  const prevSlide = () => {
    if (currentSlide > 0) setCurrentSlide(prev => prev - 1);
  };

  const slide = slides[currentSlide];

  return (
    <div className="presentation-root">
      {/* Navigation Header */}
      <div className="pres-header">
        <div className="pres-logo">
          <div className="pres-logo-icon">
            <ShieldCheck className="w-5 h-5 text-white" />
          </div>
          <span className="pres-logo-text">Medivault <span className="pres-logo-accent">Presentation</span></span>
        </div>
        <div className="pres-slide-count">
          Slide {currentSlide + 1} of {slides.length}
        </div>
      </div>

      {/* Slide Container */}
      <div className="pres-main">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentSlide}
            initial={{ opacity: 0, x: 100 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -100 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            className="pres-slide-wrapper"
          >
            {slide.type === 'title' && (
              <div className="pres-title-slide">
                <motion.div 
                  initial={{ scale: 0 }} 
                  animate={{ scale: 1 }} 
                  className="pres-title-icon-box"
                >
                  <slide.icon size={48} color="white" />
                </motion.div>
                <div className="space-y-4">
                  <h1 className="pres-title-h1">
                    {slide.title}
                  </h1>
                  <p className="pres-title-p">
                    {slide.subtitle}
                  </p>
                </div>
                {slide.author && (
                  <div className="pres-title-author">
                    {slide.author}
                  </div>
                )}
              </div>
            )}

            {slide.type === 'content' && (
              <div className="h-full flex flex-col justify-center">
                <h2 className="pres-slide-h2">
                  {slide.title}
                </h2>
                <div className="pres-content-grid">
                  {slide.items.map((item, id) => (
                    <div key={id} className="pres-item-group">
                      <h3 className="pres-item-header">
                        <CheckCircle2 size={32} />
                        {item.header}
                      </h3>
                      {item.text && (
                        <p className="pres-item-text">
                          {item.text}
                        </p>
                      )}
                      {item.subitems && (
                        <ul className="pres-subitems">
                          {item.subitems.map((sub, sid) => (
                            <li key={sid} className="pres-subitem">
                              <span className="pres-dot" />
                              <span dangerouslySetInnerHTML={{ __html: sub.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') }} />
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {slide.type === 'table' && (
              <div className="pres-slide-wrapper">
                <h2 className="pres-slide-h2">
                  {slide.title}
                </h2>
                <div className="pres-table-container">
                  <table className="pres-table">
                    <thead>
                      <tr>
                        {slide.headers.map((h, i) => (
                          <th key={i} className="pres-th">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {slide.rows.map((row, i) => (
                        <tr key={i}>
                          {row.map((cell, j) => (
                            <td key={j} className="pres-td">
                              {cell === 'Passed' ? (
                                <span className="pres-status-tag">
                                  {cell}
                                </span>
                              ) : cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {slide.type === 'image' && (
              <div className="pres-slide-wrapper">
                <h2 className="pres-slide-h2">
                  {slide.title}
                </h2>
                <div className="pres-image-box">
                  <img 
                    src={slide.image} 
                    alt={slide.title} 
                    className="pres-img"
                  />
                  <div className="pres-img-overlay">
                    <p className="pres-img-desc">
                      {slide.description}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Controls */}
      <div className="pres-footer">
        <div className="pres-controls">
          <button 
            onClick={prevSlide}
            disabled={currentSlide === 0}
            className="pres-btn"
          >
            <ChevronLeft size={32} />
          </button>
          <button 
            onClick={nextSlide}
            disabled={currentSlide === slides.length - 1}
            className="pres-btn pres-btn-primary"
          >
            <ChevronRight size={32} />
          </button>
        </div>
        
        <div className="pres-footer-info">
          <div className="pres-info-item">
            <Zap size={20} />
            <span>Premium Deck</span>
          </div>
          <div className="pres-info-item">
            <Users size={20} />
            <span>Interactive</span>
          </div>
          <div className="pres-info-item">
            <Activity size={20} />
            <span>Verified</span>
          </div>
        </div>
        
        <div className="pres-hint">
          Navigation Control
        </div>
      </div>
    </div>
  );
}
