import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Vote, 
  Clock, 
  CheckCircle, 
  AlertCircle,
  ArrowRight,
  TrendingUp,
  Activity
} from 'lucide-react';
import { getAllElections } from '../../api/electionApi';
import { getMyVoteCount } from '../../api/voteApi';
import './VoterDashboard.css';

const VoterDashboard = () => {
  const navigate = useNavigate();
  const [elections, setElections] = useState([]);
  const [voteCount, setVoteCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const voterData = JSON.parse(localStorage.getItem('userProfile') || '{}');

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [electionsData, voteData] = await Promise.all([
          getAllElections(),
          getMyVoteCount()
        ]);
        setElections(electionsData);
        setVoteCount(voteData.count);
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboardData();
  }, []);

  const activeElections = elections.filter(e => {
    const today = new Date().toLocaleDateString('en-CA'); // YYYY-MM-DD
    const pollingDate = new Date(e.pollingDate).toLocaleDateString('en-CA');
    return today === pollingDate;
  });

  const stats = [
    { label: 'Live Sessions', value: activeElections.length, icon: <Activity />, color: '#ef4444' },
    { label: 'Total Elections', value: elections.length, icon: <Clock />, color: '#8b5cf6' },
    { label: 'Votes Cast', value: voteCount, icon: <CheckCircle />, color: '#10b981' },
  ];

  return (
    <div className="voter-dashboard">
      <header className="dashboard-header">
        <div className="welcome-text">
          <h1>Sovereign Welcome, {voterData.name}</h1>
          <p>Institutional identity verified. Monitoring live electoral sessions.</p>
        </div>
        <div className="current-date">
          <Clock size={18} />
          <span>{new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
        </div>
      </header>

      <div className="stats-grid">
        {stats.map((stat, index) => (
          <div key={index} className="stat-card">
            <div className="stat-icon" style={{ backgroundColor: `${stat.color}15`, color: stat.color }}>
              {stat.icon}
            </div>
            <div className="stat-info">
              <h3>{stat.value}</h3>
              <p>{stat.label}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="dashboard-main-grid">
        <section className="featured-section">
          <div className="section-header">
            <div className="title-with-pulse">
              <h2>Live Electoral Sessions</h2>
              {activeElections.length > 0 && <span className="live-pulse"></span>}
            </div>
            <button className="view-all-btn" onClick={() => navigate('/voter/elections')}>
              View All <ArrowRight size={16} />
            </button>
          </div>

          <div className="active-elections-list">
            {loading ? (
              <div className="loading-state">Synchronizing Sovereign Ledger...</div>
            ) : activeElections.length > 0 ? (
              activeElections.slice(0, 3).map((election) => (
                <div key={election._id} className="election-mini-card">
                  <div className="election-indicator-live">LIVE</div>
                  <div className="election-details">
                    <h4>{election.title}</h4>
                    <span className="election-type">{election.type}</span>
                  </div>
                  <button 
                    className="vote-now-btn"
                    onClick={() => navigate(`/voter/elections`)}
                  >
                    Enter Session
                  </button>
                </div>
              ))
            ) : (
              <div className="empty-state">
                <AlertCircle size={40} />
                <p>No live sessions active for today's date.</p>
                <small>Check the electoral calendar for upcoming sessions.</small>
              </div>
            )}
          </div>
        </section>

        <section className="quick-actions">
          <h2>Quick Access</h2>
          <div className="actions-grid">
            <div className="action-card" onClick={() => navigate('/voter/profile')}>
              <div className="action-icon"><CheckCircle /></div>
              <span>Identity Node</span>
            </div>
            <div className="action-card" onClick={() => navigate('/voter/results')}>
              <div className="action-icon"><TrendingUp /></div>
              <span>Live Results</span>
            </div>
          </div>
          
          <div className="voter-notice">
            <Activity size={20} className="notice-pulse" />
            <div>
              <strong>Institutional Advisory</strong>
              <p>Your session is encrypted. Ensure you are in a secure environment before entering a live ballot.</p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default VoterDashboard;
