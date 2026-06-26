import React, { useState } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import AdminSidebar from '../components/admin/AdminSidebar';
import AdminNavbar from '../components/admin/AdminNavbar';
import LogoutModal from '../components/common/LogoutModal';
import './AdminLayout.css';

const AdminLayout = () => {
  const navigate = useNavigate();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);

  const handleLogoutConfirm = () => {
    localStorage.removeItem('adminToken');
    localStorage.removeItem('adminProfile');
    setIsLogoutModalOpen(false);
    navigate('/admin-login');
  };

  const toggleSidebar = () => setIsSidebarOpen(!isSidebarOpen);
  const closeSidebar = () => setIsSidebarOpen(false);

  return (
    <div className="admin-sovereign-layout">
      {isSidebarOpen && <div className="sidebar-overlay" onClick={closeSidebar}></div>}
      <div className="admin-sidebar-rail">
        <AdminSidebar isOpen={isSidebarOpen} onClose={closeSidebar} />
      </div>

      <main className="admin-main-corridor">
        <div className="admin-command-bar">
          <AdminNavbar 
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

export default AdminLayout;
