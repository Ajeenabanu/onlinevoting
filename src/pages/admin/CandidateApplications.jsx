import React, { useState, useEffect } from 'react';
import { 
  adminGetAllApplications, 
  adminUpdateApplicationStatus,
  adminRevokeApplication
} from '../../api/participationApi';
import './AdminCommon.css';
import CheckCircle from '@mui/icons-material/CheckCircle';
import Cancel from '@mui/icons-material/Cancel';
import Info from '@mui/icons-material/Info';
import Person from '@mui/icons-material/Person';
import ElectionIcon from '@mui/icons-material/HowToVote';
import Domain from '@mui/icons-material/Domain';

const CandidateApplications = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [processingId, setProcessingId] = useState(null);

  const getDocUrl = (path) => path ? `http://localhost:5000/${path}` : null;

  const fetchApplications = async () => {
    try {
      setLoading(true);
      const data = await adminGetAllApplications();
      setApplications(data);
      setLoading(false);
    } catch (err) {
      setError(err.message || 'Institutional Registry Sync Failure');
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, []);

  const handleStatusUpdate = async (id, status) => {
    setProcessingId(id);
    try {
      await adminUpdateApplicationStatus(id, status);
      fetchApplications();
    } catch (err) {
      setError(err.message || 'Institutional Handshake Failed');
    } finally {
      setProcessingId(null);
    }
  };

  const handleRevoke = async (id) => {
    if (!window.confirm('PROTOCOL_WARNING: Are you sure you want to permanently REVOKE and PURGE this candidacy record? This action is immutable.')) return;
    
    setProcessingId(id);
    try {
      await adminRevokeApplication(id);
      fetchApplications();
    } catch (err) {
      setError(err.message || 'Institutional Purge Failure');
    } finally {
      setProcessingId(null);
    }
  };

  const getStatusStyle = (status) => {
    switch (status) {
      case 'approved': return { background: '#ecfdf5', color: '#065f46', border: '1px solid #10b98133' };
      case 'rejected': return { background: '#fef2f2', color: '#991b1b', border: '1px solid #ef444433' };
      default: return { background: '#fff7ed', color: '#9a3412', border: '1px solid #f9731633' };
    }
  };

  return (
    <div className="registry-container">
      <header className="registry-header">
        <div className="registry-header-text">
          <h2>Application <span>Portal.</span></h2>
          <p>Audit and verify candidacy declarations. Issue institutional clearance or reject dossiers based on constitutional compliance.</p>
        </div>
        <div className="rdm-meta" style={{ background: 'var(--bg-main)', padding: '1rem 2rem', borderRadius: '20px', border: '1px solid var(--app-border)' }}>
          <small style={{ color: 'var(--text-muted)', fontWeight: 600 }}>PENDING_DOSSIERS: {applications.filter(a => a.applicationStatus === 'pending').length}</small>
        </div>
      </header>

      {loading ? (
        <div className="state-loading">AUDITING_INSTITUTIONAL_REGISTRY...</div>
      ) : error ? (
        <div className="state-error">
          <Info />
          <p>{error}</p>
          <button onClick={fetchApplications}>Retry Sync</button>
        </div>
      ) : (
        <div className="registry-data-module animate-fade-up">
          <header className="rdm-command-bar">
            <div className="rdm-title">
              <div className="rdm-live-dot"></div>
              <h3>Candidacy Request Stream</h3>
            </div>
            <div className="rdm-meta">
              <small>TOTAL_RECORDS: {applications.length}</small>
            </div>
          </header>

          <div className="module-content">
            {applications.length === 0 ? (
              <div style={{ padding: '5rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                <Info style={{ fontSize: '3.5rem', opacity: 0.1, marginBottom: '1.5rem' }} />
                <p>No active candidacy requests discovered in the sovereign corridors.</p>
              </div>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: '2rem' }}>
                {applications.map((app) => (
                  <div key={app._id} className="matrix-module" style={{ 
                    border: processingId === app._id ? '2px solid var(--accent-blue)' : '1px solid var(--app-border)',
                    opacity: processingId === app._id ? 0.6 : 1,
                    transition: '0.3s'
                  }}>
                    <header className="module-header" style={{ padding: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #f1f5f9' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        <div style={{ width: '50px', height: '50px', borderRadius: '14px', background: 'var(--bg-main)', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', border: '1px solid #e2e8f0' }}>
                          {app.candidateId?.profileImage ? (
                            <img src={getDocUrl(app.candidateId.profileImage)} alt="Portrait" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                          ) : (
                            <Person style={{ color: 'var(--accent-blue)' }} />
                          )}
                        </div>
                        <div>
                          <h4 style={{ margin: 0, fontSize: '1rem', fontWeight: 800 }}>{app.candidateId?.name}</h4>
                          <span style={{ fontSize: '0.7rem', color: 'var(--accent-blue)', fontWeight: 700 }}>{app.candidateId?.party || 'INDEPENDENT'}</span>
                        </div>
                      </div>
                      <div style={{ ...getStatusStyle(app.applicationStatus), padding: '0.3rem 0.8rem', borderRadius: '10px', fontSize: '0.65rem', fontWeight: 800, textTransform: 'uppercase' }}>
                        {app.applicationStatus}
                      </div>
                    </header>

                    <div className="module-content" style={{ padding: '1.5rem' }}>
                      <div style={{ marginBottom: '1.5rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-muted)', fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', marginBottom: '0.8rem' }}>
                          <ElectionIcon style={{ fontSize: '0.9rem' }} /> Target Session
                        </div>
                        <p style={{ margin: 0, fontWeight: 700, fontSize: '0.9rem' }}>{app.electionId?.electionName || 'DELETED_SESSION'}</p>
                      </div>

                      <div style={{ marginBottom: '1.5rem', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                        <div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-muted)', fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', marginBottom: '0.4rem' }}>
                            <Domain style={{ fontSize: '0.9rem' }} /> Jurisdiction
                          </div>
                          <p style={{ margin: 0, fontWeight: 600, fontSize: '0.8rem' }}>{app.segmentName || app.divisionName}</p>
                        </div>
                        <div style={{ textAlign: 'right' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-muted)', fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', marginBottom: '0.4rem', justifyContent: 'flex-end' }}>
                            Identification
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', justifyContent: 'flex-end' }}>
                            {app.symbolId ? (
                              <>
                                <span style={{ fontSize: '0.75rem', fontWeight: 700 }}>{app.symbolId.name}</span>
                                <img src={`http://localhost:5000/${app.symbolId.image}`} alt="Symbol" style={{ width: '24px', height: '24px', objectFit: 'contain' }} />
                              </>
                            ) : (
                              <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>NO_SYMBOL</span>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="application-actions">
                        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                          {app.applicationStatus === 'pending' && (
                            <>
                              <button 
                                className="btn-approve"
                                style={{ background: '#0f172a', color: 'white', border: '1px solid #0f172a', padding: '0.6rem 1rem', borderRadius: '10px', fontSize: '0.8rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}
                                disabled={processingId === app._id}
                                onClick={() => handleStatusUpdate(app._id, 'approved')}
                              >
                                <CheckCircle fontSize="small" /> Approve
                              </button>
                              <button 
                                className="btn-reject"
                                style={{ background: '#f8fafc', color: '#64748b', border: '1px solid #e2e8f0', padding: '0.6rem 1rem', borderRadius: '10px', fontSize: '0.8rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}
                                disabled={processingId === app._id}
                                onClick={() => handleStatusUpdate(app._id, 'rejected')}
                              >
                                <Cancel fontSize="small" /> Reject
                              </button>
                            </>
                          )}
                          
                          {(() => {
                            const now = new Date();
                            now.setHours(0,0,0,0);
                            let isPastWithdrawal = false;
                            if (app.electionId?.withdrawalLastDate) {
                              const deadline = new Date(app.electionId.withdrawalLastDate);
                              deadline.setHours(0,0,0,0);
                              isPastWithdrawal = now > deadline;
                            }
                            return (
                              <button 
                                className="btn-revoke"
                                style={{ 
                                  background: isPastWithdrawal ? '#f1f5f9' : '#fee2e2', 
                                  color: isPastWithdrawal ? '#94a3b8' : '#ef4444', 
                                  border: `1px solid ${isPastWithdrawal ? '#e2e8f0' : '#fecaca'}`,
                                  padding: '0.6rem 1rem',
                                  borderRadius: '10px',
                                  fontSize: '0.8rem',
                                  fontWeight: 700,
                                  display: 'flex',
                                  alignItems: 'center',
                                  gap: '6px',
                                  cursor: isPastWithdrawal ? 'not-allowed' : 'pointer',
                                  transition: '0.2s',
                                  flex: isPastWithdrawal ? '1' : 'none'
                                }}
                                disabled={processingId === app._id || isPastWithdrawal}
                                onClick={() => handleRevoke(app._id)}
                                title={isPastWithdrawal ? "Withdrawal period has closed" : "Purge candidacy record"}
                              >
                                {isPastWithdrawal ? (
                                  <><Info fontSize="small" style={{ fontSize: '1rem' }} /> IMMUTABLE_RECORD</>
                                ) : (
                                  <><Cancel fontSize="small" style={{ fontSize: '1rem' }} /> Revoke</>
                                )}
                              </button>
                            );
                          })()}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default CandidateApplications;
