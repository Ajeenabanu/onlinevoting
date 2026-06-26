import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { updateProfile, getProfile } from '../../api/authApi';
import { getAllSymbols } from '../../api/symbolApi';
import '../../pages/admin/AdminCommon.css';
import AccountCircle from '@mui/icons-material/AccountCircle';
import Edit from '@mui/icons-material/Edit';
import Save from '@mui/icons-material/Save';
import Description from '@mui/icons-material/Description';

const CandidateProfile = () => {
  const [isEditing, setIsEditing] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [userData, setUserData] = useState(null);
  const [symbols, setSymbols] = useState([]);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  
  const [profile, setProfile] = useState({
    name: '',
    email: '',
    party: '',
    voterId: '',
    manifesto: '',
    experience: '',
    profileImage: ''
  });

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const [data, symbolList] = await Promise.all([
          getProfile(),
          getAllSymbols()
        ]);
        setUserData(data);
        setSymbols(symbolList);
        setProfile({
          name: data.name || '',
          email: data.email || '',
          party: data.party || '',
          voterId: data.voterId || '',
          manifesto: data.manifesto || '',
          experience: data.experience || '',
          profileImage: data.profileImage || data.image || data.profilePhoto || ''
        });
      } catch (err) {
        console.error('Handshake Failure:', err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchProfile();
  }, []);

  const convertToBase64 = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result);
      reader.onerror = (error) => reject(error);
    });
  };

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (file) {
      try {
        const base64 = await convertToBase64(file);
        setProfile(prev => ({ ...prev, profileImage: base64 }));
      } catch (err) {
        console.error('File digitization failure:', err);
      }
    }
  };

  const handleToggleEdit = async () => {
    if (isEditing) {
      setIsUpdating(true);
      try {
        const response = await updateProfile(profile);
        setUserData(response);
        // Sync cache for navbar/sidebar consistency
        const cachedUser = JSON.parse(localStorage.getItem('user') || '{}');
        localStorage.setItem('user', JSON.stringify({ ...cachedUser, ...response }));
        toast.success('Institutional Dossier Synchronized.');
      } catch (err) {
        toast.error(err.message || 'Synchronization Error: Protocol Denied.');
      } finally {
        setIsUpdating(false);
      }
    }
    setIsEditing(!isEditing);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setProfile(prev => ({ ...prev, [name]: value }));
  };

  const getDocUrl = (path) => {
    if (!path) return null;
    if (path.startsWith('data:image') || path.startsWith('http')) return path; 
    return `http://localhost:5000/${path.replace(/\\/g, '/')}`; 
  };

  if (isLoading) {
    return (
      <div className="registry-container">
        <div className="state-loading" style={{ padding: '10rem', textAlign: 'center', color: 'var(--text-muted)' }}>
           Synchronizing Institutional Node...
        </div>
      </div>
    );
  }

  return (
    <div className="registry-container">
      <header className="registry-header">
        <div className="registry-header-text">
          <h2>Institutional <span>Dossier.</span></h2>
          <p>Official cryptographic record of electoral candidacy. Manage your professional image and data nodes.</p>
        </div>
      </header>

      <div className="dashboard-matrix-sections animate-fade-up" style={{ gridTemplateColumns: '1fr' }}>
        <div className="matrix-module" style={{ maxWidth: '1000px', margin: '0 auto' }}>
          <header className="module-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <AccountCircle style={{ color: 'var(--accent-blue)' }} />
              <h3>Secure Identity Record</h3>
            </div>
            <button 
              className="btn-view-details" 
              style={{ width: 'auto', padding: '0.6rem 2rem', background: isEditing ? 'var(--accent-emerald)' : 'var(--text-main)', color: 'white', fontSize: '0.9rem' }}
              onClick={handleToggleEdit}
            >
              {isUpdating ? 'SYNCING...' : (isEditing ? <><Save fontSize="small" style={{ marginRight: '8px' }} /> Save Dossier</> : <><Edit fontSize="small" style={{ marginRight: '8px' }} /> Edit Profile</>)}
            </button>
          </header>

          <div className="module-content" style={{ padding: '2.5rem' }}>
            <div style={{ display: 'flex', gap: '3rem', marginBottom: '3rem' }}>
              <div className="profile-photo-sector" style={{ position: 'relative' }}>
                <div style={{ 
                  width: '180px', 
                  height: '180px', 
                  background: 'linear-gradient(135deg, #f8fafc, #e2e8f0)',
                  border: '2px dashed #cbd5e1',
                  borderRadius: '24px',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'var(--text-muted)',
                  cursor: isEditing ? 'pointer' : 'default',
                  overflow: 'hidden'
                }}
                onClick={() => isEditing && document.getElementById('profile-upload').click()}
                >
                  {profile.profileImage ? (
                    <img src={getDocUrl(profile.profileImage)} alt="Portrait" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  ) : (
                    <>
                      <span style={{ fontSize: '2rem' }}>📷</span>
                      <small style={{ marginTop: '0.5rem', fontWeight: 600 }}>No Photo</small>
                    </>
                  )}
                  {isEditing && (
                    <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.4)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: 0, transition: '0.3s' }} className="photo-hover-overlay">
                      <small style={{ fontWeight: 700 }}>UPDATE PORTRAIT</small>
                    </div>
                  )}
                </div>
                <input type="file" id="profile-upload" hidden onChange={handleFileChange} accept="image/*" />
                <style>{`
                  .profile-photo-sector:hover .photo-hover-overlay { opacity: 1 !important; }
                `}</style>
              </div>

              <div style={{ flex: 1, display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1.5rem' }}>
                <div className="dossier-item">
                  <label style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginBottom: '0.5rem', display: 'block', fontWeight: 700 }}>FULL LEGAL NAME</label>
                  <input 
                    type="text" 
                    name="name" 
                    className="command-search-input" 
                    value={profile.name} 
                    onChange={handleChange} 
                    disabled={!isEditing}
                    placeholder="Official Name Required"
                    style={{ paddingLeft: '1rem', height: '45px' }}
                  />
                </div>
                <div className="dossier-item">
                  <label style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginBottom: '0.5rem', display: 'block', fontWeight: 700 }}>INSTITUTIONAL EMAIL</label>
                  <input 
                    type="email" 
                    className="command-search-input" 
                    value={profile.email} 
                    disabled 
                    style={{ paddingLeft: '1rem', height: '45px', opacity: 0.6, background: '#f8fafc' }}
                  />
                </div>
                <div className="dossier-item" style={{ position: 'relative' }}>
                  <label style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginBottom: '0.5rem', display: 'block', fontWeight: 700 }}>POLITICAL AFFILIATION</label>
                  <div 
                    className={`command-search-input ${!isEditing ? 'disabled' : ''}`}
                    onClick={() => isEditing && setIsDropdownOpen(!isDropdownOpen)}
                    style={{ 
                      paddingLeft: '1rem', 
                      height: '45px', 
                      display: 'flex', 
                      alignItems: 'center', 
                      justifyContent: 'space-between', 
                      cursor: isEditing ? 'pointer' : 'default',
                      background: !isEditing ? '#f8fafc' : 'white',
                      opacity: !isEditing ? 0.6 : 1,
                      position: 'relative'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>
                        {profile.party || 'Independent (Single Candidate per Division)'}
                      </span>
                    </div>
                    {isEditing && (
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', transform: isDropdownOpen ? 'rotate(180deg)' : 'none', transition: '0.3s' }}>▼</span>
                    )}
                  </div>

                  {isDropdownOpen && isEditing && (
                    <div style={{ 
                      position: 'absolute', 
                      top: '100%', 
                      left: 0, 
                      right: 0, 
                      background: 'white', 
                      border: '1px solid #e2e8f0', 
                      borderRadius: '12px', 
                      marginTop: '8px', 
                      zIndex: 1000, 
                      boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)'
                    }}>
                      <div 
                        className="dropdown-option"
                        onClick={() => { setProfile(p => ({ ...p, party: 'Independent (Single Candidate per Division)' })); setIsDropdownOpen(false); }}
                        style={{ padding: '0.75rem 1rem', display: 'flex', alignItems: 'center', gap: '0.75rem', cursor: 'pointer', borderBottom: '1px solid #f1f5f9' }}
                      >
                        <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>Independent (Single Candidate per Division)</span>
                      </div>
                      <div 
                        className="dropdown-option"
                        onClick={() => { setProfile(p => ({ ...p, party: 'Institutional Party (Multi-Candidate Usage)' })); setIsDropdownOpen(false); }}
                        style={{ padding: '0.75rem 1rem', display: 'flex', alignItems: 'center', gap: '0.75rem', cursor: 'pointer' }}
                      >
                        <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>Institutional Party (Multi-Candidate Usage)</span>
                      </div>
                    </div>
                  )}
                  <style>{`
                    .dropdown-option:hover { background: #f8fafc; }
                    .dropdown-option:first-child { border-radius: 12px 12px 0 0; }
                    .dropdown-option:last-child { border-radius: 0 0 12px 12px; }
                  `}</style>
                </div>

                <div className="dossier-item">
                  <label style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginBottom: '0.5rem', display: 'block', fontWeight: 700 }}>VOTER ID</label>
                  <input 
                    type="text" 
                    name="voterId" 
                    className="command-search-input" 
                    value={profile.voterId} 
                    onChange={handleChange} 
                    disabled={!isEditing}
                    placeholder="Electoral Voter ID"
                    style={{ paddingLeft: '1rem', height: '45px', width: '100%' }}
                  />
                </div>

                <div className="dossier-item" style={{ gridColumn: '1 / -1' }}>
                  <label style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginBottom: '0.5rem', display: 'block', fontWeight: 700 }}>CRYPTO_AUDIT_ID</label>
                  <input 
                    type="text" 
                    className="command-search-input" 
                    value={userData?._id ? userData._id.toUpperCase() : 'PENDING'} 
                    disabled 
                    style={{ paddingLeft: '1rem', height: '45px', opacity: 0.6, background: '#f8fafc', fontFamily: 'monospace', fontSize: '0.75rem', width: '100%' }}
                  />
                </div>
              </div>
            </div>

            <div style={{ borderTop: '1px solid #e2e8f0', paddingTop: '2.5rem' }}>
              <div className="dossier-item" style={{ marginBottom: '2.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
                  <Description style={{ fontSize: '1.1rem', color: 'var(--text-muted)' }} />
                  <label style={{ marginBottom: 0, fontSize: '0.8rem', fontWeight: 700, textTransform: 'uppercase' }}>Public Manifesto</label>
                </div>
                <textarea 
                  name="manifesto" 
                  className="command-search-input" 
                  style={{ paddingLeft: '1.25rem', height: '140px', paddingTop: '1rem', resize: 'none', lineHeight: '1.6' }} 
                  value={profile.manifesto} 
                  onChange={handleChange} 
                  disabled={!isEditing}
                  placeholder="Declare your institutional goals..."
                />
              </div>

              <div className="dossier-item">
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
                  <AccountCircle style={{ fontSize: '1.1rem', color: 'var(--text-muted)' }} />
                  <label style={{ marginBottom: 0, fontSize: '0.8rem', fontWeight: 700, textTransform: 'uppercase' }}>Professional Experience</label>
                </div>
                <textarea 
                  name="experience" 
                  className="command-search-input" 
                  style={{ paddingLeft: '1.25rem', height: '100px', paddingTop: '1rem', resize: 'none', lineHeight: '1.6' }} 
                  value={profile.experience} 
                  onChange={handleChange} 
                  disabled={!isEditing}
                  placeholder="Summarize your public service history..."
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CandidateProfile;
