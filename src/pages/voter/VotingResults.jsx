import React, { useEffect, useState } from 'react';
import { BarChart3, TrendingUp, Users, Award, Loader2, AlertCircle } from 'lucide-react';
import { getAllElections } from '../../api/electionApi';
import { getElectionResults } from '../../api/voteApi';
import './VotingResults.css';

const VotingResults = () => {
  const [elections, setElections] = useState([]);
  const [selectedElection, setSelectedElection] = useState(null);
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [resultsLoading, setResultsLoading] = useState(false);

  useEffect(() => {
    const fetchElections = async () => {
      try {
        const data = await getAllElections();
        setElections(data);
        console.log(data);
        
        if (data.length > 0) {
          const completed = data.find(e => new Date() > new Date(e.endTime)) || data[0];
          setSelectedElection(completed);
        }
      } catch (error) {
        console.error('Error fetching elections:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchElections();
  }, []);

  const isViewEnabled = (election) => {
    if (!election) return false;
    const today = new Date().toISOString().split('T')[0];
    const declarationDate = new Date(election.resultDeclarationDate || election.resultDate).toISOString().split('T')[0];
    return today === declarationDate;
  };

  const handleRefresh = async () => {
    setLoading(true);
    try {
      const data = await getAllElections();
      setElections(data);
      console.log(data);
      
      if (selectedElection) {
        setSelectedElection(data.find(e => e._id === selectedElection._id));
      }
    } catch (error) {
      console.error('Refresh error:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const fetchResults = async () => {
      if (!selectedElection) return;
      setResultsLoading(true);
      try {
        const data = await getElectionResults(selectedElection._id);
        setResults(data);
        console.log(data);
        
      } catch (error) {
        console.error('Error fetching results:', error);
      } finally {
        setResultsLoading(false);
      }
    };
    fetchResults();
  }, [selectedElection]);

  const totalVotes = results.reduce((acc, curr) => acc + curr.voteCount, 0);

  if (loading) {
    return (
      <div className="results-loading">
        <Loader2 className="animate-spin" size={48} />
        <p>Synchronizing Institutional Intelligence...</p>
      </div>
    );
  }

  return (
    <div className="voting-results-page">
      <header className="results-header">
        <div className="title-area">
          <h1>Electoral Intelligence Center</h1>
          <p>Real-time data visualization of sovereign electoral outcomes.</p>
        </div>

        <div className="election-selector">
          <label>Select Session Corridor:</label>
          <select 
            value={selectedElection?._id || ''} 
            onChange={(e) => {
              const selected = elections.find(ele => ele._id === e.target.value);
              setSelectedElection(selected);
            }}
          >
            <option value="" disabled>-- Select Electoral Session --</option>
            {elections.map(election => (
              <option key={election._id} value={election._id}>
                {election.electionName} ({election.electionYear}) - {election.type}
              </option>
            ))}
          </select>
        </div>
      </header>

      {selectedElection && (
        <div className="results-container">
          {!selectedElection.isResultPublished ? (
            <div className="results-pending-state" style={{ 
              display: 'flex', 
              flexDirection: 'column', 
              alignItems: 'center', 
              justifyContent: 'center', 
              padding: '5rem 2rem',
              background: 'white',
              borderRadius: '24px',
              border: '1px solid #f1f5f9',
              marginTop: '2rem',
              textAlign: 'center',
              boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.05)'
            }}>
              <div style={{ 
                width: '80px', 
                height: '80px', 
                background: '#f8fafc', 
                borderRadius: '20px', 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center',
                marginBottom: '2rem',
                color: isViewEnabled(selectedElection) ? 'var(--primary-color)' : '#94a3b8'
              }}>
                <Loader2 className={isViewEnabled(selectedElection) ? "animate-spin" : ""} size={40} />
              </div>
              
              <h2 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '1rem', color: 'var(--text-main)' }}>
                {isViewEnabled(selectedElection) ? 'Results Are Being Finalized' : 'Results Not Yet Released'}
              </h2>
              
              <p style={{ maxWidth: '500px', color: 'var(--text-muted)', marginBottom: '2.5rem', lineHeight: '1.6' }}>
                {isViewEnabled(selectedElection) 
                  ? 'The institutional ledger is currently being synchronized for official publication. Please check back momentarily for the final verdict.' 
                  : `Official results for this electoral session are scheduled for release on ${new Date(selectedElection.resultDeclarationDate || selectedElection.resultDate).toLocaleDateString()}.`}
              </p>

              <button 
                className={`view-results-btn ${!isViewEnabled(selectedElection) ? 'disabled' : ''}`}
                disabled={!isViewEnabled(selectedElection)}
                onClick={handleRefresh}
                style={{
                  padding: '1rem 2.5rem',
                  borderRadius: '12px',
                  border: 'none',
                  background: isViewEnabled(selectedElection) ? 'var(--primary-color)' : '#e2e8f0',
                  color: isViewEnabled(selectedElection) ? 'white' : '#94a3b8',
                  fontWeight: 700,
                  cursor: isViewEnabled(selectedElection) ? 'pointer' : 'not-allowed',
                  transition: '0.3s'
                }}
              >
                {isViewEnabled(selectedElection) ? 'VIEW OFFICIAL RESULTS' : 'RESULTS UNAVAILABLE'}
              </button>

              {!isViewEnabled(selectedElection) && (
                <small style={{ marginTop: '1.5rem', color: '#94a3b8', fontWeight: 600 }}>
                  * Protocol Lock: Access will be granted on the scheduled declaration date.
                </small>
              )}
            </div>
          ) : (
            <>
              <div className="results-summary-cards">
                <div className="summary-card">
                  <div className="card-icon"><Users /></div>
                  <div className="card-data">
                    <h3>{totalVotes}</h3>
                    <p>Total Ballots Processed</p>
                  </div>
                </div>
                <div className="summary-card">
                  <div className="card-icon"><TrendingUp /></div>
                  <div className="card-data">
                    <h3>{results.length}</h3>
                    <p>Authorized Candidates</p>
                  </div>
                </div>
                <div className="summary-card">
                  <div className="card-icon"><Award /></div>
                  <div className="card-data">
                    <h3>{results[0]?.name || 'N/A'}</h3>
                    <p>Leading Protocol</p>
                  </div>
                </div>
              </div>

              <div className="main-results-area">
                <section className="visualization-section">
                  <div className="section-header">
                    <h2><BarChart3 size={20} /> Vote Distribution</h2>
                    <span className="live-badge">Live Intelligence</span>
                  </div>

                  {resultsLoading ? (
                    <div className="inner-loading">
                      <Loader2 className="animate-spin" />
                      <span>Processing ledger data...</span>
                    </div>
                  ) : results.length > 0 ? (
                    <div className="results-list">
                      {results.map((candidate, index) => {
                        const percentage = totalVotes > 0 ? ((candidate.voteCount / totalVotes) * 100).toFixed(1) : 0;
                        return (
                          <div key={candidate.candidateId} className="result-item">
                            <div className="result-info">
                              {/* Rank Badge */}
                              <div className="candidate-rank">#{index + 1}</div>

                              {/* Profile Image */}
                              <div className="candidate-avatar" style={{
                                width: '46px',
                                height: '46px',
                                borderRadius: '12px',
                                overflow: 'hidden',
                                flexShrink: 0,
                                background: '#f1f5f9',
                                border: '2px solid #e2e8f0',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center'
                              }}>
                                {candidate.profileImage ? (
                                  <img
                                    src={`http://localhost:5000/${candidate.profileImage}`}
                                    alt={candidate.name}
                                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                  />
                                ) : (
                                  <span style={{ fontSize: '1.2rem', fontWeight: 700, color: '#94a3b8' }}>
                                    {candidate.name?.charAt(0).toUpperCase()}
                                  </span>
                                )}
                              </div>

                              {/* Name, Party & Division */}
                              <div className="candidate-details" style={{ flex: 1, minWidth: 0 }}>
                                <h4 style={{ marginBottom: '2px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                  {candidate.name}
                                </h4>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                                  <span style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--primary-color)', textTransform: 'uppercase' }}>
                                    {candidate.party || 'Independent'}
                                  </span>
                                  {candidate.segmentName && (
                                    <>
                                      <span style={{ color: '#cbd5e1', fontSize: '0.65rem' }}>•</span>
                                      <span style={{ fontSize: '0.7rem', fontWeight: 600, color: '#64748b' }}>
                                        {candidate.segmentName}
                                      </span>
                                    </>
                                  )}
                                  {candidate.divisionName && candidate.divisionName !== candidate.segmentName && (
                                    <>
                                      <span style={{ color: '#cbd5e1', fontSize: '0.65rem' }}>•</span>
                                      <span style={{ fontSize: '0.7rem', fontWeight: 600, color: '#64748b' }}>
                                        {candidate.divisionName}
                                      </span>
                                    </>
                                  )}
                                </div>
                              </div>

                              {/* Vote Count & Percentage */}
                              <div className="vote-stats" style={{ textAlign: 'right', flexShrink: 0 }}>
                                <span className="count" style={{ display: 'block' }}>{candidate.voteCount} Votes</span>
                                <span className="percent">{percentage}%</span>
                              </div>
                            </div>
                            <div className="progress-bar-container">
                              <div 
                                className="progress-bar" 
                                style={{ width: `${percentage}%`, backgroundColor: index === 0 ? 'var(--primary-color)' : '#94a3b8' }}
                              ></div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="empty-results">
                      <AlertCircle size={40} />
                      <p>No votes have been recorded for this session yet.</p>
                    </div>
                  )}
                </section>

                <section className="winner-prediction">
                  <h2>Protocol Status</h2>
                  <div className="status-indicator">
                    {new Date() > new Date(selectedElection.endTime) ? (
                      <div className="final-status">
                        <Award size={48} className="winner-icon" />
                        <h3>Electoral Process Concluded</h3>
                        <p>The institutional ledger has been finalized. <strong>{results[0]?.name}</strong> is the authorized representative for this segment.</p>
                      </div>
                    ) : (
                      <div className="live-status">
                        <TrendingUp size={48} className="live-icon" />
                        <h3>Session In Progress</h3>
                        <p>Results are being updated in real-time as sovereign ballots are cast. Final verification pending session closure.</p>
                      </div>
                    )}
                  </div>
                </section>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
};

export default VotingResults;
