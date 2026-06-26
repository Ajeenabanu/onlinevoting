import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import VoterSidebar from '../Components/voter/VoterSidebar';
import VoterNavbar from '../Components/voter/VoterNavbar';
import './VoterLayout.css';

const VoterLayout = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const toggleSidebar = () => setIsSidebarOpen(!isSidebarOpen);
  const closeSidebar = () => setIsSidebarOpen(false);

  return (
    <div className="voter-sovereign-layout">
      {isSidebarOpen && <div className="sidebar-overlay" onClick={closeSidebar}></div>}
      
      <VoterSidebar isOpen={isSidebarOpen} onClose={closeSidebar} />

      <main className="voter-main-corridor">
        <VoterNavbar onToggleSidebar={toggleSidebar} />

        <div className="voter-content-shell">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default VoterLayout;
