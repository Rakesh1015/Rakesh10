import React from 'react';
import { Link } from 'react-router-dom';
import { Search, Home } from 'lucide-react';
import Button from '../components/Button';

const NotFound = () => {
  return (
    <div className="container section text-center">
      <div className="glass animate-up" style={{ padding: 'var(--space-16)', maxWidth: '600px', margin: '0 auto', borderRadius: 'var(--radius-lg)' }}>
        <Search size={64} className="icon-accent" style={{ marginBottom: 'var(--space-6)', color: 'var(--primary)' }} />
        <h1>404 - Page Not Found</h1>
        <p style={{ color: 'var(--text-muted)', marginBottom: 'var(--space-8)' }}>
          The page you are looking for might have been removed, had its name changed, or is temporarily unavailable.
        </p>
        <Link to="/">
          <Button variant="primary">
            <Home size={20} style={{ marginRight: 'var(--space-2)' }} /> Back Home
          </Button>
        </Link>
      </div>
    </div>
  );
};

export default NotFound;
