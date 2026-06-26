import React, { useEffect, useState } from 'react';
import './LandingPage.css';
import HowToVote from '@mui/icons-material/HowToVote';
import BarChart from '@mui/icons-material/BarChart';
import VerifiedUser from '@mui/icons-material/VerifiedUser';
import AccountBalance from '@mui/icons-material/AccountBalance';
import ArrowForward from '@mui/icons-material/ArrowForward';
import Security from '@mui/icons-material/Security';
import Shield from '@mui/icons-material/Shield';
import Lock from '@mui/icons-material/Lock';
import Public from '@mui/icons-material/Public';
import Language from '@mui/icons-material/Language';
import Group from '@mui/icons-material/Group';
import heroImg from '../assets/hero.png';
import { Link } from 'react-router-dom';

const LandingPage = () => {
   const [voterCount, setVoterCount] = useState(12480292);

   useEffect(() => {
      const observer = new IntersectionObserver((entries) => {
         entries.forEach(entry => {
            if (entry.isIntersecting) entry.target.classList.add('visible');
         });
      }, { threshold: 0.1 });

      document.querySelectorAll('.animate-on-scroll').forEach(el => observer.observe(el));

      const interval = setInterval(() => {
         setVoterCount(prev => prev + Math.floor(Math.random() * 8));
      }, 2000);

      return () => {
         observer.disconnect();
         clearInterval(interval);
      };
   }, []);

   return (
      <div className="fortress-landing">
         <section className="hero-fortress">
            <div className="fortress-bg-accent"></div>
            <div className="container hero-fortress-layout">
               <div className="hero-fortress-text animate-fade-up">
                  <div className="fortress-status-tag">
                     <div className="beacon"></div> SECURE PERIMETER ACTIVE
                  </div>
                  <h1>Digital Ballot <br /><span>Fortress.</span></h1>
                  <p>The global gold standard in sovereign electoral security. Protecting the sanctity of every individual vote with absolute, multi-layered integrity.</p>
                  <div className="hero-fortress-actions">
                <Link to="/login">   <button className="btn-fortress-primary">Join Here <ArrowForward /></button></Link>
                  <Link to="/about"> <button className="btn-fortress-link">About System</button></Link>
                  </div>
               </div>
               <div className="hero-fortress-visual animate-fade">
                  <div className="fortress-core">
                     <div className="core-ring-outer"></div>
                     <div className="core-ring-inner"></div>
                     <img src={heroImg} alt="Security Hub Core" className="ai-core-img" />
                     <div className="core-data-floats">
                        <div className="d-float d1">AES-256</div>
                        <div className="d-float d2">BLOCK-CORE</div>
                        <div className="d-float d3">BIO-VERIFY</div>
                     </div>
                  </div>
               </div>
            </div>
         </section>

         <section className="section-padding" id="security-infrastructure">
            <div className="container">
               <div className="fortress-header animate-on-scroll">
                  <div className="f-subtitle">Infrastructure Core</div>
                  <h2>Sovereign Integrity Network</h2>
               </div>

               <div className="module-grid">
                  <div className="module-card animate-on-scroll">
                     <div className="m-card-header">
                        <div className="m-index">NETWORK_PRIME / 01</div>
                        <div className="m-tag sync">SYNCHRONIZED</div>
                     </div>
                     <div className="m-card-body">
                        <div className="m-icon-box"><Language /></div>
                        <div className="m-text">
                           <h3>Immutable Global Ledger</h3>
                           <p>Decentralized audit trails allow for real-time verification and total tabulation transparency across national boundaries.</p>
                        </div>
                     </div>
                  </div>

                  <div className="module-card animate-on-scroll">
                     <div className="m-card-header">
                        <div className="m-index">CRYPT_CORE / 02</div>
                        <div className="m-tag secure">ENCRYPTED</div>
                     </div>
                     <div className="m-card-body">
                        <div className="m-icon-box gold"><Lock /></div>
                        <div className="m-text">
                           <h3>Encapsulation Protocol</h3>
                           <p>Military-grade AES-256 GCM encryption protects your ballot from the device to the ledger with zero-exposure keys.</p>
                        </div>
                     </div>
                  </div>

                  <div className="module-card animate-on-scroll">
                     <div className="m-card-header">
                        <div className="m-index">BIO_VERIFY / 03</div>
                        <div className="m-tag verified">VERIFIED</div>
                     </div>
                     <div className="m-card-body">
                        <div className="m-icon-box blue"><VerifiedUser /></div>
                        <div className="m-text">
                           <h3>Identity Vault</h3>
                           <p>Biometric-secured digital identity verification ensures one-person-one-vote integrity without local data storage.</p>
                        </div>
                     </div>
                  </div>

                  <div className="module-card animate-on-scroll">
                     <div className="m-card-header">
                        <div className="m-index">CORE_CONTINUITY / 04</div>
                        <div className="m-tag alert">ACTIVE</div>
                     </div>
                     <div className="m-card-body">
                        <div className="m-icon-box"><Shield /></div>
                        <div className="m-text">
                           <h3>Zero-Fail Redundancy</h3>
                           <p>High-availability architecture ensures the system remains operational under national-scale load with 100% uptime.</p>
                        </div>
                     </div>
                  </div>
               </div>
            </div>
         </section>

     

         <section className="fortress-ticker">
            <div className="container">
               <div className="ticker-grid">
                  <div className="ticker-stat-card">
                     <div className="stat-icon"><Language /></div>
                     <div className="stat-content">
                        <label>Live Ledger</label>
                        <strong>SYNCHRONIZED</strong>
                     </div>
                  </div>
                  <div className="ticker-stat-card">
                     <div className="stat-icon"><Group /></div>
                     <div className="stat-content">
                        <label>Sovereign Voters</label>
                        <strong>{voterCount.toLocaleString()}</strong>
                     </div>
                  </div>
                  <div className="ticker-stat-card">
                     <div className="stat-icon"><VerifiedUser /></div>
                     <div className="stat-content">
                        <label>System Integrity</label>
                        <strong>100% SECURE</strong>
                     </div>
                  </div>
                  <div className="ticker-stat-card">
                     <div className="stat-icon"><Security /></div>
                     <div className="stat-content">
                        <label>Threat Level</label>
                        <strong className="text-blue">STATIC: ZERO</strong>
                     </div>
                  </div>
               </div>
            </div>
         </section>

         {/* Fortress Narrative 2: Real-time Analytics (Reverse) */}
         {/* <section className="section-padding">
            <div className="container">
               <div className="fortress-zigzag reverse animate-on-scroll">
                  <div className="zigzag-f-text dossier">
                     <div className="f-narrative-header">
                        <div className="metadata-tag">[ NODE:02-ANALYTIC_HUB ]</div>
                        <div className="header-meta-row">
                           <div className="f-icon-circle gold small"><Shield /></div>
                           <div className="f-subtitle text-gold">Integrity Monitoring</div>
                        </div>
                     </div>

                     <h3>Live Network Verification</h3>
                     <p>Independent observers can monitor the real-time health of the election network, ensuring that every precinct and portal is performing within verified security parameters.</p>
                     
                     <div className="f-technical-dossier">
                        <div className="f-stat-bar">
                           <div className="f-stat-info"><span>Network Consensus</span> <strong>99.9%</strong></div>
                           <div className="f-bar-bg"><div className="f-bar-fill" style={{ width: '99.9%' }}></div></div>
                           <div className="precison-metadata">
                              [ SYSTEM_HEALTH: OPTIMAL ] // [ VERIFICATION_NODES: 4096 ]
                           </div>
                        </div>
                        <ul className="fortress-specs">
                           <li>
                              <span className="spec-label">Audit Cycle</span>
                              <span className="spec-value">Continuous <div className="spec-status"></div></span>
                           </li>
                           <li>
                              <span className="spec-label">Distribution</span>
                              <span className="spec-value">Symmetric <div className="spec-status"></div></span>
                           </li>
                        </ul>
                     </div>
                  </div>
                  <div className="zigzag-f-image">
                     <div className="f-dashboard-visual">
                        <div className="dash-image-stack gold-frame">
                           <div className="frame-glow"></div>
                           <img src={heroImg} alt="Real-time Analytics Visual" className="ai-img-fort-gold stack-1" />
                           <div className="security-scan-line gold"></div>
                           <div className="precision-coords">UPTIME: 99.999%</div>
                        </div>
                     </div>
                  </div>
               </div>
            </div>
         </section> */}

         {/* Advanced Action Section */}
         <section className="fortress-cta">
            <div className="container">
               <div className="cta-box-fortress shadow-neon animate-on-scroll">
                  <div className="cta-frame-corner tc"></div>
                  <div className="cta-frame-corner tr"></div>
                  <div className="cta-frame-corner bl"></div>
                  <div className="cta-frame-corner br"></div>
                  
                  <div className="cta-content">
                     <h2>Secure the future <br />of democracy.</h2>
                     <p>Join the nations building their fundamental infrastructure on VOTECORE.</p>
                  </div>
                  <div className="cta-btns">
                     <Link to="/login">   
                     <button className="btn-fortress-cta">
                        <Lock style={{fontSize: '1.2rem'}} /> Request Operational Audit
                     </button>
                     </Link>
                  </div>
               </div>
            </div>
         </section>
      </div>
   );
};

export default LandingPage;
