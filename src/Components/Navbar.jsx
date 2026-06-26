import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import HowToVote from '@mui/icons-material/HowToVote';
import Menu from '@mui/icons-material/Menu';
import Close from '@mui/icons-material/Close';
import ArrowForward from '@mui/icons-material/ArrowForward';
import './Navbar.css';

const Navbar = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <nav className={`premium-nav ${isScrolled ? 'scrolled' : ''}`}>
      <div className="container nav-container">
        <Link to="/" className="nav-logo">
          <div className="logo-icon-wrapper">
            <HowToVote className="logo-icon" />
          </div>
          <span className="logo-text">VOTE<span>CORE</span></span>
        </Link>
        <div className="nav-menu desktop-only">
          <Link to="/" className="nav-link">Home</Link>
          <Link to="/about" className="nav-link">About System</Link>
          <Link to="/contact" className="nav-link">Contact</Link>

          <Link to="/login" className="nav-btn-primary">Login</Link>
        </div>

        <button className="mobile-toggle" onClick={() => setIsMenuOpen(!isMenuOpen)}>
          {isMenuOpen ? <Close /> : <Menu />}
        </button> 
      </div>

      <div className={`mobile-menu ${isMenuOpen ? 'open' : ''}`}>
        <div className="mobile-links">
          <Link to="/" onClick={() => setIsMenuOpen(false)}>Home</Link>
          <Link to="/about" onClick={() => setIsMenuOpen(false)}>About System</Link>
          <Link to="/contact" onClick={() => setIsMenuOpen(false)}>Contact</Link>
          <button className="nav-btn-primary full-width">Register Now</button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;