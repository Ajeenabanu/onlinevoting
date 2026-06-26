import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Security, Fingerprint, Visibility, VisibilityOff, ArrowForward, Terminal, VerifiedUser } from '@mui/icons-material';
import { adminLogin } from '../api/authApi';
import './AdminLogin.css';
import commandBg from "../assets/command-bg.png"

const AdminLogin = () => {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [status, setStatus] = useState({ loading: false, error: null });

  useEffect(() => {
    setTimeout(() => {
      const card = document.querySelector('.administrative-vault-card');
      if (card) card.classList.add('admin-visible');
    }, 100);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus({ loading: true, error: null });
    try {
      const data = await adminLogin(formData);
      localStorage.setItem('adminToken', data.token);
      navigate('/admin/dashboard');
    } catch (err) {
      setStatus({ loading: false, error: err.message || 'Identity verification failed.' });
    }
  };

  return (
    <div className="admin-login-split-container">
      <div className="admin-branding-panel animate-fade-up">
        <img src={commandBg} alt="Command Center" className="admin-panel-image" />
        <div className="admin-panel-overlay"></div>
        
        <div className="admin-branding-content">
          <div className="admin-project-tag">EST. 2024</div>
          <h1 className="admin-project-name">VOTE<span>CORE.</span></h1>
          <h2 className="admin-project-subtitle">DIGITAL_BALLOT FORTRESS</h2>
          <p className="admin-project-desc">
            Authorized administrator clearance is required for institutional oversight 
            and sovereign electoral governance. All sessions are anchored to the 
            global ballot ledger.
          </p>
          
          <div className="admin-panel-status">
             <div className="status-node pulse"></div>
             <span>STATION: COMMAND_HUB_ALFA</span>
          </div>
        </div>
      </div>

      <div className="admin-auth-panel">
        <div className="admin-console-card animate-fade-up">
          <header className="admin-console-header">
            <div className="admin-clearance-badge">
              <Security className="badge-icon" />
              <span>SECURE_ENTRY_PORTAL</span>
            </div>
            <h1>Clearance <span>Access.</span></h1>
            <p>Verification required for administrative session handshake.</p>
          </header>

          <form className="admin-console-form" onSubmit={handleSubmit}>
            <div className="admin-scan-hud">
              <div className="admin-scan-window">
                <div className="scan-laser"></div>
                <Fingerprint className="scan-icon" />
              </div>
              <div className="scan-meta">
                <label>INSTITUTIONAL_SCAN_NODE</label>
                <span>Awaiting biometric handshake...</span>
              </div>
            </div>

            {status.error && (
              <div className="admin-error-msg">
                 [ ACCESS_DENIED ]: {status.error.toUpperCase()}
              </div>
            )}

            <div className="admin-form-grid">
               <div className="admin-input-group">
                  <label>Bureau Identification</label>
                  <input 
                    type="email" 
                    placeholder="admin@coreauth.gov" 
                    value={formData.email}
                    onChange={(e) => setFormData({...formData, email: e.target.value})}
                    required 
                  />
               </div>

               <div className="admin-input-group">
                  <label>Security Override Key</label>
                  <div className="admin-password-wrapper">
                    <input 
                      type={showPassword ? "text" : "password"} 
                      placeholder="ENTER CLEARANCE KEY" 
                      value={formData.password}
                      onChange={(e) => setFormData({...formData, password: e.target.value})}
                      required 
                    />
                    <button 
                      type="button" 
                      className="admin-password-toggle" 
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? <VisibilityOff /> : <Visibility />}
                    </button>
                  </div>
               </div>
            </div>

            <button type="submit" className="admin-submit-dispatch" disabled={status.loading}>
              {status.loading ? 'LOGINING...' : 'LOGIN'} <ArrowForward />
            </button>
          </form>

          <footer className="admin-console-footer">
             <Terminal className="footer-icon" />
             <span>STATUS: CORE_MATRIX_READY</span>
          </footer>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;