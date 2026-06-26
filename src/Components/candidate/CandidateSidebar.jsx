import React from 'react';
import { NavLink } from 'react-router-dom';
import '../admin/AdminSidebar.css';
import DashboardIcon from '@mui/icons-material/Dashboard';
import Ballot from '@mui/icons-material/Ballot';
import AccountCircle from '@mui/icons-material/AccountCircle';
import Campaign from '@mui/icons-material/Campaign';
import HowToVote from '@mui/icons-material/HowToVote';
import Close from '@mui/icons-material/Close';

const CandidateSidebar = ({ isOpen, onClose }) => {
  const menuItems = [
    { name: 'Dashboard', path: '/candidate/dashboard', icon: <DashboardIcon /> },
    { name: 'My Profile', path: '/candidate/profile', icon: <AccountCircle /> },
    { name: 'Apply Election', path: '/candidate/apply', icon: <HowToVote /> },
    { name: 'Electoral Desk', path: '/candidate/my-elections', icon: <Ballot /> },
    { name: 'Campaign Intel', path: '/candidate/campaign', icon: <Campaign /> },
  ];

  return (
    <aside className={`admin-sovereign-sidebar ${isOpen ? 'open' : ''}`}>
      <div className="sidebar-header">
          <div className="brand-sector">
            <div className="brand-dot" style={{ background: 'var(--accent-blue)' }}></div>
            <h1>CANDIDATE<span>PRO</span></h1>
          </div>
          <button className="mobile-close-btn" onClick={onClose} aria-label="Close Sidebar">
            <Close />
          </button>
      </div>

      <nav className="sidebar-nav">
        {menuItems.map((item) => (
          <NavLink 
            key={item.name} 
            to={item.path} 
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            onClick={onClose}
          >
            <span className="nav-icon">{item.icon}</span>
            <span className="nav-text">{item.name}</span>
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-footer">
          <div className="node-status-card">
             <label>CANDIDATE_ACCESS_NODE</label>
             <div className="status-badge" style={{ background: 'rgba(59, 130, 246, 0.1)', color: 'var(--accent-blue)' }}>
               <div className="rdm-live-dot" style={{ background: 'var(--accent-blue)' }}></div>
               AUTHORIZED_SESSION
             </div>
          </div>
      </div>
    </aside>
  );
};

export default CandidateSidebar;
