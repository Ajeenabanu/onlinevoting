import React, { useState, useEffect, useRef } from 'react';
import toast from 'react-hot-toast';
import { User, Mail, Shield, FileText, BadgeCheck, Camera, Loader2, MapPin, Briefcase, Award, Save, Edit3, XCircle } from 'lucide-react';
import { getProfile, updateProfile } from '../../api/authApi';
import './VoterProfile.css';

const VoterProfile = () => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [formData, setFormData] = useState({});
  const fileInputRef = useRef(null);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    setLoading(true);
    try {
      const data = await getProfile();
      setProfile(data);
      setFormData({
        name: data.name,
        party: data.party || '',
        manifesto: data.manifesto || '',
        experience: data.experience || '',
        profileImage: data.profileImage
      });
    } catch (error) {
      console.error('Profile Fetch Failure:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({ ...prev, profileImage: reader.result }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setUpdating(true);
    try {
      const updated = await updateProfile(formData);
      setProfile(updated);
      setIsEditing(false);
      // Update local storage if needed
      const currentLocal = JSON.parse(localStorage.getItem('userProfile') || '{}');
      localStorage.setItem('userProfile', JSON.stringify({ ...currentLocal, ...updated }));
      
      // Dispatch custom event for real-time navbar updates
      window.dispatchEvent(new Event('profileUpdated'));
      
      toast.success('Sovereign identity dossier successfully updated on the ledger.');
    } catch (error) {
      toast.error(error.message || 'Identity synchronization failure.');
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return (
      <div className="profile-loading">
        <Loader2 className="animate-spin" size={48} />
        <p>Synchronizing Identity Dossier...</p>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="profile-error">
        <Shield size={60} />
        <h2>Identity Node Not Found</h2>
        <p>Please re-authenticate to synchronize your sovereign credentials.</p>
      </div>
    );
  }

  return (
    <div className="voter-profile-page">
      <header className="profile-header">
        <div className="header-title">
          <h1>Voter Credentials</h1>
          <p>Manage your institutional identity and security clearances.</p>
        </div>
        {!isEditing ? (
          <button className="edit-toggle-btn" onClick={() => setIsEditing(true)}>
            <Edit3 size={18} />
            <span>Modify Identity</span>
          </button>
        ) : (
          <button className="edit-toggle-btn cancel" onClick={() => setIsEditing(false)}>
            <XCircle size={18} />
            <span>Discard Changes</span>
          </button>
        )}
      </header>

      <form className="profile-container" onSubmit={handleSubmit}>
        <div className="profile-sidebar">
          <div className="avatar-section">
            <div className="profile-avatar-large">
              {formData.profileImage ? (
                <img 
                  src={formData.profileImage.startsWith('data:image') ? formData.profileImage : `http://localhost:5000/${formData.profileImage}`} 
                  alt="Profile" 
                />
              ) : (
                <User size={60} />
              )}
              {isEditing && (
                <button type="button" className="change-avatar-btn" onClick={() => fileInputRef.current.click()}>
                  <Camera size={18} />
                </button>
              )}
              <input 
                type="file" 
                ref={fileInputRef} 
                style={{ display: 'none' }} 
                accept="image/*" 
                onChange={handleImageChange}
              />
            </div>
            <h2>{profile.name}</h2>
            <div className={`status-badge ${profile.nodeStatus}`}>
              <BadgeCheck size={16} />
              {/* <span>{profile.nodeStatus.toUpperCase()}</span> */}
            </div>
          </div>

          {/* <nav className="profile-nav">
            <button type="button" className="nav-item active">General Information</button>
            <button type="button" className="nav-item">Verification Documents</button>
            <button type="button" className="nav-item">Voting History</button>
          </nav> */}
        </div>

        <div className="profile-content">
          <section className="profile-section">
            <div className="section-title">
              <User size={20} />
              <h3>Identity Nodes</h3>
            </div>
            
            <div className="form-grid">
              <div className="form-group">
                <label>Full Legal Name</label>
                <div className={`input-with-icon ${isEditing ? 'editable' : ''}`}>
                  <User size={18} />
                  <input 
                    type="text" 
                    name="name"
                    value={formData.name || ''} 
                    onChange={handleInputChange}
                    readOnly={!isEditing} 
                    required
                  />
                </div>
              </div>
              <div className="form-group">
                <label>Institutional Email</label>
                <div className="input-with-icon disabled">
                  <Mail size={18} />
                  <input type="email" value={profile.email || ''} readOnly />
                </div>
              </div>
              <div className="form-group">
                <label>Voter ID Protocol</label>
                <div className="input-with-icon disabled">
                  <Shield size={18} />
                  <input type="text" value={profile.voterId || 'NOT_ASSIGNED'} readOnly />
                </div>
              </div>
              <div className="form-group">
                <label>Institutional Role</label>
                <div className="input-with-icon disabled">
                  <FileText size={18} />
                  <input type="text" value={profile.role.toUpperCase()} readOnly />
                </div>
              </div>
            </div>
          </section>

          {profile.role === 'candidate' && (
            <section className="profile-section">
              <div className="section-title">
                <Award size={20} />
                <h3>Candidate Dossier</h3>
              </div>
              <div className="form-grid">
                <div className="form-group full-width">
                  <label>Political Party</label>
                  <div className={`input-with-icon ${isEditing ? 'editable' : ''}`}>
                    <MapPin size={18} />
                    <input 
                      type="text" 
                      name="party"
                      value={formData.party || ''} 
                      onChange={handleInputChange}
                      readOnly={!isEditing} 
                      placeholder="Independent / No Party"
                    />
                  </div>
                </div>
                <div className="form-group full-width">
                  <label>Professional Experience</label>
                  <div className={`textarea-with-icon ${isEditing ? 'editable' : ''}`}>
                    <Briefcase size={18} />
                    <textarea 
                      name="experience"
                      value={formData.experience || ''} 
                      onChange={handleInputChange}
                      readOnly={!isEditing} 
                      placeholder="Document your professional history here..."
                    />
                  </div>
                </div>
                <div className="form-group full-width">
                  <label>Electoral Manifesto</label>
                  <div className={`textarea-with-icon ${isEditing ? 'editable' : ''}`}>
                    <FileText size={18} />
                    <textarea 
                      name="manifesto"
                      value={formData.manifesto || ''} 
                      onChange={handleInputChange}
                      readOnly={!isEditing} 
                      placeholder="Define your institutional vision and policy proposals..."
                    />
                  </div>
                </div>
              </div>
            </section>
          )}

          <section className="profile-section">
            <div className="section-title">
              <Shield size={20} />
              <h3>Clearance Protocols</h3>
            </div>
            
            <div className="clearance-list">
              <div className="clearance-item">
                <div className="clearance-info">
                  <h4>Identity Verification (Gov ID)</h4>
                  <p>Status: {profile.govId ? 'Uploaded & Verified' : 'Awaiting Synchronization'}</p>
                </div>
                <span className={`clearance-status ${profile.govId ? 'verified' : 'pending'}`}>
                  {profile.govId ? 'Verified' : 'Pending'}
                </span>
              </div>
              {/* <div className="clearance-item">
                <div className="clearance-info">
                  <h4>Node Authorization Status</h4>
                  <p>Status: {profile.nodeStatus === 'active' ? 'Institutional Clearance Granted' : 'Awaiting Ledger Update'}</p>
                </div>
                <span className={`clearance-status ${profile.nodeStatus === 'active' ? 'verified' : 'pending'}`}>
                  {profile.nodeStatus.toUpperCase()}
                </span>
              </div> */}
            </div>
          </section>

          {isEditing && (
            <div className="form-actions">
              <button type="submit" className="save-btn" disabled={updating}>
                {updating ? (
                  <>
                    <Loader2 className="animate-spin" size={18} />
                    <span>Synchronizing...</span>
                  </>
                ) : (
                  <>
                    <Save size={18} />
                    <span>Finalize Updates</span>
                  </>
                )}
              </button>
            </div>
          )}
        </div>
      </form>
    </div>
  );
};

export default VoterProfile;
