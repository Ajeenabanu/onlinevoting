import React, { useEffect } from 'react';
import './About.css';
import Security from '@mui/icons-material/Security';
import Shield from '@mui/icons-material/Shield';
import Lock from '@mui/icons-material/Lock';
import Public from '@mui/icons-material/Public';
import Terminal from '@mui/icons-material/Terminal';
import CloudDone from '@mui/icons-material/CloudDone';
import Hub from '@mui/icons-material/Hub';
import VerifiedUser from '@mui/icons-material/VerifiedUser';
import Insights from '@mui/icons-material/Insights';
import heroImg from '../assets/vote.jpg';
import { Link } from 'react-router-dom';

const About = () => {
  useEffect(() => {
    window.scrollTo(0, 0);
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) entry.target.classList.add('visible');
      });
    }, { threshold: 0.1 });

    document.querySelectorAll('.animate-on-scroll, .animate-fade-up').forEach(el => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <div className="about-page">
      <section className="about-hero">
        <div className="fortress-bg-accent"></div>
        <div className="container">
          <div className="about-hero-content animate-fade-up">
            <div className="fortress-status-tag">
               <div className="beacon"></div> SYSTEM_CORE: OPERATIONAL
            </div>
            <h1>The Institutional <br /><span>Foundation.</span></h1>
            <p>VOTECORE is the global authority in sovereign electoral infrastructure, engineered to provide absolute integrity for national-scale democratic processes.</p>
          </div>
        </div>
      </section>

      <section className="section-padding">
        <div className="container">
          <div className="vision-dossier animate-on-scroll">
            <div className="vision-text">
               <div className="metadata-tag">[ NODE:01-PURPOSE ]</div>
               <div className="header-meta-row">
                  <div className="f-icon-circle small blue"><Public /></div>
                  <div className="f-subtitle text-blue">Global Governance</div>
               </div>
               <h2>Protecting the <br />Sovereign Choice.</h2>
               <p>Our mandate is to modernize the global democratic process by providing an immutable, decentralized environment where citizens can vote with absolute certainty. We believe that technology should be the shield that protects the will of the people.</p>
               
               {/* <div className="f-technical-dossier" style={{marginTop: '3rem'}}>
                  <div className="mission-stats" style={{display: 'flex', gap: '3rem'}}>
                     <div className="m-stat">
                        <strong style={{fontSize: '3rem', display: 'block'}}>100%</strong>
                        <span style={{fontSize: '0.7rem', color: '#64748b', fontWeight: '900', letterSpacing: '2px'}}>IMMUTABLE</span>
                     </div>
                     <div className="m-stat">
                        <strong style={{fontSize: '3rem', display: 'block'}}>AES-256</strong>
                        <span style={{fontSize: '0.7rem', color: '#64748b', fontWeight: '900', letterSpacing: '2px'}}>ENCRYPTION</span>
                     </div>
                  </div>
               </div> */}
            </div>
            <div className="vision-visuals">
               <div className="visual-backdrop"></div>
               <div className="about-img-frame">
                  <img src={heroImg} alt="Institutional Pillar" className="ai-img-monochrome" />
               </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section-padding bg-fortress-alt">
        <div className="container">
          <div className="fortress-header animate-on-scroll">
            <div className="f-subtitle">Strategic Core</div>
            <h2 style={{fontSize: '5rem', fontWeight: '900', color: 'white'}}>The Pillars of <br />Electoral Integrity.</h2>
          </div>
          
          <div className="pillar-grid">
            <div className="pillar-card animate-on-scroll">
               <div className="pillar-number">01 / SECURITY</div>
               <div className="pillar-icon"><VerifiedUser /></div>
               <h3>Identity Armor</h3>
               <p>Advanced biometric verification protocols ensuring that every vote is cast by a verified citizen, eliminating identity fraud at the source.</p>
            </div>

            <div className="pillar-card animate-on-scroll">
               <div className="pillar-number">02 / IMMUTABILITY</div>
               <div className="pillar-icon"><Hub /></div>
               <h3>Ledger Prime</h3>
               <p>Distributed ledger technology creates a permanent, tamper-proof record of every ballot cast, providing absolute auditability.</p>
            </div>

            <div className="pillar-card animate-on-scroll">
               <div className="pillar-number">03 / PERFORMANCE</div>
               <div className="pillar-icon"><Insights /></div>
               <h3>National Scale</h3>
               <p>High-performance grid architecture capable of handling millions of concurrent operations with zero latency and true real-time processing.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="section-padding specs-section">
        <div className="container">
          <div className="specs-grid">
            <div className="animate-on-scroll">
               <div className="f-subtitle">System Audit</div>
               <h2 style={{fontSize: '4rem', fontWeight: '900', color: 'white', marginBottom: '2rem'}}>Technical Architecture <br />Baseline.</h2>
               <p style={{color: '#94a3b8', fontSize: '1.2rem', maxWidth: '500px'}}>The VOTECORE system is built on a foundation of rigorous technical standards and open-source transparency.</p>
            </div>
            
            <div className="specs-list animate-on-scroll">
               <div className="spec-item">
                  <span className="spec-label">Encryption Protocol</span>
                  <span className="spec-value">Post-Quantum AES-256</span>
               </div>
               <div className="spec-item">
                  <span className="spec-label">Consensus Engine</span>
                  <span className="spec-value">Byzantine Fault Tolerance</span>
               </div>
               <div className="spec-item">
                  <span className="spec-label">Data Redundancy</span>
                  <span className="spec-value">7-Node Geo-Distributed</span>
               </div>
               <div className="spec-item">
                  <span className="spec-label">Identity Layer</span>
                  <span className="spec-value">Biometric Hash Mapping</span>
               </div>
               <div className="spec-item">
                  <span className="spec-label">Audit Frequency</span>
                  <span className="spec-value">Real-Time Continuous</span>
               </div>
            </div>
          </div>
        </div>
      </section>

      <section className="fortress-cta">
        <div className="container">
           <div className="cta-box-fortress shadow-neon animate-on-scroll">
              <div className="cta-frame-corner tc"></div>
              <div className="cta-frame-corner tr"></div>
              <div className="cta-frame-corner bl"></div>
              <div className="cta-frame-corner br"></div>
              
              <div className="cta-content">
                 <h2 className="text-white" style={{fontSize: '5.5rem', fontWeight: '900', marginBottom: '2.5rem'}}>Secure the global future.</h2>
                 <p style={{fontSize: '1.4rem', color: '#94a3b8'}}>Partner with VOTECORE to build your sovereign electoral foundation and protect the integrity of tomorrow.</p>
              </div>
              <div className="cta-btns" style={{marginTop: '4rem'}}>
              <Link to="/login">   <button className="btn-fortress-cta">Initiate Institutional Contact</button></Link>
              </div>
           </div>
        </div>
      </section>
    </div>
  );
};

export default About;

