import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { getCandidateRequests, getAllCandidates, updateCandidateStatus } from '../../api/authApi';
import './AdminCommon.css';

const CandidateRegistry = () => {
  const [activeTab, setActiveTab] = useState('registry'); 
  const [candidates, setCandidates] = useState([]);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCandidate, setSelectedCandidate] = useState(null);
  const [actionPending, setActionPending] = useState(false);
  const [previewDoc, setPreviewDoc] = useState(null); 

  const fetchData = async () => {
    setLoading(true);
    try {
      const [candidatesData, requestsData] = await Promise.all([
        getAllCandidates(),
        getCandidateRequests()
      ]);
      setCandidates(candidatesData);
      setRequests(requestsData);
      setError(null);
    } catch (err) {
      setError(err.message || 'System Synchronization Failure.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleStatusUpdate = async (id, status) => {
    if (!window.confirm(`Confirm institutional clearance status update to ${status.toUpperCase()}?`)) return;
    
    setActionPending(true);
    try {
      await updateCandidateStatus(id, status);
      setSelectedCandidate(null);
      await fetchData(); 
    } catch (err) {
      toast.error(err.message || 'Authorization failed.');
    } finally {
      setActionPending(false);
    }
  };

  const currentList = activeTab === 'registry' ? candidates : requests;
  const filteredList = currentList.filter(c => 
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getInitials = (name) => name ? name.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase() : '??';
  const closeDossier = () => setSelectedCandidate(null);
  const getDocUrl = (path) => {
    if (!path) return null;
    if (path.startsWith('data:image')) return path; 
    return `http://localhost:5000/${path.replace(/\\/g, '/')}`; 
  };

  if (loading && !actionPending) {
    return (
      <div className="registry-container">
        <div className="state-loading">Synchronizing Candidate Infrastructure...</div>
      </div>
    );
  }

  return (
    <div className="registry-container">
      <header className="registry-header">
        <div className="registry-header-text">
          <h2>Candidate <span>Console.</span></h2>
          <p>Institutional oversight of electoral candidates. Review audit requests and manage authorized registries.</p>
        </div>
        
        <div className="rdm-tabs-container">
          <button 
            onClick={() => setActiveTab('registry')}
            className={`rdm-tab-btn ${activeTab === 'registry' ? 'active' : ''}`}
          >
            Active Registry
          </button>
          <button 
            onClick={() => setActiveTab('audit')}
            className={`rdm-tab-btn ${activeTab === 'audit' ? 'active' : ''}`}
          >
            Audit Queue
            {requests.length > 0 && <span className="rdm-tab-badge">{requests.length}</span>}
          </button>
        </div>
      </header>

      {error && <div style={{ padding: '1rem', background: '#fef2f2', border: '1px solid #fee2e2', color: '#ef4444', borderRadius: '8px', marginBottom: '2rem', fontSize: '0.85rem' }}>{error}</div>}

      <div className="registry-data-module">
        <div className="rdm-command-bar">
          <div className="rdm-title">
            <div className="rdm-live-dot"></div>
            <h3>{activeTab === 'registry' ? 'Authorized Ledger' : 'Institutional Audit Queue'}</h3>
          </div>
          
          <div className="command-search-wrapper">
            <div className="search-icon-stub">🔍</div>
            <input 
              type="text" 
              className="command-search-input" 
              placeholder={`Search ${activeTab === 'registry' ? 'active candidates' : 'pending audits'}...`} 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="rdm-meta">
            <small>
              Records: {filteredList.length}
            </small>
          </div>
        </div>

        <div className="registry-table-wrapper">
          <table className="registry-ledger">
            <thead>
              <tr>
                <th>Node ID</th>
                <th>Candidate Profile</th>
                <th>Institutional Email</th>
                <th>Audit Timestamp</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredList.length > 0 ? filteredList.map((candidate) => (
                <tr key={candidate._id}>
                  <td className="cell-node-id" style={{ color: 'var(--accent-blue)', fontWeight: 600 }}>
                    {candidate._id.slice(-8).toUpperCase()}
                  </td>
                  <td className="cell-citizen">
                    <div className="citizen-avatar">
                      {candidate.profileImage ? (
                        <img src={getDocUrl(candidate.profileImage)} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '8px' }} />
                      ) : getInitials(candidate.name)}
                    </div>
                    <div className="citizen-meta">
                      <strong>{candidate.name}</strong>
                      <small>{activeTab === 'registry' ? 'AUTHORIZED' : 'PENDING_AUDIT'}</small>
                    </div>
                  </td>
                  <td style={{ color: 'var(--text-main)', fontWeight: 500 }}>{candidate.email}</td>
                  <td style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>{new Date(candidate.createdAt).toLocaleDateString()}</td>
                  <td>
                    <button className="btn-view-details" onClick={() => setSelectedCandidate(candidate)}>
                      {activeTab === 'audit' ? 'Init Review' : 'View Profile'}
                    </button>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan="5" style={{ textAlign: 'center', padding: '10rem', color: 'var(--text-muted)' }}>
                    {searchTerm ? 'No matching identifiers found.' : 'The registry corridor is currently empty.'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {selectedCandidate && (
        <div className="dossier-overlay" onClick={closeDossier}>
          <div className="dossier-drawer" onClick={(e) => e.stopPropagation()}>
            <button className="dossier-close" onClick={closeDossier}>&times;</button>
            <div className="dossier-content">
              <div className="dossier-photo-frame">
                {selectedCandidate.profileImage ? (
                  <img src={getDocUrl(selectedCandidate.profileImage)} alt="Candidate Profile" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                ) : (
                  <div style={{ fontSize: '2.5rem', fontWeight: 800, color: 'var(--accent-blue)', fontFamily: 'Outfit' }}>
                    {getInitials(selectedCandidate.name)}
                  </div>
                )}
              </div>

              <div className="dossier-identity">
                <h4>{selectedCandidate.name}</h4>
                <p>OVERSIGHT_NODE: {selectedCandidate._id.toUpperCase()}</p>
              </div>

              <div className="dossier-grid">
                <div className="dossier-item">
                  <label>Email Anchor</label>
                  <span>{selectedCandidate.email}</span>
                </div>
                <div className="dossier-item">
                  <label>Audit Status</label>
                  <span style={{ color: selectedCandidate.nodeStatus === 'active' ? 'var(--accent-emerald)' : '#f59e0b', fontWeight: 700 }}>
                    {selectedCandidate.nodeStatus.toUpperCase()}
                  </span>
                </div>
              </div>

              <div className="dossier-documentation" style={{ marginTop: '2.5rem' }}>
                <label style={{ display: 'block', fontSize: '0.7rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '1rem', textTransform: 'uppercase' }}>
                  Institutional Documentation
                </label>
                <div style={{ display: 'grid', gap: '1rem' }}>
                  {selectedCandidate.govId && (
                    <button 
                      onClick={() => setPreviewDoc({ title: 'Government Identifier Node', url: getDocUrl(selectedCandidate.govId) })}
                      style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '1rem', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px', textAlign: 'left', color: 'var(--text-main)', fontSize: '0.85rem', fontWeight: 600, cursor: 'pointer', width: '100%' }}
                    >
                      <span>📄</span> Government Identifier Node
                    </button>
                  )}
                  {selectedCandidate.policeClearance && (
                    <button 
                      onClick={() => setPreviewDoc({ title: 'Police Clearance Certificate', url: getDocUrl(selectedCandidate.policeClearance) })}
                      style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '1rem', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px', textAlign: 'left', color: 'var(--text-main)', fontSize: '0.85rem', fontWeight: 600, cursor: 'pointer', width: '100%' }}
                    >
                      <span>🛡️</span> Police Clearance Certificate
                    </button>
                  )}
                </div>
              </div>

              <div style={{ marginTop: 'auto', paddingTop: '2.5rem' }}>
                {selectedCandidate.nodeStatus === 'pending' ? (
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                    <button 
                      className="btn-view-details" 
                      style={{ background: 'var(--accent-emerald)', color: 'white', border: 'none' }}
                      onClick={() => handleStatusUpdate(selectedCandidate._id, 'active')}
                      disabled={actionPending}
                    >
                      {actionPending ? 'Authorizing...' : 'Authorize Access'}
                    </button>
                    <button 
                      className="btn-view-details" 
                      style={{ background: '#ef4444', color: 'white', border: 'none' }}
                      onClick={() => handleStatusUpdate(selectedCandidate._id, 'revoked')}
                      disabled={actionPending}
                    >
                      Deny Clearance
                    </button>
                  </div>
                ) : (
                  <button 
                    className="btn-view-details" 
                    style={{ background: '#f1f5f9', color: 'var(--text-muted)', border: 'none' }}
                    onClick={() => handleStatusUpdate(selectedCandidate._id, 'revoked')}
                    disabled={actionPending}
                  >
                    Revoke Clearance
                  </button>
                )}
                <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', lineHeight: 1.5, marginTop: '1.5rem', textAlign: 'center' }}>
                  Note: All status modifications are crystallized in the administrative log.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {previewDoc && (
        <div className="inspection-modal-overlay" onClick={() => setPreviewDoc(null)}>
          <div className="inspection-modal-content" onClick={(e) => e.stopPropagation()}>
            <header className="inspection-modal-header">
              <h3>{previewDoc.title}</h3>
              <button className="inspection-close-btn" onClick={() => setPreviewDoc(null)}>&times;</button>
            </header>
            <div className="doc-viewer-frame">
              <img src={previewDoc.url} alt="Verification Asset" />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CandidateRegistry;
