import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Vote, Calendar, MapPin, Search, Filter, AlertCircle, ChevronRight, Clock, ShieldCheck, Globe, Building2, Landmark } from 'lucide-react';
import { getAllElections } from '../../api/electionApi';
import './ActiveElections.css';

const ActiveElections = () => {
  const navigate = useNavigate();
  const [elections, setElections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const fetchElections = async () => {
      try {
        const data = await getAllElections();
        setElections(data);
      } catch (error) {
        console.error('Error fetching elections:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchElections();
  }, []);

  const filteredElections = elections.filter(e => 
    (e.title || e.electionName || '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatus = (election) => {
    const now = new Date();
    
    // Priority 1: Explicit completion flags
    if (election.isResultPublished) return 'completed';
    if (election.status === 'completed') return 'completed';
    if (election.status === 'ongoing') return 'active';

    // Priority 2: Precise Time Window if provided
    let start = election.startTime ? new Date(election.startTime) : null;
    let end = election.endTime ? new Date(election.endTime) : null;

    if (start && end) {
        const sTime = start.getTime();
        const eTime = end.getTime();
        const nTime = now.getTime();
        if (sTime !== eTime && nTime >= sTime && nTime <= eTime) return 'active';
    }

    // Priority 3: Fallback to Date match (Today)
    const today = now.toLocaleDateString('en-CA');
    const pollDate = election.pollingDate ? new Date(election.pollingDate).toLocaleDateString('en-CA') : null;
    const voteDate = election.votingDate ? new Date(election.votingDate).toLocaleDateString('en-CA') : null;

    if (today === pollDate || today === voteDate) return 'active';

    // Priority 4: Temporal windows
    if (start && now < start) return 'upcoming';
    if (end && now > end) return 'completed';
    
    return 'upcoming';
  };

  const getElectionIcon = (type) => {
    switch (type) {
      case 'Parliament': return <Globe size={20} />;
      case 'Assembly': return <Landmark size={20} />;
      case 'LocalBody': return <Building2 size={20} />;
      default: return <ShieldCheck size={20} />;
    }
  };

  return (
    <div className="active-elections-page">
      <header className="page-header">
        <div className="title-area">
          <h1>Institutional Registry</h1>
          <p>Explore and participate in sovereign electoral protocols across the jurisdiction.</p>
        </div>
        
        <div className="header-actions">
          <div className="search-bar">
            <Search size={18} />
            <input 
              type="text" 
              placeholder="Search by title or node..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <button className="filter-pill">
            <Filter size={18} />
            <span>Advanced Filters</span>
          </button>
        </div>
      </header>

      {loading ? (
        <div className="loading-grid">
          {[1, 2, 3, 4].map(i => <div key={i} className="skeleton-card"></div>)}
        </div>
      ) : filteredElections.length > 0 ? (
        <div className="elections-grid">
          {filteredElections.map((election) => {
            const status = getStatus(election);
            return (
              <div key={election._id} className={`election-card-new ${status}`}>
                <div className="card-accent"></div>
                <div className="card-top">
                  <div className="type-indicator">
                    {getElectionIcon(election.type)}
                    <span>{election.type}</span>
                  </div>
                  <div className={`status-tag ${status}`}>{status.toUpperCase()}</div>
                </div>
                
                <div className="card-content">
                  <h3>{election.title || election.electionName}</h3>
                  <p className="description">{election.description || 'Institutional protocol defined for sovereign choice.'}</p>
                  
                  <div className="meta-info">
                    <div className="info-item">
                      <Calendar size={14} />
                      <span>{election.startTime ? new Date(election.startTime).toLocaleDateString() : (election.votingDate ? new Date(election.votingDate).toLocaleDateString() : 'Date TBD')}</span>
                    </div>
                    <div className="info-item">
                      <Clock size={14} />
                      <span>{election.startTime ? new Date(election.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '09:00 AM'}</span>
                    </div>
                    <div className="info-item">
                      <MapPin size={14} />
                      <span>{election.location || election.state || 'National Territory'}</span>
                    </div>
                  </div>
                </div>

                <div className="card-actions">
                  {status === 'active' ? (
                    <button 
                      className="btn-vote"
                      onClick={() => navigate(`/voter/cast-vote/${election._id}`)}
                    >
                      <span>Participate Now</span>
                      <ChevronRight size={18} />
                    </button>
                  ) : status === 'completed' ? (
                    <button 
                      className="btn-results"
                      onClick={() => navigate('/voter/results')}
                    >
                      View Outcome
                    </button>
                  ) : (
                    <div className="btn-waiting">
                      <Clock size={16} />
                      <span>Awaiting Activation</span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="empty-registry">
          <div className="empty-icon">
            <AlertCircle size={48} />
          </div>
          <h3>No Active Protocols</h3>
          <p>No electoral sessions match your current search parameters.</p>
          <button className="reset-btn" onClick={() => setSearchTerm('')}>Clear Registry Filter</button>
        </div>
      )}
    </div>
  );
};

export default ActiveElections;
