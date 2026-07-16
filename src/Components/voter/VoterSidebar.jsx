import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  User, 
  ClipboardList, 
  BarChart3, 
  LogOut,
  X,Headphones,
  Vote,
  Fingerprint,
  ShieldCheck,
  ChevronRight,
  AlertTriangle
} from 'lucide-react';
import './VoterSidebar.css';

const VoterSidebar = ({ isOpen, onClose }) => {
  const navigate = useNavigate();
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  const menuItems = [
    { name: 'Dashboard', icon: <LayoutDashboard size={20} />, path: '/voter/dashboard' },
    { name: 'Active Elections', icon: <Vote size={20} />, path: '/voter/elections' },
    { name: 'Results', icon: <BarChart3 size={20} />, path: '/voter/results' },
    { name: 'Public Assurances', icon: <ClipboardList size={20} />, path: '/voter/campaigns' },
    { name: 'Contact Us', icon: <Headphones size={20} />, path: '/voter/contact' },
    { name: 'My Profile', icon: <User size={20} />, path: '/voter/profile' },
  ];

  const handleLogout = () => {
    localStorage.clear();
    navigate('/login');
  };

  return (
    <>
      <aside className={`voter-sidebar ${isOpen ? 'open' : ''}`}>
        <div className="voter-sidebar-header">
          <div className="voter-logo">
            <div className="logo-box">
              <ShieldCheck className="logo-icon" size={24} />
            </div>
            <div className="logo-text">
              <span>VOTER</span>
              <small>SOVEREIGN_NODE</small>
            </div>
          </div>
          <button className="close-btn" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <nav className="voter-nav-menu">
          <div className="nav-group-label">COMMAND_CENTER</div>
          {menuItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) => `voter-nav-item ${isActive ? 'active' : ''}`}
              onClick={onClose}
            >
              <span className="nav-icon">{item.icon}</span>
              <span className="nav-text">{item.name}</span>
              <ChevronRight className="active-arrow" size={14} />
            </NavLink>
          ))}
        </nav>

        <div className="voter-sidebar-footer">
          <div className="user-identity-card">
            <div className="id-avatar">
              <Fingerprint size={20} />
            </div>
            <div className="id-info">
              <strong>{JSON.parse(localStorage.getItem('userProfile') || '{}').name || 'Voter Node'}</strong>
              <span>Verified Electorate</span>
            </div>
          </div>
          
          <button className="logout-btn" onClick={() => setShowLogoutModal(true)}>
            <LogOut size={18} />
            <span>Exit Portal</span>
          </button>
        </div>
      </aside>

      {/* Professional Logout Confirmation Modal */}
      {showLogoutModal && (
        <div className="logout-modal-overlay">
          <div className="logout-modal-card animate-scale-up">
            <div className="modal-header">
              <div className="alert-icon-box">
                <AlertTriangle className="alert-icon" size={28} />
              </div>
              <h3>Terminate Session?</h3>
              <p>You are about to disconnect from the sovereign electoral node. All active sessions will be terminated.</p>
            </div>
            
            <div className="modal-actions">
              <button className="btn-cancel" onClick={() => setShowLogoutModal(false)}>
                Stay Connected
              </button>
              <button className="btn-confirm-logout" onClick={handleLogout}>
                <LogOut size={18} />
                Confirm Exit
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default VoterSidebar;
