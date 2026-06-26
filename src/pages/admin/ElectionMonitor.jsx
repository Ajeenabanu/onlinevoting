import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { getAllElections, publishElectionResult } from '../../api/electionApi';
import { getCompetitors } from '../../api/participationApi';
import { getElectionResults } from '../../api/voteApi';
import './AdminCommon.css';
import Public from '@mui/icons-material/Public';
import Gavel from '@mui/icons-material/Gavel';
import Domain from '@mui/icons-material/Domain';
import EventAvailable from '@mui/icons-material/EventAvailable';
import LocationCity from '@mui/icons-material/LocationCity';
import Analytics from '@mui/icons-material/Analytics';
import Close from '@mui/icons-material/Close';
import Checklist from '@mui/icons-material/Checklist';

const ElectionMonitor = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [elections, setElections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedElection, setSelectedElection] = useState(null);
  const [selectedDivision, setSelectedDivision] = useState(null);
  const [divisionCandidates, setDivisionCandidates] = useState([]);
  const [divisionResults, setDivisionResults] = useState([]);
  const [loadingContenders, setLoadingContenders] = useState(false);
  const [publishing, setPublishing] = useState(false);

  const getSubUnits = (election) => {
    if (!election) return [];
    // For Parliament, try constituencies first, then fallback to assembly segments or divisions
    if (election.type === 'Parliament') {
      return election.constituencies || election.assemblySegments || election.divisions || [];
    }
    // For others (Assembly/LocalBody), check divisions then assemblySegments
    return election.divisions || election.assemblySegments || [];
  };

  const getDocUrl = (path) => path ? `http://localhost:5000/${path}` : null;

  useEffect(() => {
    const fetchData = async () => {
      try {
        const data = await getAllElections();
        setElections(data);
      } catch (err) {
        console.error('Ledger Sync Error:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const getStatus = (election) => {
    const now = new Date();
    const pollingDate = new Date(election.pollingDate || election.votingDate);
    
    if (now < new Date(election.nominationStartDate)) return { label: 'Scheduled', color: '#f59e0b' };
    if (now >= pollingDate && now <= new Date(pollingDate.getTime() + 86400000)) return { label: 'Live Broadcast', color: 'var(--accent-emerald)' };
    if (now > pollingDate) return { label: 'Completed Audit', color: 'var(--text-muted)' };
    return { label: 'Leger Locked', color: 'var(--accent-blue)' };
  };

  const getIcon = (type) => {
    switch(type) {
      case 'Parliament': return <Public sx={{ fontSize: '1.2rem' }} />;
      case 'Assembly': return <Gavel sx={{ fontSize: '1.2rem' }} />;
      case 'LocalBody': return <Domain sx={{ fontSize: '1.2rem' }} />;
      default: return <Analytics />;
    }
  };

  const handleSelectDivision = async (div) => {
    setSelectedDivision(div);
    setLoadingContenders(true);
    try {
      const params = {
        electionId: selectedElection._id,
        segmentCode: div.code || div.number,
        divisionName: div.name,
        segmentName: div.name
      };
      
      const [contenders, results] = await Promise.all([
        getCompetitors(params),
        getElectionResults(selectedElection._id, params)
      ]);
      
      const candidatesList = Array.isArray(contenders) ? contenders : (contenders.candidates || []);
      setDivisionCandidates(candidatesList);
      setDivisionResults(results);
    } catch (err) {
      console.error('Audit Failure:', err);
    } finally {
      setLoadingContenders(false);
    }
  };

  const handlePublishResult = async () => {
    if (!selectedElection) return;
    setPublishing(true);
    try {
      await publishElectionResult(selectedElection._id);
      // Refresh elections list
      const data = await getAllElections();
      setElections(data);
      setSelectedElection(data.find(e => e._id === selectedElection._id));
      toast.success('Results have been officially published.');
    } catch (err) {
      console.error('Publication Failure:', err);
      toast.error('Failed to publish results: ' + (err.message || 'Unknown error'));
    } finally {
      setPublishing(false);
    }
  };

  const isPublishingAllowed = (election) => {
    if (!election) return false;
    const today = new Date().toISOString().split('T')[0];
    const declarationDate = new Date(election.resultDeclarationDate || election.resultDate).toISOString().split('T')[0];
    return today === declarationDate;
  };

  const filteredElections = elections.filter(e => 
    e.electionName?.toLowerCase().includes(searchTerm.toLowerCase()) || 
    e.id?.toLowerCase().includes(searchTerm.toLowerCase())
  );
  return (
    <div className="registry-container">
      <header className="registry-header">
        <div className="registry-header-text">
          <h2>Election <span>Monitor.</span></h2>
          <p>Global oversight of institutional electoral sessions. Monitor participation thresholds and chronological synchronization status.</p>
        </div>
      </header>

      <div className="registry-data-module">
        <div className="rdm-command-bar">
          <div className="rdm-title">
            <div className="rdm-live-dot" style={{ animation: 'pulse 2s infinite' }}></div>
            <h3>Oversight Stream</h3>
          </div>
          
          <div className="command-search-wrapper">
            <div className="search-icon-stub">🔍</div>
            <input 
              type="text" 
              className="command-search-input" 
              placeholder="Search session name or ID..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="rdm-meta">
            <small>Sessions: {filteredElections.length} / Global</small>
          </div>
        </div>

        <div className="registry-table-wrapper">
          {loading ? (
            <div className="state-loading">SYNCHRONIZING LEDGER...</div>
          ) : (
            <table className="registry-ledger">
              <thead>
                <tr>
                  <th>Jurisdiction</th>
                  <th>Session Title</th>
                  <th>Institutional Metrics</th>
                  <th>Status Threshold</th>
                  <th>Oversight</th>
                </tr>
              </thead>
              <tbody>
                {filteredElections.map((election) => {
                  const status = getStatus(election);
                  return (
                    <tr key={election._id}>
                      <td className="cell-node-id" style={{ color: 'var(--accent-blue)', fontWeight: 700 }}>
                        {election.type === 'LocalBody' ? 'LOCAL' : election.type === 'Assembly' ? 'STATE' : 'NATL'}
                      </td>
                      <td className="cell-citizen">
                        <div className="citizen-avatar" style={{ background: '#f8fafc', color: 'var(--text-main)', border: '1px solid #e2e8f0' }}>
                          {getIcon(election.type)}
                        </div>
                        <div className="citizen-meta">
                          <strong>{election.electionName}</strong>
                          <small>{election.state}, {election.country}</small>
                        </div>
                      </td>
                      <td style={{ color: 'var(--text-main)', fontFamily: 'JetBrains Mono', fontSize: '0.85rem' }}>
                        {election.wardCount || election.totalBoothCount || 0} <span style={{ color: 'var(--text-muted)', fontSize: '0.65rem' }}>UNITS</span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: status.color }}></div>
                          <span style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', color: status.color }}>
                            {status.label}
                          </span>
                        </div>
                      </td>
                      <td>
                        <button className="btn-view-details" onClick={() => {
                          setSelectedElection(election);
                          setSelectedDivision(null);
                          setDivisionCandidates([]);
                          setDivisionResults([]);
                          getElectionResults(election._id).then(res => setDivisionResults(res));
                        }}>
                          Oversight HUD
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* OVERSIGHT HUD MODAL */}
      {selectedElection && (
        <div className="inspection-modal-overlay">
          <div className="inspection-modal-content" style={{ maxWidth: '1100px' }}>
            <header className="inspection-modal-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <div className="citizen-avatar" style={{ background: 'var(--text-main)', color: 'white' }}>
                  {getIcon(selectedElection.type)}
                </div>
                <div>
                  <h3 style={{ margin: 0, fontSize: '1rem' }}>{selectedElection.electionName}</h3>
                  <small style={{ color: 'var(--text-muted)', fontSize: '0.7rem' }}>SESSION_ID: {selectedElection._id}</small>
                </div>
              </div>
              <button className="inspection-close-btn" onClick={() => setSelectedElection(null)}>
                <Close />
              </button>
            </header>

            <div className="doc-viewer-frame" style={{ background: 'white', display: 'block', padding: '2.5rem' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '3rem' }}>
                
                {/* LEFT COLUMN: GEOGRAPHY & METRICS */}
                <div>
                  <div style={{ marginBottom: '2.5rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem' }}>
                      <LocationCity style={{ color: 'var(--accent-blue)', fontSize: '1.2rem' }} />
                      <h4 style={{ fontSize: '0.8rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '1px' }}>Institutional Jurisdiction</h4>
                    </div>
                    <div className="dossier-grid" style={{ gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                      <div className="dossier-item">
                        <label>State Authority</label>
                        <span>{selectedElection.state}</span>
                      </div>
                      <div className="dossier-item">
                        <label>Regional District</label>
                        <span>{selectedElection.district}</span>
                      </div>
                      <div className="dossier-item">
                        <label>Level / Type</label>
                        <span>{selectedElection.type} Election</span>
                      </div>
                      <div className="dossier-item">
                        <label>Constituency Code</label>
                        <span style={{ color: 'var(--accent-blue)' }}>{selectedElection.constituencyCode || 'N/A'}</span>
                      </div>
                    </div>
                  </div>

                  <div style={{ marginBottom: '2.5rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem' }}>
                      <Analytics style={{ color: '#f59e0b', fontSize: '1.2rem' }} />
                      <h4 style={{ fontSize: '0.8rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '1px' }}>Session Metrics</h4>
                    </div>
                    <div className="dossier-grid" style={{ gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                      <div className="dossier-item">
                        <label>{selectedElection.type === 'LocalBody' ? 'Total Ward Count' : 'Total Booths'}</label>
                        <span>{selectedElection.wardCount || selectedElection.totalBoothCount || 0} Units</span>
                      </div>
                      <div className="dossier-item">
                        <label>Sub-Territory Status</label>
                        <span>{selectedElection.divisions?.length || 0} Initialized</span>
                      </div>
                    </div>
                  </div>

                  <div>
                     <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem' }}>
                        <Checklist style={{ color: 'var(--accent-emerald)', fontSize: '1.2rem' }} />
                        <h4 style={{ fontSize: '0.8rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '1px' }}>Territory Ledger (Wards/Constituencies)</h4>
                      </div>
                      <div style={{ maxHeight: '250px', overflowY: 'auto', border: '1px solid #f1f5f9', borderRadius: '12px', padding: '1rem' }}>
                        {getSubUnits(selectedElection).length > 0 ? (
                           <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                              {getSubUnits(selectedElection).map(div => (
                                <div 
                                  key={div._id} 
                                  onClick={() => handleSelectDivision(div)}
                                  style={{ 
                                    padding: '0.6rem', 
                                    background: selectedDivision?._id === div._id ? '#eff6ff' : '#f8fafc', 
                                    borderRadius: '8px', 
                                    fontSize: '0.8rem', 
                                    display: 'flex', 
                                    justifyContent: 'space-between', 
                                    alignItems: 'center',
                                    cursor: 'pointer',
                                    border: selectedDivision?._id === div._id ? '1px solid var(--accent-blue)' : '1px solid transparent',
                                    transition: '0.2s'
                                  }}>
                                   <strong style={{ color: selectedDivision?._id === div._id ? 'var(--accent-blue)' : 'var(--text-main)' }}>{div.name}</strong>
                                   <span style={{ fontSize: '0.6rem', color: 'var(--accent-emerald)', fontWeight: 700 }}>AUDIT_READY</span>
                                </div>
                              ))}
                           </div>
                        ) : (
                          <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>No sub-territories identified for this protocol scale.</p>
                        )}
                      </div>
                  </div>
                  
                  {!selectedDivision && (
                    <div style={{ marginTop: '2.5rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem' }}>
                        <Analytics style={{ color: '#f59e0b', fontSize: '1.2rem' }} />
                        <h4 style={{ fontSize: '0.8rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '1px' }}>Global Session Results</h4>
                      </div>
                      <div style={{ display: 'grid', gap: '1rem' }}>
                        {divisionResults.length > 0 ? (
                          divisionResults.map(res => (
                            <div key={res.candidateId} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '1rem', background: '#f8fafc', borderRadius: '16px', border: '1px solid #e2e8f0' }}>
                               <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                 <div style={{ width: '40px', height: '40px', borderRadius: '10px', overflow: 'hidden', background: '#fff', border: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                   {res.profileImage ? <img src={getDocUrl(res.profileImage)} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <Analytics />}
                                 </div>
                                 <div>
                                   <div style={{ fontSize: '0.85rem', fontWeight: 700 }}>{res.name}</div>
                                   <div style={{ fontSize: '0.7rem', color: 'var(--accent-blue)', fontWeight: 600 }}>{res.party || 'INDEPENDENT'}</div>
                                 </div>
                               </div>
                               <div style={{ textAlign: 'right' }}>
                                 <div style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--accent-blue)' }}>{res.voteCount}</div>
                                 <div style={{ fontSize: '0.6rem', color: 'var(--text-muted)', fontWeight: 700 }}>TOTAL_VOTES</div>
                               </div>
                            </div>
                          ))
                        ) : (
                          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', padding: '2rem', textAlign: 'center', border: '1px dashed #e2e8f0', borderRadius: '12px' }}>
                            No vote data synchronized for this session.
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {selectedDivision && (
                    <div style={{ marginTop: '2.5rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem' }}>
                        <Analytics style={{ color: 'var(--accent-blue)', fontSize: '1.2rem' }} />
                        <h4 style={{ fontSize: '0.8rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '1px' }}>Contender Radar: {selectedDivision.name}</h4>
                      </div>
                      
                      <div style={{ display: 'grid', gap: '1rem' }}>
                        {loadingContenders ? (
                          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', padding: '1rem', textAlign: 'center' }}>AUDITING_CONTENDERS...</div>
                        ) : divisionCandidates.length > 0 ? (
                          divisionCandidates.map(cand => {
                            const result = divisionResults.find(r => r.candidateId === cand.candidateId?._id);
                            return (
                              <div key={cand._id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '1.25rem', background: 'white', borderRadius: '16px', border: '1px solid #f1f5f9', boxShadow: '0 2px 4px rgba(0,0,0,0.02)' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
                                  <div style={{ position: 'relative' }}>
                                    <div style={{ width: '50px', height: '50px', borderRadius: '12px', overflow: 'hidden', border: '1px solid #e2e8f0' }}>
                                      <img src={getDocUrl(cand.candidateId?.profileImage)} alt="Portrait" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                    </div>
                                    {cand.symbolId && (
                                      <div style={{ position: 'absolute', bottom: '-5px', right: '-5px', width: '24px', height: '24px', background: 'white', borderRadius: '50%', border: '1px solid #e2e8f0', padding: '2px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                        <img src={getDocUrl(cand.symbolId.image)} alt="Symbol" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                                      </div>
                                    )}
                                  </div>
                                  <div>
                                    <div style={{ fontSize: '0.9rem', fontWeight: 800, color: 'var(--text-main)' }}>{cand.candidateId?.name || 'Unknown Node'}</div>
                                    <div style={{ fontSize: '0.75rem', color: 'var(--accent-blue)', fontWeight: 700, textTransform: 'uppercase' }}>{cand.candidateId?.party || 'Independent'}</div>
                                    <div style={{ fontSize: '0.6rem', color: 'var(--text-muted)', marginTop: '2px' }}>REG_ID: {cand._id.slice(-8).toUpperCase()}</div>
                                  </div>
                                </div>
                                <div style={{ textAlign: 'right' }}>
                                  <div style={{ fontSize: '1.25rem', fontWeight: 900, color: 'var(--text-main)', fontFamily: 'JetBrains Mono' }}>
                                    {result?.voteCount || 0}
                                  </div>
                                  <div style={{ fontSize: '0.6rem', color: 'var(--text-muted)', fontWeight: 800 }}>VOTES RECORDED</div>
                                </div>
                              </div>
                            );
                          })
                        ) : (
                          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', padding: '1rem', textAlign: 'center', border: '1px dashed #e2e8f0', borderRadius: '12px' }}>No approved contenders found in this node.</div>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* RIGHT COLUMN: TIMELINE */}
                <div style={{ background: '#fbfcfe', padding: '2rem', borderRadius: '16px', border: '1px solid #f1f5f9' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '2rem' }}>
                    <EventAvailable style={{ color: 'var(--text-main)', fontSize: '1.2rem' }} />
                    <h4 style={{ fontSize: '0.8rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '1px' }}>Protocol Sequence (Timeline)</h4>
                  </div>

                  <div className="timeline-hud">
                    {[
                      { label: 'Notification', date: selectedElection.notificationDate },
                      { label: 'Nomination Starts', date: selectedElection.nominationStartDate },
                      { label: 'Nomination Ends', date: selectedElection.nominationEndDate },
                      { label: 'Scrutiny', date: selectedElection.scrutinyDate },
                      { label: 'Withdrawal', date: selectedElection.withdrawalLastDate },
                      { label: 'Polling Day', date: selectedElection.pollingDate || selectedElection.votingDate },
                      { label: 'Counting', date: selectedElection.countingDate },
                      { label: 'Result', date: selectedElection.resultDeclarationDate || selectedElection.resultDate }
                    ].filter(item => item.date).map((item, idx) => (
                      <div key={idx} style={{ display: 'flex', gap: '1.5rem', marginBottom: '1.25rem', paddingBottom: '1rem', borderBottom: idx === 7 ? 'none' : '1px dashed #e2e8f0' }}>
                         <div style={{ width: '90px', fontFamily: 'JetBrains Mono', fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 700, paddingTop: '2px' }}>
                           {new Date(item.date).toLocaleDateString()}
                         </div>
                         <div>
                            <div style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-main)' }}>{item.label}</div>
                            <div style={{ fontSize: '0.7rem', color: 'var(--accent-blue)', textTransform: 'uppercase', fontWeight: 600 }}>Phase Synchronization Active</div>
                         </div>
                      </div>
                    ))}
                  </div>

                  <div style={{ marginTop: '2rem', paddingTop: '2rem', borderTop: '1px solid #f1f5f9' }}>
                    {selectedElection.isResultPublished ? (
                      <div style={{ background: '#eff6ff', padding: '1.5rem', borderRadius: '12px', border: '1px solid #dbeafe', textAlign: 'center' }}>
                        <span style={{ fontSize: '0.8rem', fontWeight: 800, color: 'var(--accent-blue)', textTransform: 'uppercase' }}>Results Published</span>
                      </div>
                    ) : (
                      <button 
                        className={`btn-publish-result ${!isPublishingAllowed(selectedElection) ? 'disabled' : ''}`}
                        disabled={!isPublishingAllowed(selectedElection) || publishing}
                        onClick={handlePublishResult}
                        style={{
                          width: '100%',
                          padding: '1.25rem',
                          borderRadius: '12px',
                          border: 'none',
                          background: isPublishingAllowed(selectedElection) ? 'var(--accent-blue)' : '#e2e8f0',
                          color: isPublishingAllowed(selectedElection) ? 'white' : 'var(--text-muted)',
                          fontWeight: 700,
                          fontSize: '0.9rem',
                          cursor: isPublishingAllowed(selectedElection) ? 'pointer' : 'not-allowed',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '0.75rem',
                          transition: '0.3s cubic-bezier(0.4, 0, 0.2, 1)'
                        }}
                      >
                        {publishing ? 'SYNCHRONIZING...' : 'OFFICIALLY PUBLISH RESULT'}
                      </button>
                    )}
                    {!isPublishingAllowed(selectedElection) && !selectedElection.isResultPublished && (
                      <p style={{ fontSize: '0.65rem', color: 'var(--text-muted)', textAlign: 'center', marginTop: '0.75rem' }}>
                        * Results can only be published on the scheduled declaration date ({new Date(selectedElection.resultDeclarationDate || selectedElection.resultDate).toLocaleDateString()}).
                      </p>
                    )}
                  </div>
                </div>

              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ElectionMonitor;


