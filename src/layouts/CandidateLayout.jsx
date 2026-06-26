import React, { useState } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import CandidateSidebar from '../Components/candidate/CandidateSidebar';
import CandidateNavbar from '../Components/candidate/CandidateNavbar';
import LogoutModal from '../Components/common/LogoutModal';
import './AdminLayout.css'; // Reusing the same grid layout logic

const CandidateLayout = () => {
  const navigate = useNavigate();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);

  const handleLogoutConfirm = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setIsLogoutModalOpen(false);
    navigate('/login');
  };

  const toggleSidebar = () => setIsSidebarOpen(!isSidebarOpen);
  const closeSidebar = () => setIsSidebarOpen(false);

  return (
    <div className="admin-sovereign-layout">
      {isSidebarOpen && <div className="sidebar-overlay" onClick={closeSidebar}></div>}
      <div className="admin-sidebar-rail">
        <CandidateSidebar isOpen={isSidebarOpen} onClose={closeSidebar} />
      </div>

      <main className="admin-main-corridor">
        <div className="admin-command-bar">
          <CandidateNavbar 
            isSidebarOpen={isSidebarOpen} 
            onToggleSidebar={toggleSidebar} 
            onLogoutClick={() => setIsLogoutModalOpen(true)} 
          />
        </div>

        <div className="admin-content-area" onClick={closeSidebar}>
          <div className="admin-content-shell">
            <Outlet />
          </div>
        </div>
      </main>

      <LogoutModal 
        isOpen={isLogoutModalOpen} 
        onClose={() => setIsLogoutModalOpen(false)} 
        onConfirm={handleLogoutConfirm}
      />
    </div>
  );
};

export default CandidateLayout;
