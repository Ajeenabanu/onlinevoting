import React from 'react';
import { Link } from 'react-router-dom';
import Security from '@mui/icons-material/Security';
import Facebook from '@mui/icons-material/Facebook';
import Twitter from '@mui/icons-material/Twitter';
import LinkedIn from '@mui/icons-material/LinkedIn';
import GitHub from '@mui/icons-material/GitHub';
import Email from '@mui/icons-material/Email';
import Phone from '@mui/icons-material/Phone';
import LocationOn from '@mui/icons-material/LocationOn';
import './Footer.css';

const Footer = () => {
  return (
    <footer className="professional-footer">
      <div className="container footer-content-grid">
        <div className="footer-column brand-col">
          <div className="footer-logo">
            <div className="logo-icon-circle">
              <Security className="f-logo-icon" />
            </div>
            <span>VOTE<span>CORE</span></span>
          </div>
          <p className="brand-mission">
            Securing the future of global democracy through innovative digital infrastructure and uncompromised transparency.
          </p>
          <div className="social-links">
            <a href="#" aria-label="Facebook"><Facebook /></a>
            <a href="#" aria-label="Twitter"><Twitter /></a>
            <a href="#" aria-label="LinkedIn"><LinkedIn /></a>
            <a href="#" aria-label="GitHub"><GitHub /></a>
          </div>
        </div>

        <div className="footer-column">
          <h4>Platform</h4>
          <ul className="footer-links-list">
            <li><Link to="/">Voting Portal</Link></li>
            <li><Link to="/about">About System</Link></li>
            <li><Link to="/results">Election Results</Link></li>
            <li><Link to="/security">Security Protocol</Link></li>
            <li><Link to="/api">Open Data API</Link></li>
          </ul>
        </div>

        <div className="footer-column">
          <h4>Support & Legal</h4>
          <ul className="footer-links-list">
            <li><Link to="/help">Help Center</Link></li>
            <li><Link to="/guidelines">Voter Guidelines</Link></li>
            <li><Link to="/privacy">Privacy Policy</Link></li>
            <li><Link to="/terms">Terms of Service</Link></li>
            <li><Link to="/accessibility">Accessibility</Link></li>
          </ul>
        </div>

        <div className="footer-column">
          <h4>Contact Commission</h4>
          <ul className="footer-contact-info">
            <li>
              <Email className="contact-icon" />
              <span>support@votecore.gov</span>
            </li>
            <li>
              <Phone className="contact-icon" />
              <span>+1 (800) 555-VOTE</span>
            </li>
            <li>
              <LocationOn className="contact-icon" />
              <span>1600 Administrative Ave, Digital City</span>
            </li>
          </ul>
          <div className="footer-badges">
             <div className="badge-item">SECURE AES-256</div>
             <div className="badge-item">EAL4+ CERTIFIED</div>
          </div>
        </div>
      </div>

      <div className="footer-bottom-bar">
        <div className="container bottom-bar-content">
          <p>&copy; 2026 National Electoral Commission. Powered by VOTECORE digital infrastructure.</p>
          <div className="trust-seals">
             <span>Verified Identity System</span>
             <span className="separator">|</span>
             <span>Decentralized Audit Trail</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
