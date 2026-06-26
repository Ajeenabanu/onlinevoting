import React, { useState } from 'react';
import { Mail, MessageSquare, Send, User, ShieldCheck, Headphones, MapPin, Globe } from 'lucide-react';
import toast from 'react-hot-toast';
import { submitContactMessage } from '../../api/contactApi';
import './ContactUs.css';

const ContactUs = () => {
  const [formData, setFormData] = useState({
    name: JSON.parse(localStorage.getItem('userProfile') || '{}').name || '',
    email: JSON.parse(localStorage.getItem('userProfile') || '{}').email || '',
    subject: '',
    message: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await submitContactMessage(formData);
      toast.success('Institutional Support Ticket Dispatched Successfully.');
      setFormData({
        ...formData,
        subject: '',
        message: ''
      });
    } catch (error) {
      toast.error(error.message || 'Support Handshake Failure. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="contact-page-container">
      <header className="contact-header">
        <div className="header-badge">
          <ShieldCheck size={14} />
          <span>INSTITUTIONAL_SUPPORT_CORRIDOR</span>
        </div>
        <h1>Support & Intelligence</h1>
        <p>Direct communication channel with the sovereign electoral administration. All inquiries are encrypted and prioritized.</p>
      </header>

      <div className="contact-grid">
        {/* Info Cards */}
        <div className="info-cards-section">
          <div className="info-card animate-fade-in">
            <div className="card-icon-box">
              <Headphones size={24} />
            </div>
            <div className="card-text">
              <h3>Technical Assistance</h3>
              <p>24/7 technical oversight for voter registration and balloting issues.</p>
              <span className="contact-detail">support@election.gov</span>
            </div>
          </div>

          <div className="info-card animate-fade-in" style={{ animationDelay: '0.1s' }}>
            <div className="card-icon-box" style={{ background: 'var(--accent-emerald-soft)', color: 'var(--accent-emerald)' }}>
              <MapPin size={24} />
            </div>
            <div className="card-text">
              <h3>Sovereign Headquarters</h3>
              <p>Institutional Secretariat for National Electoral Process.</p>
              <span className="contact-detail">New Delhi, Central Vista</span>
            </div>
          </div>

          <div className="info-card animate-fade-in" style={{ animationDelay: '0.2s' }}>
            <div className="card-icon-box" style={{ background: 'var(--accent-purple-soft)', color: '#a855f7' }}>
              <Globe size={24} />
            </div>
            <div className="card-text">
              <h3>Regional Nodes</h3>
              <p>Communication with state-level electoral authorities.</p>
              <span className="contact-detail">Find your local regional office</span>
            </div>
          </div>
        </div>

        {/* Contact Form */}
        <div className="contact-form-module animate-slide-up">
          <div className="module-header">
            <div className="header-info">
              <MessageSquare size={20} />
              <h3>Dispatch Inquiry</h3>
            </div>
            <div className="status-dot"></div>
          </div>

          <form onSubmit={handleSubmit} className="contact-form">
            <div className="input-row">
              <div className="form-group">
                <label>Official Name</label>
                <div className="input-wrapper">
                  <User className="input-icon" size={18} />
                  <input type="text" name="name" value={formData.name} onChange={handleChange} placeholder="Full Legal Name" required />
                </div>
              </div>
              <div className="form-group">
                <label>Sovereign Email</label>
                <div className="input-wrapper">
                  <Mail className="input-icon" size={18} />
                  <input type="email" name="email" value={formData.email} onChange={handleChange} placeholder="registered@voter.node" required />
                </div>
              </div>
            </div>

            <div className="form-group">
              <label>Inquiry Subject</label>
              <input type="text" name="subject" value={formData.subject} onChange={handleChange} placeholder="Brief summary of your inquiry" required />
            </div>

            <div className="form-group">
              <label>Detailed Message</label>
              <textarea name="message" value={formData.message} onChange={handleChange} placeholder="Describe your inquiry or technical issue in detail..." required rows="5"></textarea>
            </div>

            <button type="submit" className="submit-btn" disabled={isSubmitting}>
              {isSubmitting ? (
                <>DISPATCHING_ENCRYPTED_TICKET...</>
              ) : (
                <>
                  <span>Dispatch To Ledger</span>
                  <Send size={18} />
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ContactUs;
