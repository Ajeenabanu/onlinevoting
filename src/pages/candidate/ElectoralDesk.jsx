import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Shield, 
  Activity, 
  Clock, 
  CheckCircle, 
  AlertCircle,
  ArrowRight,
  TrendingUp,
  Award,
  Vote as VoteIcon,
  Fingerprint,
  Zap
} from 'lucide-react';
import { getAllElections } from '../../api/electionApi';
import { getMyVoteCount } from '../../api/voteApi';
import { getMyApplications } from '../../api/participationApi';
import './ElectoralDesk.css';

const ElectoralDesk = () => {
  const navigate = useNavigate();
  const [elections, setElections] = useState([]);
  const [voteCount, setVoteCount] = useState(0);
  const [myApplications, setMyApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const candidateData = JSON.parse(localStorage.getItem('userProfile') || '{}');

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [electionsData, voteData, applicationsData] = await Promise.all([
          getAllElections(),
          getMyVoteCount(),
          getMyApplications()
        ]);
        setElections(electionsData);
        setVoteCount(voteData.count);
        setMyApplications(applicationsData);
      } catch (error) {
        console.error('Error fetching desk data:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboardData();
  }, []);

  const activeElections = elections.filter(e => {
    const now = new Date();
    
    // Priority 1: Check explicit status
    if (e.status === 'ongoing') return true;
    if (e.status === 'completed' || e.isResultPublished) return false;

    // Priority 2: Precise Time Window if provided
    if (e.startTime && e.endTime) {
        const start = new Date(e.startTime).getTime();
        const end = new Date(e.endTime).getTime();
        const currentTime = now.getTime();
        if (currentTime >= start && currentTime <= end) return true;
    }

    // Priority 3: Fallback to Date match (Today)
    const today = now.toLocaleDateString('en-CA');
    const pollingDate = e.pollingDate ? new Date(e.pollingDate).toLocaleDateString('en-CA') : null;
    const votingDate = e.votingDate ? new Date(e.votingDate).toLocaleDateString('en-CA') : null;
    
    return (today === pollingDate || today === votingDate);
  });

  const getStatusBadge = (election) => {
    const isContesting = myApplications.some(app => app.electionId?._id === election._id && app.applicationStatus === 'approved');
    if (isContesting) return <span className="desk-badge contesting">CONTESTING</span>;
    return <span className="desk-badge eligible">ELIGIBLE</span>;
  };


  return (
    <div className="electoral-desk">
      <header className="desk-header">
        <div className="desk-header-content">
          <div className="desk-title">
            <div className="institutional-logo">
              <Shield size={32} />
            </div>
            <div>
              <h1>Institutional Electoral Desk</h1>
              <p>Unified command center for sovereign candidacy and participation.</p>
            </div>
          </div>
          <div className="desk-identity">
            <div className="identity-status">
              <Fingerprint size={16} />
              <span>NODE_AUTHORIZED</span>
            </div>
            <div className="candidate-name">{candidateData.name}</div>
          </div>
        </div>
      </header>

      <div className="desk-grid">
        {/* LEFT COLUMN: ACTIVE SESSIONS */}
        <div className="desk-main">
          <section className="desk-section">
            <div className="section-header">
              <div className="header-title">
                <Zap size={20} className="pulse-icon" />
                <h2>Live Electoral Sessions</h2>
              </div>
              <div className="status-node-pill">
                <div className="pulse-node"></div>
                <span>{activeElections.length} COMMAND_NODES_LIVE</span>
              </div>
            </div>

            <div className="session-cards">
              {loading ? (
                <div className="desk-loading-state">
                  <div className="loading-ring"></div>
                  <span>Synchronizing Ledger Stream...</span>
                </div>
              ) : activeElections.length > 0 ? (
                activeElections.map((election) => (
                  <div key={election._id} className="desk-session-card">
                    <div className="card-top">
                      {getStatusBadge(election)}
                      <div className="session-clock">
                        <Clock size={14} />
                        <span>Closing in {Math.floor((new Date(election.endTime || new Date(election.pollingDate || election.votingDate).setHours(18, 0, 0, 0)) - new Date()) / 3600000)}h</span>
                      </div>
                    </div>
                    <div className="card-body">
                      <h3>{election.electionName || election.title}</h3>
                      <p>{election.description}</p>
                      <div className="card-meta">
                        <span>{election.type}</span>
                        <div className="meta-dot"></div>
                        <span>{election.state}</span>
                      </div>
                    </div>
                    <div className="card-actions">
                      <button 
                        className="desk-vote-btn"
                        onClick={() => navigate(`/candidate/cast-vote/${election._id}`)}
                      >
                        <VoteIcon size={18} />
                        Enter Voting Protocol
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <div className="desk-empty-professional">
                  <div className="empty-icon-box">
                    <Shield size={40} className="shield-pulse" />
                  </div>
                  <div className="empty-text-stack">
                    <h3>No Active Electoral Protocols</h3>
                    <p>The institutional ledger reports no live sessions requiring participation at this time. All nodes are currently in standby mode.</p>
                  </div>
                </div>
              )}
            </div>
          </section>

          {/* <section className="desk-section">
            <div className="section-header">
              <div className="header-title">
                <Activity size={20} />
                <h2>Recent Activity</h2>
              </div>
            </div>
            {/* <div className="activity-list">
                <div className="activity-item">
                    <div className="activity-dot"></div>
                    <div className="activity-content">
                        <strong>Identity Handshake Completed</strong>
                        <p>Candidate credentials verified via biometric node 0x72...</p>
                        <small>2 hours ago</small>
                    </div>
                </div>
                <div className="activity-item">
                    <div className="activity-dot"></div>
                    <div className="activity-content">
                        <strong>Protocol Synchronization</strong>
                        <p>Latest electoral metrics updated from central ledger.</p>
                        <small>System</small>
                    </div>
                </div>
            </div> */}
          {/* </section>  */}
        </div>

        {/* RIGHT COLUMN: STATS & ACTIONS */}
        <div className="desk-sidebar">
          <div className="desk-stat-card primary">
            <div className="stat-header">
              <Award size={20} />
              <span>Participation Status</span>
            </div>
            <div className="stat-value">{voteCount}</div>
            <div className="stat-label">Sovereign Votes Cast</div>
            <div className="stat-progress">
              <div className="progress-bar" style={{ width: '100%' }}></div>
            </div>
          </div>

          <div className="desk-action-cards">
            <div className="action-item" onClick={() => navigate('/candidate/results')}>
              <div className="action-icon blue"><TrendingUp size={20} /></div>
              <div className="action-info">
                <strong>Intelligence Results</strong>
                <p>Live visualization center</p>
              </div>
              <ArrowRight size={16} />
            </div>
            <div className="action-item" onClick={() => navigate('/candidate/profile')}>
              <div className="action-icon emerald"><CheckCircle size={20} /></div>
              <div className="action-info">
                <strong>Credential Node</strong>
                <p>Manage identification</p>
              </div>
              <ArrowRight size={16} />
            </div>
          </div>
{/* 
          <div className="institutional-notice">
            <Shield size={24} />
            <h3>Institutional Handshake</h3>
            <p>Every action in the Electoral Desk is cryptographically signed and immutable. Ensure your environment is secure.</p>
          </div> */}
        </div>
      </div>
    </div>
  );
};

export default ElectoralDesk;
