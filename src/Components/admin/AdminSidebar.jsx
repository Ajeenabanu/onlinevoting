import React from 'react';
import { NavLink } from 'react-router-dom';
import './AdminSidebar.css';
import DashboardIcon from '@mui/icons-material/Dashboard';
import Groups from '@mui/icons-material/Groups';
import Badge from '@mui/icons-material/Badge';
import Category from '@mui/icons-material/Category';
import PostAdd from '@mui/icons-material/PostAdd';
import Poll from '@mui/icons-material/Poll';
import Close from '@mui/icons-material/Close';
import Assignment from '@mui/icons-material/Assignment';

const AdminSidebar = ({ isOpen, onClose }) => {
  const menuItems = [
    { name: 'Console', path: '/admin/dashboard', icon: <DashboardIcon /> },
    { name: 'Voter Registry', path: '/admin/view-users', icon: <Groups /> },
    { name: 'Candidate Ledger', path: '/admin/view-candidates', icon: <Badge /> },
    { name: 'Application Portal', path: '/admin/applications', icon: <Assignment /> },
    { name: 'Symbol Dispatch', path: '/admin/add-symbols', icon: <Category /> },
    { name: 'Launch Session', path: '/admin/post-election', icon: <PostAdd /> },
    { name: 'Global Monitor', path: '/admin/view-elections', icon: <Poll /> },
    { name: 'Support Center', path: '/admin/inquiries', icon: <Assignment /> },
  ];

  return (
    <aside className={`admin-sovereign-sidebar ${isOpen ? 'open' : ''}`}>
      <div className="sidebar-header">
          <div className="brand-sector">
            <div className="brand-dot"></div>
            <h1>VOTE<span>CORE</span></h1>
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
             <label>SECURE_NODE_STATUS</label>
             <div className="status-badge">
               <div className="rdm-live-dot"></div>
               VERIFIED_ACTIVE
             </div>
          </div>
      </div>
    </aside>
  );
};

export default AdminSidebar;
