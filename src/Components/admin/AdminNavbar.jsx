import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { 
  Menu, 
  Power, 
  Search, 
  Settings, 
  Bell, 
  ShieldCheck, 
  Cpu 
} from 'lucide-react';
import './AdminNavbar.css';

const AdminNavbar = ({ isSidebarOpen, onToggleSidebar, onLogoutClick }) => {
  const location = useLocation();
  const [adminUser, setAdminUser] = useState(JSON.parse(localStorage.getItem('user') || '{}'));
  
  const getPathname = () => {
    const segments = location.pathname.split('/').filter(p => p !== '');
    if (segments.length <= 1) return 'System Overview';
    const last = segments[segments.length - 1].replace(/-/g, ' ');
    return last.charAt(0).toUpperCase() + last.slice(1);
  };

  return (
    <div className="admin-command-navbar">
      <div className="command-left">
        <button className="mobile-menu-trigger" onClick={onToggleSidebar}>
          <Menu size={20} />
        </button>
        <div className="breadcrumb-path">
          <div className="node-indicator">
            <Cpu size={14} />
            <span>CORE_NODE_01</span>
          </div>
          <span className="path-chevron">/</span>
          <span className="path-current">{getPathname()}</span>
        </div>
      </div>

      <div className="command-right">
        <div className="profile-anchor-pro">
          <div className="profile-details-pro">
            <span className="admin-name">Admin</span>
          </div>
          <div className="profile-avatar-pro">
            <div className="avatar-inner">AD</div>
          </div>
          <button className="logout-trigger-pro" title="Terminate Session" onClick={onLogoutClick}>
            <Power size={18} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default AdminNavbar;
