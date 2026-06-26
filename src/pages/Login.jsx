import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './Login.css';
import loginBg from '../assets/login-bg.png';
import Check from '@mui/icons-material/Check';
import Close from '@mui/icons-material/Close';
import ArrowForward from '@mui/icons-material/ArrowForward';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import { loginUser } from '../api/authApi';

const Login = () => {
  const navigate = useNavigate();
  const [isTermsAccepted, setIsTermsAccepted] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
    const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [status, setStatus] = useState({ loading: false, error: null });

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus({ loading: true, error: null });

    try {
      const data = await loginUser({ email, password });
      
      // Store session data
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data));
      localStorage.setItem('userProfile', JSON.stringify(data));

      console.log(`[ SESSION ]: Handshake successful. Role identified: ${data.role || 'user'}`);

      if (data.role === 'candidate') {
        navigate('/candidate/dashboard');
      } else {
        navigate('/voter/dashboard');
      }
    } catch (err) {
      setStatus({ 
        loading: false, 
        error: err.message || 'Institutional Handshake Failed. Verify credentials.' 
      });
    }
  };

  return (
    <div className="login-page split">
      <div className="login-visual-panel">
        <img src={loginBg} alt="Fortress Infrastructure" className="visual-panel-img" />
        <div className="visual-panel-overlay"></div>
        <div className="visual-panel-content animate-fade-up">
          <div className="metadata-tag">[ SYSTEM_GATEWAY: ACTIVE ]</div>
          <h2>The Sovereign <br />Entry Portal.</h2>
          <p>Your authentication is protected by the VOTECORE geo-redundant orbital encryption matrix.</p>
        </div>
      </div>

      <div className="login-auth-panel">
        <div className="auth-panel-container animate-fade-up">
          <header className="auth-header">
            <h1>Welcome <span>Back.</span></h1>
            <p>Secure authentication required for session initiation.</p>
          </header>

          <form className="auth-form" onSubmit={handleSubmit}>
            
            {status.error && (
              <div className="auth-error-msg">
                [ ACCESS_DENIED ]: {status.error.toUpperCase()}
              </div>
            )}

            <div className="f-group">
              <label>Institutional Identity (Email)</label>
              <input 
                type="email" 
                placeholder="identity@governance.org" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required 
              />
            </div>

            <div className="f-group">
              <label>Security Access Key</label>
              <div className="password-input-wrapper">
                <input 
                  type={showPassword ? "text" : "password"} 
                  placeholder="••••••••••••" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required 
                />
                <button 
                  type="button" 
                  className="password-toggle" 
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <VisibilityOff style={{fontSize: '1.2rem'}} /> : <Visibility style={{fontSize: '1.2rem'}} />}
                </button>
              </div>
            </div>

            <div className="terms-gate">
              <div className="terms-checker">
                <div 
                  className={`custom-checkbox ${isTermsAccepted ? 'checked' : ''}`}
                  onClick={() => setIsTermsAccepted(!isTermsAccepted)}
                >
                  {isTermsAccepted && <Check style={{fontSize: '0.8rem'}} />}
                </div>
                <span className="terms-label">
                  I accept the <span className="terms-trigger" onClick={() => setIsModalOpen(true)}>Governance Terms</span>
                </span>
              </div>
            </div>

            <button 
              type="submit" 
              className="btn-auth" 
              disabled={!isTermsAccepted || status.loading}
            >
              {status.loading ? 'SYNCHRONIZING...' : 'Initiate Session'} <ArrowForward style={{fontSize: '1.2rem'}} />
            </button>
          </form>

          <footer className="auth-links-grid">
            <Link to="/register" className="auth-link">New Registration</Link>
            <Link to="/forgot-password" className="auth-link">Key Recovery</Link>
          </footer>
        </div>
      </div>

      {isModalOpen && (
        <div className="modal-overlay" onClick={() => setIsModalOpen(false)}>
          <div className="modal-card dossier-view" onClick={(e) => e.stopPropagation()}>
            <div className="modal-close" onClick={() => setIsModalOpen(false)}>
              <Close style={{fontSize: '1.5rem'}} />
            </div>
            <div className="modal-content">
              <h3>Governance Terms</h3>
              <div className="dossier-text">
                  <p>1. <strong>Sovereignty</strong>: All voting data is end-to-end encrypted and anchored to the sovereign ledger.</p>
                  <p>2. <strong>Integrity</strong>: Malicious access attempts are immediately flagged for oversight review.</p>
                  <p>3. <strong>Finality</strong>: Once a ballot block is finalized, it cannot be reversed.</p>
                  <p>4. <strong>Anonymity</strong>: Identity nodes are decoupled from ballot hashes to ensure total privacy.</p>
              </div>
              <button 
                className="btn-auth" 
                style={{ width: '100%' }}
                onClick={() => {
                   setIsTermsAccepted(true);
                   setIsModalOpen(false);
                }}
              >
                Accept & Proceed <Check />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Login;
