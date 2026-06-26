import React from 'react';
import { useLocation } from 'react-router-dom';
import '../admin/AdminNavbar.css';
import MenuIcon from '@mui/icons-material/Menu';
import PowerSettingsNewIcon from '@mui/icons-material/PowerSettingsNew';

const CandidateNavbar = ({ isSidebarOpen, onToggleSidebar, onLogoutClick }) => {
  const location = useLocation();
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  
  const getPathname = () => {
    const segments = location.pathname.split('/').filter(p => p !== '');
    if (segments.length <= 1) return 'Electoral Desk';
    const last = segments[segments.length - 1].replace(/-/g, ' ');
    return last.charAt(0).toUpperCase() + last.slice(1);
  };

  const getInitials = (name) => {
    if (!name) return 'CP';
    return name.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase();
  };

  return (
    <div className="admin-command-navbar">
      <div className="command-left">
        <button className="mobile-menu-trigger" onClick={onToggleSidebar}>
          <MenuIcon />
        </button>
        <div className="breadcrumb-path">
          <span className="path-root">Candidate</span>
          <span className="path-chevron">/</span>
          <span className="path-current">{getPathname()}</span>
        </div>
      </div>

      <div className="command-right">
        <div className="profile-anchor-pro">
          <div className="profile-details-pro">
            <span className="admin-name">{user.name || 'Candidate Node'}</span>
            <div className="admin-clearance">
              <span className="clearance-dot"></span>
              <small>Institutional Access</small>
            </div>
          </div>
          <div className="profile-avatar-pro">
            <div className="avatar-inner">
              {getInitials(user.name)}
            </div>
          </div>
          <button className="logout-trigger-pro" title="Terminate Session" onClick={onLogoutClick}>
            <PowerSettingsNewIcon />
          </button>
        </div>
      </div>
    </div>
  );
};

export default CandidateNavbar;
