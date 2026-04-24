import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldAlert, Home } from 'lucide-react';
import Button from '../components/Button';

const Unauthorized = () => {
  return (
    <div className="container section text-center">
      <div className="glass animate-up" style={{ padding: 'var(--space-16)', maxWidth: '600px', margin: '0 auto', borderRadius: 'var(--radius-lg)' }}>
        <ShieldAlert size={64} className="icon-accent" style={{ marginBottom: 'var(--space-6)', color: 'var(--error)' }} />
        <h1>Access Denied</h1>
        <p style={{ color: 'var(--text-muted)', marginBottom: 'var(--space-8)' }}>
          You do not have permission to access this page. If you believe this is an error, please contact your administrator.
        </p>
        <Link to="/dashboard">
          <Button variant="primary">
            <Home size={20} style={{ marginRight: 'var(--space-2)' }} /> Back to Dashboard
          </Button>
        </Link>
      </div>
    </div>
  );
};

export default Unauthorized;
