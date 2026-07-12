import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

const Navbar: React.FC = () => {
  const { user, isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <div className="navbar-brand" onClick={() => navigate('/dashboard')} style={{ cursor: 'pointer' }}>
        <span className="navbar-logo">🚗</span>
        <span className="navbar-title">AutoVault</span>
      </div>

      <div className="navbar-user">
        {isAdmin && <span className="badge badge-gold">ADMIN</span>}
        <span className="navbar-username">👤 {user?.name}</span>
        <button className="btn btn-outline-sm" onClick={handleLogout} id="logout-btn">
          Logout
        </button>
      </div>
    </nav>
  );
};

export default Navbar;
