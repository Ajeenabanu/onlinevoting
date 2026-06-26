import React, { useState, useEffect } from 'react';
import { Menu, User } from 'lucide-react';
import './VoterNavbar.css';

const VoterNavbar = ({ onToggleSidebar }) => {
  const getVoterData = () => {
    const profile = JSON.parse(localStorage.getItem('userProfile') || 'null');
    const user = JSON.parse(localStorage.getItem('user') || 'null');
    return profile || user || {};
  };

  const [voterData, setVoterData] = useState(getVoterData());

  useEffect(() => {
    const handleProfileUpdate = () => {
      setVoterData(getVoterData());
    };

    window.addEventListener('profileUpdated', handleProfileUpdate);
    window.addEventListener('storage', handleProfileUpdate);

    return () => {
      window.removeEventListener('profileUpdated', handleProfileUpdate);
      window.removeEventListener('storage', handleProfileUpdate);
    };
  }, []);

  const profileImage = voterData.profileImage || voterData.image;
  const displayName = voterData.name || voterData.username || 'Sovereign Voter';

  const getProfileImageUrl = (img) => {
    if (!img) return null;
    if (img.startsWith('data:image') || img.startsWith('http')) return img;
    
    // Normalize path to prevent double slashes or missing 'uploads/'
    const cleanPath = img.replace(/^\/+/, ''); // Remove leading slashes
    const finalPath = cleanPath.startsWith('uploads/') ? cleanPath : `uploads/${cleanPath}`;
    
    return `http://localhost:5000/${finalPath}`;
  };

  const currentImage = getProfileImageUrl(profileImage);

  return (
    <header className="voter-navbar">
      <div className="navbar-left">
        <button className="menu-toggle" onClick={onToggleSidebar}>
          <Menu size={22} />
        </button>
        <div className="node-indicator">
          <div className="pulse-dot"></div>
          <span>SECURE_SESSION_ACTIVE</span>
        </div>
      </div>

      <div className="navbar-right">
        <div className="voter-profile-summary">
          <div className="profile-info">
            <span className="profile-name">{displayName}</span>
            <span className="profile-role">LEGITIMATE_VOTER</span>
          </div>
          <div className="profile-avatar-wrapper">
            <div className="profile-avatar">
              {currentImage ? (
                <img src={currentImage} alt="Profile" />
              ) : (
                <User size={20} />
              )}
            </div>
            <div className="verified-badge">
              <div className="inner-check"></div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default VoterNavbar;
