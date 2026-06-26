import React, { useState, useEffect } from 'react';
import { Mail, MessageSquare, CheckCircle, Clock, Trash2, Search, Filter, Eye, Activity, Inbox, ShieldAlert } from 'lucide-react';
import toast from 'react-hot-toast';
import { getAllContactMessages, markMessageAsRead } from '../../api/contactApi';
import './AdminCommon.css';

const InquiryManagement = () => {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); 
  const [selectedMessage, setSelectedMessage] = useState(null);

  useEffect(() => {
    fetchMessages();
  }, []);

  const fetchMessages = async () => {
    try {
      const data = await getAllContactMessages();
      setMessages(data);
    } catch (error) {
      toast.error('Failed to sync institutional support ledger.');
    } finally {
      setLoading(false);
    }
  };

  const handleMarkAsRead = async (id) => {
    try {
      await markMessageAsRead(id);
      toast.success('Inquiry synchronized as READ.');
      fetchMessages();
      if (selectedMessage?._id === id) {
        setSelectedMessage({ ...selectedMessage, status: 'read' });
      }
    } catch (error) {
      toast.error('Protocol Update Failure.');
    }
  };

  const handleDirectReply = (email, subject) => {
    const mailtoLink = `mailto:${email}?subject=Re: ${subject}`;
    window.location.href = mailtoLink;
  };

  const filteredMessages = messages.filter(msg => {
    if (filter === 'all') return true;
    return msg.status === filter;
  });

  const unreadCount = messages.filter(m => m.status === 'unread').length;

  return (
    <div className="registry-container">
      <header className="registry-header">
        <div className="registry-header-text">
          <h2>Support <span>Intelligence.</span></h2>
          <p>Monitor and resolve institutional support tickets and voter inquiries from the global support corridor.</p>
        </div>
        
        <div className="intelligence-stats-grid">
          <div className="intel-stat-card">
            <div className="stat-icon-box">
              <Inbox size={20} />
            </div>
            <div className="stat-data">
              <span className="stat-value">{messages.length}</span>
              <span className="stat-label">Total Inquiries</span>
            </div>
          </div>
          <div className="intel-stat-card warning">
            <div className="stat-icon-box">
              <Activity size={20} />
            </div>
            <div className="stat-data">
              <span className="stat-value">{unreadCount}</span>
              <span className="stat-label">Pending Action</span>
            </div>
          </div>
        </div>
      </header>

      <div className="dashboard-matrix-sections animate-fade-up">
        {/* Messages List Module */}
        <div className="matrix-module inquiry-list-module">
          <header className="module-header">
            <div className="header-title-box">
              <div className="title-icon">
                <MessageSquare size={18} />
              </div>
              <h3>Support Ledger</h3>
            </div>
            
            <div className="intel-filter-segment">
              <button 
                className={`segment-btn ${filter === 'all' ? 'active' : ''}`}
                onClick={() => setFilter('all')}
              >All</button>
              <button 
                className={`segment-btn ${filter === 'unread' ? 'active' : ''}`}
                onClick={() => setFilter('unread')}
              >
                Unread {unreadCount > 0 && <span className="count-dot">{unreadCount}</span>}
              </button>
              <button 
                className={`segment-btn ${filter === 'read' ? 'active' : ''}`}
                onClick={() => setFilter('read')}
              >Resolved</button>
            </div>
          </header>

          <div className="module-content">
            {loading ? (
              <div className="intel-loading">
                <div className="pulse-dot"></div>
                <span>Synchronizing Support Corridor...</span>
              </div>
            ) : filteredMessages.length === 0 ? (
              <div className="intel-empty">
                <ShieldAlert size={48} />
                <p>No inquiries found in this sector.</p>
              </div>
            ) : (
              <div className="intel-message-scroll">
                {filteredMessages.map((msg) => (
                  <div 
                    key={msg._id} 
                    className={`intel-msg-card ${msg.status === 'unread' ? 'unread' : ''} ${selectedMessage?._id === msg._id ? 'selected' : ''}`}
                    onClick={() => setSelectedMessage(msg)}
                  >
                    <div className="card-top">
                      <div className="sender-chip">
                        <div className="sender-avatar">{msg.name.charAt(0)}</div>
                        <div className="sender-meta">
                          <span className="sender-name">{msg.name}</span>
                          <span className="sender-email">{msg.email}</span>
                        </div>
                      </div>
                      <div className="msg-date">
                        {new Date(msg.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                      </div>
                    </div>
                    
                    <h4 className="msg-title">{msg.subject}</h4>
                    <p className="msg-snippet">{msg.message.substring(0, 70)}...</p>
                    
                    <div className="card-bottom">
                      <span className={`intel-status-pill ${msg.status}`}>
                        {msg.status === 'unread' ? 'ACTION_REQUIRED' : 'RESOLVED'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Message Analysis Module */}
        <div className="matrix-module inquiry-detail-module">
          <header className="module-header">
            <div className="header-title-box">
              <div className="title-icon">
                <Eye size={18} />
              </div>
              <h3>Full Intelligence Analysis</h3>
            </div>
          </header>
          
          <div className="module-content">
            {selectedMessage ? (
              <div className="analysis-workspace animate-fade-in">
                <div className="workspace-header">
                  <div className="subject-block">
                    <span className="label-tag">SUBJECT_DECRYPTION</span>
                    <h2>{selectedMessage.subject}</h2>
                  </div>
                  <div className={`status-badge-large ${selectedMessage.status}`}>
                    {selectedMessage.status.toUpperCase()}
                  </div>
                </div>

                <div className="workspace-metadata">
                  <div className="meta-item">
                    <span className="meta-label">Origin Name</span>
                    <span className="meta-value">{selectedMessage.name}</span>
                  </div>
                  <div className="meta-item">
                    <span className="meta-label">Response Email</span>
                    <span className="meta-value">{selectedMessage.email}</span>
                  </div>
                  <div className="meta-item">
                    <span className="meta-label">Reception Time</span>
                    <span className="meta-value">{new Date(selectedMessage.createdAt).toLocaleString()}</span>
                  </div>
                </div>

                <div className="message-intelligence-box">
                  <span className="label-tag">MESSAGE_BODY</span>
                  <div className="message-content-area">
                    {selectedMessage.message}
                  </div>
                </div>

                <div className="analysis-actions">
                  {selectedMessage.status === 'unread' ? (
                    <button 
                      className="intel-action-btn resolve"
                      onClick={() => handleMarkAsRead(selectedMessage._id)}
                    >
                      <CheckCircle size={18} />
                      Mark as Read & Resolved
                    </button>
                  ) : (
                    <div className="archive-badge">
                      <CheckCircle size={18} />
                      THIS_INQUIRY_HAS_BEEN_RESOLVED
                    </div>
                  )}
                  <button 
                    className="intel-action-btn neutral"
                    onClick={() => handleDirectReply(selectedMessage.email, selectedMessage.subject)}
                  >
                    <Mail size={18} />
                    Direct Reply
                  </button>
                </div>
              </div>
            ) : (
              <div className="analysis-placeholder">
                <div className="placeholder-icon">
                  <Eye size={40} />
                </div>
                <h3>Operational Oversight Required</h3>
                <p>Select a transmission from the support ledger to initiate full data analysis and resolution protocols.</p>
              </div>
            )}
          </div>
        </div>
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        /* Intelligence Header Stats */
        .intelligence-stats-grid {
          display: flex;
          gap: 1.5rem;
        }
        .intel-stat-card {
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 16px;
          padding: 1rem 1.5rem;
          display: flex;
          align-items: center;
          gap: 1.25rem;
          min-width: 200px;
          transition: all 0.3s ease;
        }
        .stat-icon-box {
          width: 42px;
          height: 42px;
          background: rgba(59, 130, 246, 0.08);
          color: #3b82f6;
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .intel-stat-card.warning .stat-icon-box {
          background: rgba(245, 158, 11, 0.08);
          color: #f59e0b;
        }
        .stat-data {
          display: flex;
          flex-direction: column;
        }
        .stat-value {
          font-size: 1.25rem;
          font-weight: 800;
          color: #0f172a;
          line-height: 1;
        }
        .stat-label {
          font-size: 0.75rem;
          font-weight: 600;
          color: #64748b;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          margin-top: 4px;
        }

        /* Filter Segment */
        .intel-filter-segment {
          display: flex;
          background: #f1f5f9;
          padding: 4px;
          border-radius: 10px;
          gap: 2px;
        }
        .segment-btn {
          padding: 6px 14px;
          border: none;
          background: transparent;
          color: #64748b;
          font-size: 0.75rem;
          font-weight: 700;
          border-radius: 8px;
          cursor: pointer;
          transition: all 0.2s ease;
          display: flex;
          align-items: center;
          gap: 6px;
        }
        .segment-btn.active {
          background: #ffffff;
          color: #3b82f6;
          box-shadow: 0 2px 4px rgba(0,0,0,0.05);
        }
        .count-dot {
          background: #ef4444;
          color: white;
          font-size: 0.6rem;
          padding: 1px 5px;
          border-radius: 100px;
        }

        /* Message Scroll Area */
        .intel-message-scroll {
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
          max-height: 600px;
          overflow-y: auto;
          padding-right: 8px;
        }
        .intel-message-scroll::-webkit-scrollbar {
          width: 6px;
        }
        .intel-message-scroll::-webkit-scrollbar-thumb {
          background: #e2e8f0;
          border-radius: 10px;
        }

        .intel-msg-card {
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 16px;
          padding: 1.25rem;
          cursor: pointer;
          transition: all 0.2s ease;
        }
        .intel-msg-card:hover {
          border-color: #cbd5e1;
          transform: translateX(4px);
        }
        .intel-msg-card.selected {
          border-color: #3b82f6;
          background: rgba(59, 130, 246, 0.02);
          box-shadow: inset 4px 0 0 -1px #3b82f6;
        }
        .intel-msg-card.unread {
          background: rgba(59, 130, 246, 0.02);
        }
        .card-top {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 1rem;
        }
        .sender-chip {
          display: flex;
          align-items: center;
          gap: 0.75rem;
        }
        .sender-avatar {
          width: 32px;
          height: 32px;
          background: #f1f5f9;
          color: #475569;
          border-radius: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 800;
          font-size: 0.8rem;
        }
        .sender-meta {
          display: flex;
          flex-direction: column;
        }
        .sender-name {
          font-size: 0.85rem;
          font-weight: 700;
          color: #0f172a;
        }
        .sender-email {
          font-size: 0.7rem;
          color: #64748b;
        }
        .msg-date {
          font-size: 0.7rem;
          font-weight: 700;
          color: #94a3b8;
        }
        .msg-title {
          font-size: 0.9rem;
          font-weight: 800;
          color: #1e293b;
          margin-bottom: 0.4rem;
        }
        .msg-snippet {
          font-size: 0.8rem;
          color: #64748b;
          line-height: 1.5;
          margin-bottom: 1rem;
        }
        .intel-status-pill {
          font-size: 0.6rem;
          font-weight: 800;
          letter-spacing: 0.5px;
          padding: 3px 8px;
          border-radius: 6px;
        }
        .intel-status-pill.unread { background: #fee2e2; color: #ef4444; }
        .intel-status-pill.read { background: #dcfce7; color: #22c55e; }

        /* Analysis Workspace */
        .analysis-workspace {
          padding: 1rem;
        }
        .workspace-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 2rem;
        }
        .label-tag {
          display: block;
          font-size: 0.65rem;
          font-weight: 800;
          color: #3b82f6;
          letter-spacing: 1px;
          margin-bottom: 0.5rem;
        }
        .subject-block h2 {
          font-size: 1.75rem;
          font-weight: 900;
          color: #0f172a;
          line-height: 1.2;
        }
        .status-badge-large {
          font-size: 0.7rem;
          font-weight: 800;
          padding: 6px 12px;
          border-radius: 8px;
          background: #f1f5f9;
        }
        .status-badge-large.unread { color: #ef4444; background: #fee2e2; }
        .status-badge-large.read { color: #22c55e; background: #dcfce7; }

        .workspace-metadata {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
          gap: 1.5rem;
          padding: 1.5rem;
          background: #f8fafc;
          border-radius: 20px;
          border: 1px solid #f1f5f9;
          margin-bottom: 2rem;
          width: 100%;
        }
        .meta-item {
          display: flex;
          flex-direction: column;
          gap: 6px;
          min-width: 0; /* Prevents overflow */
        }
        .meta-label {
          font-size: 0.65rem;
          font-weight: 700;
          color: #94a3b8;
          text-transform: uppercase;
        }
        .meta-value {
          font-size: 0.85rem;
          font-weight: 700;
          color: #1e293b;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .message-intelligence-box {
          margin-bottom: 2rem;
        }

        .message-content-area {
          background: #ffffff;
          padding: 2rem;
          border-radius: 20px;
          border: 1px solid #e2e8f0;
          font-size: 1rem;
          line-height: 1.7;
          color: #334155;
          min-height: 180px;
          white-space: pre-wrap;
          word-break: break-word;
        }

        .analysis-actions {
          margin-top: 1rem;
          display: flex;
          gap: 1rem;
          flex-wrap: wrap;
        }
        .intel-action-btn {
          flex: 1;
          min-width: 160px;
          padding: 0.85rem 1.25rem;
          border-radius: 14px;
          border: none;
          font-weight: 700;
          font-size: 0.85rem;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.75rem;
          cursor: pointer;
          transition: all 0.2s ease;
        }
        .intel-action-btn.resolve {
          background: #0f172a;
          color: white;
        }
        .intel-action-btn.resolve:hover {
          background: #1e293b;
          transform: translateY(-2px);
        }
        .intel-action-btn.neutral {
          background: #f1f5f9;
          color: #475569;
        }
        .archive-badge {
          flex: 1;
          background: #f0fdf4;
          color: #15803d;
          border-radius: 14px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.75rem;
          font-weight: 800;
          font-size: 0.85rem;
          border: 1px solid #dcfce7;
        }

        /* Empty/Loading States */
        .analysis-placeholder {
          height: 100%;
          min-height: 500px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          text-align: center;
          padding: 3rem;
          color: #94a3b8;
          background: rgba(248, 250, 252, 0.3);
          border-radius: 24px;
        }
        .placeholder-icon {
          width: 90px;
          height: 90px;
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 30px;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 2rem;
          color: #cbd5e1;
          box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.02);
        }
        .analysis-placeholder h3 {
          font-size: 1.25rem;
          font-weight: 800;
          color: #1e293b;
          margin-bottom: 1rem;
        }
        .analysis-placeholder p {
          font-size: 0.95rem;
          max-width: 340px;
          line-height: 1.6;
          color: #64748b;
        }

        .intel-loading {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 1rem;
          padding: 4rem 2rem;
          color: #64748b;
          font-weight: 700;
          font-size: 0.85rem;
        }
        .intel-empty {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 5rem 2rem;
          color: #94a3b8;
          text-align: center;
          gap: 1.5rem;
        }
        .intel-empty svg {
          color: #e2e8f0;
          padding: 1.5rem;
          background: #f8fafc;
          border-radius: 24px;
        }
        .intel-empty p {
          font-size: 0.95rem;
          font-weight: 600;
          color: #64748b;
        }

        .pulse-dot {
          width: 12px;
          height: 12px;
          background: #3b82f6;
          border-radius: 50%;
          animation: pulse 1.5s infinite;
        }
        @keyframes pulse {
          0% { transform: scale(0.8); opacity: 0.5; box-shadow: 0 0 0 0 rgba(59, 130, 246, 0.4); }
          70% { transform: scale(1.2); opacity: 1; box-shadow: 0 0 0 10px rgba(59, 130, 246, 0); }
          100% { transform: scale(0.8); opacity: 0.5; box-shadow: 0 0 0 0 rgba(59, 130, 246, 0); }
        }

        @media (max-width: 1200px) {
          .intelligence-stats-grid { display: none; }
          .dashboard-matrix-sections { grid-template-columns: 1fr; }
          .inquiry-detail-module { display: none; } /* Hide detail panel on mobile if not in separate view */
        }
      `}} />
    </div>
  );
};

export default InquiryManagement;

