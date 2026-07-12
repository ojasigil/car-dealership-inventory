import React from 'react';
import { Link } from 'react-router-dom';

const NotFoundPage: React.FC = () => (
  <div className="auth-page">
    <div className="auth-card" style={{ textAlign: 'center' }}>
      <div style={{ fontSize: '5rem' }}>🚗💨</div>
      <h1 style={{ fontSize: '4rem', color: 'var(--accent-blue)', margin: '0.5rem 0' }}>404</h1>
      <h2>Page Not Found</h2>
      <p style={{ color: 'var(--text-muted)', margin: '1rem 0 2rem' }}>
        Looks like this road leads nowhere.
      </p>
      <Link to="/dashboard" className="btn btn-primary">← Back to Dashboard</Link>
    </div>
  </div>
);

export default NotFoundPage;
