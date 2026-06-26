import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { Link, useNavigate } from 'react-router-dom';
import './Register.css';
import commandBg from '../assets/command-bg.png';
import Check from '@mui/icons-material/Check';
import ArrowForward from '@mui/icons-material/ArrowForward';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import UploadFile from '@mui/icons-material/UploadFile';
import Badge from '@mui/icons-material/Badge';
import Security from '@mui/icons-material/Security';
import { registerUser } from '../api/authApi';

const Register = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('user');
  const [showPassword, setShowPassword] = useState(false);
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    voterId: ''
  });
  
  const [base64Files, setBase64Files] = useState({
    profileImage: '',
    policeClearance: '',
    govId: ''
  });

  const [status, setStatus] = useState({ loading: false, error: null });

  const [previews, setPreviews] = useState({
    profile: null,
    police: null,
    govDoc: null
  });

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const convertToBase64 = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result);
      reader.onerror = (error) => reject(error);
    });
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    
    if (name === 'name') {
      // Only allow alphabets and spaces
      if (/^[A-Za-z\s]*$/.test(value)) {
        setFormData({ ...formData, [name]: value });
      }
    } else if (name === 'voterId') {
      // Enforce alphanumeric, convert to uppercase, limit to 10 chars max
      const upperValue = value.toUpperCase().replace(/[^A-Z0-9]/g, '');
      if (upperValue.length <= 10) {
        setFormData({ ...formData, [name]: upperValue });
      }
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  const handleFileChange = async (e, type) => {
    const file = e.target.files[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setPreviews(prev => ({ ...prev, [type]: url }));

      try {
        const base64String = await convertToBase64(file);
        const stateKey = type === 'profile' ? 'profileImage' : (type === 'police' ? 'policeClearance' : 'govId');
        setBase64Files(prev => ({ ...prev, [stateKey]: base64String }));
        console.log(`[ DIGITIZATION ]: ${type.toUpperCase()} node successfully initialized.`);
      } catch (err) {
        console.error('[ ERROR ]: Digitization failure.', err);
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus({ loading: true, error: null });

    try {
      const payload = {
        ...formData,
        ...base64Files,
        role: activeTab
      };

      await registerUser(payload);
      
      console.log(`[ ENROLLMENT ]: Node initialized for cluster [${activeTab.toUpperCase()}].`);
      toast.success(`Sovereign enrollment complete. Redirecting to security gateway.`);
      navigate('/login');
    } catch (err) {
      setStatus({ 
        loading: false, 
        error: err.message || 'Institutional Enrollment Failed. Verify data nodes.' 
      });
    }
  };

  return (
    <div className="register-split-container">
      <div className="register-branding-panel animate-fade-up">
        <img src={commandBg} alt="Branding Backdrop" className="register-panel-image" />
        <div className="register-panel-overlay"></div>
        
        <div className="register-branding-content">
          <div className="register-project-tag">CITIZEN_REGISTRY_v2.0</div>
          <h1 className="register-project-name">VOTE<span>CORE.</span></h1>
          <h2 className="register-project-subtitle">ENROLLMENT PORTAL</h2>
          <p className="register-project-desc">
            Initiate your cryptographic identity anchor. Secure enrollment ensures 
            your digital ballot is protected by sovereign-grade encryption 
            and consensus-driven integrity.
          </p>

          <div className="integrity-handshake-tracker">
             <div className="integrity-step active">
                <div className="node-point"></div>
                <div className="node-info">
                   <label>PROTOCOL_INIT</label>
                   <span>Cluster connection established.</span>
                </div>
             </div>
             <div className="integrity-step">
                <div className="node-point"></div>
                <div className="node-info">
                   <label>IDENTITY_SYNC</label>
                   <span>Awaiting biometric data.</span>
                </div>
             </div>
          </div>

          <div className="register-panel-status">
             <div className="status-node pulse"></div>
             <span>STATION: ENROLLMENT_NODE_04</span>
          </div>
        </div>
      </div>

      <div className="register-console-panel">
        <div className="register-console-card animate-fade-up">
          <header className="register-console-header">
            <div className="register-type-tabs">
              <button 
                type="button" 
                className={`tab-btn ${activeTab === 'user' ? 'active' : ''}`}
                onClick={() => setActiveTab('user')}
              >
                Voter Node
              </button>
              <button 
                type="button" 
                className={`tab-btn ${activeTab === 'candidate' ? 'active' : ''}`}
                onClick={() => setActiveTab('candidate')}
              >
                Candidate Node
              </button>
            </div>
            <h1>Citizen <span>Enrollment.</span></h1>
            <p>Define your institutional identity parameters below.</p>
          </header>

          <form className="register-console-form" onSubmit={handleSubmit}>
            {status.error && (
              <div className="register-error-msg">
                 [ ENROLLMENT_FAILED ]: {status.error.toUpperCase()}
              </div>
            )}

            <div className="register-biometric-hub">
               <div className="biometric-frame">
                  {previews.profile ? <img src={previews.profile} alt="Citizen Identity" /> : <Badge className="frame-icon" />}
               </div>
               <div className="biometric-controls">
                  <label>BIOMETRIC_IDENTITY_SCAN</label>
                  <span>Attach 3x4 identity portrait for node anchoring.</span>
                  <input type="file" id="profile-upload" hidden onChange={(e) => handleFileChange(e, 'profile')} accept="image/*" />
                  <label htmlFor="profile-upload" className="v-btn-blue">INITIALIZE SCAN</label>
               </div>
            </div>

            <div className="register-form-grid">
               <div className="register-input-group">
                  <label>Full Institutional Name</label>
                  <input 
                    type="text" 
                    name="name"
                    placeholder="Johnathon Edward Doe" 
                    value={formData.name}
                    onChange={handleInputChange}
                    required 
                  />
               </div>

               <div className="register-input-group">
                  <label>Primary Registry Email</label>
                  <input 
                    type="email" 
                    name="email"
                    placeholder="identity@governance.org" 
                    value={formData.email}
                    onChange={handleInputChange}
                    pattern="[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}"
                    title="Please enter a valid institutional email address (e.g., identity@governance.org)"
                    required 
                  />
               </div>

               <div className="register-input-group">
                  <label>Voter Identity Anchor (VID)</label>
                  <input 
                    type="text" 
                    name="voterId"
                    placeholder="ABC1234567" 
                    value={formData.voterId}
                    onChange={handleInputChange}
                    pattern="^[A-Z]{3}[0-9]{7}$"
                    title="Voter ID must be exactly 3 letters followed by 7 digits (e.g., ABC1234567)"
                    required 
                  />
               </div>

               <div className="register-input-group">
                  <label>Security Access Key</label>
                  <div className="register-password-wrapper">
                    <input 
                      type={showPassword ? "text" : "password"} 
                      name="password"
                      placeholder="••••••••••••" 
                      value={formData.password}
                      onChange={handleInputChange}
                      required 
                    />
                    <button type="button" className="pw-toggle" onClick={() => setShowPassword(!showPassword)}>
                      {showPassword ? <VisibilityOff /> : <Visibility />}
                    </button>
                  </div>
               </div>
            </div>

            <div className="verification-node-grid">
               {activeTab === 'candidate' && (
                 <div className="v-node-slot">
                    <label>POLICE_CLEARANCE</label>
                    <div className="v-node-preview">
                      {previews.police ? <img src={previews.police} alt="Cert" /> : <Security className="node-icon" />}
                    </div>
                    <input type="file" id="police-upload" hidden onChange={(e) => handleFileChange(e, 'police')} accept="image/*,application/pdf" />
                    <label htmlFor="police-upload" className="v-btn-small">ATTACH_DOC</label>
                 </div>
               )}
               <div className={`v-node-slot ${activeTab === 'user' ? 'full-width-node' : ''}`}>
                  <label>GOV_IDENTIFICATION</label>
                  <div className="v-node-preview">
                    {previews.govDoc ? <img src={previews.govDoc} alt="ID" /> : <UploadFile className="node-icon" />}
                  </div>
                  <input type="file" id="gov-upload" hidden onChange={(e) => handleFileChange(e, 'govDoc')} accept="image/*,application/pdf" />
                  <label htmlFor="gov-upload" className="v-btn-small">ATTACH_DOC</label>
               </div>
            </div>

            <button type="submit" className="register-submit-dispatch" disabled={status.loading}>
              {status.loading ? 'REGISTERING...' : 'REGISTER'} <ArrowForward />
            </button>
          </form>

          <footer className="register-console-footer">
             Already anchored on this cluster? <Link to="/login">Initiate Session</Link>
          </footer>
        </div>
      </div>
    </div>
  );
};

export default Register;
