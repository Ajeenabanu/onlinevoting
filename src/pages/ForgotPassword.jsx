import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Shield, ArrowForward, LockReset, Fingerprint, Key, Visibility, VisibilityOff, HowToVote } from '@mui/icons-material';
import { forgotPassword, resetPassword } from '../api/authApi';
import './ForgotPassword.css';

const ForgotPassword = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [show, setShow] = useState(false);
  const [data, setData] = useState({ email: '', password: '', confirm: '' });
  const [status, setStatus] = useState({ loading: false, error: null });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus({ loading: true, error: null });
    try {
      if (step === 1) {
        await forgotPassword(data.email);
        setStep(2);
        setStatus({ loading: false, error: null });
      } else {
        if (data.password !== data.confirm) throw new Error("Security keys do not match.");
        await resetPassword({ email: data.email, newPassword: data.password });
        navigate('/login');
      }
    } catch (err) {
      setStatus({ loading: false, error: err.message });
    }
  };

  return (
    <div className="fp-split-container">
      
      <div className="fp-branding-panel">
        <div className="fp-branding-content">
          <div className="fp-project-tag">SOVEREIGN_RECOVERY_GATEWAY</div>
          
          <h2 className="fp-project-sub">ACCESS VAULT</h2>
          <p className="fp-project-desc">
            Initiate your institutional key synchronization. All recovery operations are protected by sovereign-grade cryptographic protocols.
          </p>

          <div className="fp-step-tracker">
            <div className={`fp-step ${step >= 1 ? 'active' : ''}`}>
              <div className="fp-step-node">
                <Fingerprint className="fp-step-icon" />
              </div>
              <div className="fp-step-info">
                <label>ID_AUTHORIZATION</label>
                <span>Verify institutional email</span>
              </div>
            </div>
            <div className="fp-step-line"></div>
            <div className={`fp-step ${step === 2 ? 'active' : ''}`}>
              <div className="fp-step-node">
                <Key className="fp-step-icon" />
              </div>
              <div className="fp-step-info">
                <label>KEY_SYNCHRONIZATION</label>
                <span>Configure access credentials</span>
              </div>
            </div>
          </div>

          <div className="fp-panel-status">
            <div className="fp-status-dot"></div>
            <span>NODE: RECOVERY_GATEWAY_01</span>
          </div>
        </div>
      </div>

      <div className="fp-console-panel">
        <div className="fp-console-card">
          
          <header className="fp-console-header">
            <div className="fp-console-tag">
              {step === 1 ? '01 / IDENTITY VERIFICATION' : '02 / CREDENTIAL RESET'}
            </div>
            <h1>
              {step === 1 ? <>Verify <span>Identity.</span></> : <>Reset <span>Credentials.</span></>}
            </h1>
            <p>
              {step === 1
                ? 'Enter your institutional registry email to authorize the recovery sequence.'
                : 'Configure and anchor your new institutional security access key.'}
            </p>
          </header>

          <form onSubmit={handleSubmit} className="fp-form">
            {status.error && (
              <div className="fp-error-msg">[ AUTH_FAILURE ]: {status.error.toUpperCase()}</div>
            )}

            {step === 1 ? (
              <div className="fp-input-group">
                <label>INSTITUTIONAL REGISTRY EMAIL</label>
                <input
                  type="email"
                  placeholder="identity@governance.org"
                  value={data.email}
                  onChange={(e) => setData({ ...data, email: e.target.value })}
                  required
                />
              </div>
            ) : (
              <>
                <div className="fp-input-group">
                  <label>NEW SECURITY ACCESS KEY</label>
                  <div className="fp-password-wrapper">
                    <input
                      type={show ? 'text' : 'password'}
                      placeholder="••••••••••••"
                      value={data.password}
                      onChange={(e) => setData({ ...data, password: e.target.value })}
                      required
                    />
                    <button type="button" className="fp-vis-toggle" onClick={() => setShow(!show)}>
                      {show ? <VisibilityOff /> : <Visibility />}
                    </button>
                  </div>
                </div>
                <div className="fp-input-group">
                  <label>CONFIRM ACCESS KEY</label>
                  <div className="fp-password-wrapper">
                    <input
                      type={show ? 'text' : 'password'}
                      placeholder="••••••••••••"
                      value={data.confirm}
                      onChange={(e) => setData({ ...data, confirm: e.target.value })}
                      required
                    />
                  </div>
                </div>
              </>
            )}

            <button type="submit" className="fp-submit-btn" disabled={status.loading}>
              {status.loading
                ? 'PROCESSING...'
                : step === 1
                  ? 'FORGOT PASSWORD'
                  : 'RESET PASSWORD'}
              {step === 1 ? <ArrowForward className="fp-btn-icon" /> : <LockReset className="fp-btn-icon" />}
            </button>
          </form>

          <footer className="fp-console-footer">
            Recalled your credentials? <Link to="/login">Initiate Session</Link>
          </footer>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;