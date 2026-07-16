import React, { useState, useEffect } from 'react';
import { getAllElections } from '../../api/electionApi';
import { applyForSegment, getCompetitors, getMyApplications } from '../../api/participationApi';
import '../../pages/admin/AdminCommon.css';
import Public from '@mui/icons-material/Public';
import Gavel from '@mui/icons-material/Gavel';
import Domain from '@mui/icons-material/Domain';
import CheckCircle from '@mui/icons-material/CheckCircle';
import ArrowBack from '@mui/icons-material/ArrowBack';
import Groups from '@mui/icons-material/Groups';
import VerifiedUser from '@mui/icons-material/VerifiedUser';
import Security from '@mui/icons-material/Security';
import Timeline from '@mui/icons-material/Timeline';

const AvailableElections = () => {
  const [elections, setElections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedElection, setSelectedElection] = useState(null);
  const [selectedSegment, setSelectedSegment] = useState(null);
  const [competitors, setCompetitors] = useState([]);
  const [myApplications, setMyApplications] = useState([]);
  const [applying, setApplying] = useState(false);
  const [applyStatus, setApplyStatus] = useState(null); // { type: 'success'|'error', message }
  const [confirmApply, setConfirmApply] = useState(false);
  const [symbols, setSymbols] = useState([]);
  const [securedSymbols, setSecuredSymbols] = useState([]);
  const [selectedSymbol, setSelectedSymbol] = useState(null);

  const [showDossierModal, setShowDossierModal] = useState(false);
  const [viewingCandidate, setViewingCandidate] = useState(null);

  const [user, setUser] = useState(null);

  useEffect(() => {
    fetchInitialData();
  }, []);

  const fetchInitialData = async () => {
    try {
      // Import getProfile dynamically or ensure it's imported at the top
      const { getProfile } = await import('../../api/authApi');
      const { getAllSymbols } = await import('../../api/symbolApi');
      const [electionsData, myApps, profile, symbolsData] = await Promise.all([
        getAllElections(),
        getMyApplications(),
        getProfile(),
        getAllSymbols()
      ]);
      console.log(electionsData);
      
      setElections(electionsData);
      setMyApplications(myApps);
      setUser(profile);
      setSymbols(symbolsData);
    } catch (err) {
      console.error('Handshake Failure:', err);
    } finally {
      setLoading(false);
    }
  };

  const isApplied = (electionId, segmentCodeOrName) => {
    return myApplications.some(app => 
      app.electionId?._id === electionId && 
      (app.segmentCode === segmentCodeOrName || app.divisionName === segmentCodeOrName) &&
      app.applicationStatus !== 'rejected'
    );
  };

  const handleSelectElection = (election) => {
    setSelectedElection(election);
    setSelectedSegment(null);
    setCompetitors([]);
    setSecuredSymbols([]);
    setConfirmApply(false);
    setApplyStatus(null);
    setSelectedSymbol(null);
  };

  const handleSelectSegment = async (segment) => {
    setSelectedSegment(segment);
    setConfirmApply(false);
    setApplyStatus(null);
    setSelectedSymbol(null);
    try {
      const response = await getCompetitors({ 
        electionId: selectedElection._id, 
        segmentCode: segment.code || segment.number,
        divisionName: segment.name 
      });
      setCompetitors(response.candidates || []);
      setSecuredSymbols(response.securedSymbols || []);
    } catch (err) {
      console.error('Competition Sync Failure:', err);
    }
  };

  const handleApply = async () => {
    if (!selectedSegment) return;
    
    // Validate symbol for Independent candidates
    if (!user.party && !selectedSymbol) {
      setApplyStatus({ type: 'error', message: 'Institutional Identity Required: Independent candidates must select a symbol node.' });
      return;
    }

    setApplying(true);
    setApplyStatus(null);
    try {
      const payload = {
        electionId: selectedElection._id,
        segmentName: selectedSegment.name,
        segmentCode: selectedSegment.code || selectedSegment.number,
        divisionName: selectedElection.type === 'LocalBody' ? selectedSegment.name : undefined,
        symbolId: selectedSymbol?._id
      };
      await applyForSegment(payload);
      setApplyStatus({ type: 'success', message: `Candidacy declared for "${selectedSegment.name}". Your application is now pending review.` });
      setConfirmApply(false);
      await fetchInitialData();
      // Refresh the competition radar to show the new application
      handleSelectSegment(selectedSegment);
    } catch (err) {
      const msg = err.message || 'Candidacy declaration failed. Please try again.';
      setApplyStatus({ type: 'error', message: msg });
    } finally {
      setApplying(false);
    }
  };

  const getIcon = (type) => {
    switch(type) {
      case 'Parliament': return <Public />;
      case 'Assembly': return <Gavel />;
      default: return <Domain />;
    }
  };

  const getSubUnits = (election) => {
    // Always use divisions array across all election types
    return election.divisions || [];
  };

  const getDocUrl = (path) => {
    if (!path) return null;
    if (path.startsWith('data:')) return path;
    return `http://localhost:5000/${path.replace(/\\/g, '/')}`;
  };

  if (loading) return (
    <div className="registry-container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '80vh' }}>
      <div className="state-loading" style={{ textAlign: 'center' }}>
        <div className="institutional-loader"></div>
        <p style={{ marginTop: '1.5rem', fontWeight: 700, color: 'var(--text-muted)' }}>SYNCHRONIZING_ELECTORAL_CORRIDORS...</p>
      </div>
    </div>
  );

  if (selectedElection) {
    const subUnits = getSubUnits(selectedElection);
    
    return (
      <div className="registry-container animate-fade-up" style={{ maxWidth: '1400px', margin: '0 auto', padding: '2rem' }}>
        {showDossierModal && (
          <div className="sovereign-overlay" onClick={() => setShowDossierModal(false)} style={{ position: 'fixed', inset: 0, background: 'rgba(255, 255, 255, 0.05)', backdropFilter: 'blur(25px)', zIndex: 2000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem' }}>
            <div className="sovereign-modal-master animate-scale-up" onClick={e => e.stopPropagation()} style={{ background: 'white', width: '100%', maxWidth: '900px', borderRadius: '40px', overflow: 'hidden', boxShadow: '0 50px 100px -20px rgba(0,0,0,0.5)' }}>
              <header className="sovereign-modal-header" style={{ padding: '2.5rem 3rem', background: 'var(--bg-main)', borderBottom: '1px solid #f1f5f9', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <h3 style={{ margin: 0 }}>Institutional Session Dossier</h3>
                  <code>REF_ID: {selectedElection._id.toUpperCase()}</code>
                </div>
                <button onClick={() => setShowDossierModal(false)} style={{ background: 'transparent', border: 'none', fontSize: '2rem', color: 'var(--text-muted)', cursor: 'pointer' }}>×</button>
              </header>
              <div className="sovereign-modal-body" style={{ padding: '3rem' }}>
                <div className="dossier-matrix-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
                  <div className="matrix-cluster">
                    <h4 style={{ fontSize: '0.7rem', letterSpacing: '2px', color: 'var(--accent-blue)', marginBottom: '1.5rem', textTransform: 'uppercase' }}>Electoral Core</h4>
                    <div className="matrix-item" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem', paddingBottom: '1rem', borderBottom: '1px solid #f1f5f9' }}>
                      <label style={{ color: 'var(--text-muted)', fontSize: '0.8rem', fontWeight: 600 }}>SESSION</label>
                      <span style={{ fontWeight: 700, color: 'var(--text-main)' }}>{selectedElection.electionName}</span>
                    </div>
                    <div className="matrix-item" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem', paddingBottom: '1rem', borderBottom: '1px solid #f1f5f9' }}>
                      <label style={{ color: 'var(--text-muted)', fontSize: '0.8rem', fontWeight: 600 }}>CLASSIFICATION</label>
                      <span style={{ fontWeight: 700, color: 'var(--text-main)' }}>{selectedElection.type}</span>
                    </div>
                     <div className="matrix-item" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem', paddingBottom: '1rem', borderBottom: '1px solid #f1f5f9' }}>
                       <label style={{ color: 'var(--text-muted)', fontSize: '0.8rem', fontWeight: 600 }}>DIVISION_COUNT</label>
                       <span style={{ fontWeight: 700, color: 'var(--text-main)' }}>{getSubUnits(selectedElection).length} UNITS</span>
                     </div>
                  </div>
                  <div className="matrix-cluster high-alert">
                    <h4 style={{ fontSize: '0.7rem', letterSpacing: '2px', color: '#ef4444', marginBottom: '1.5rem', textTransform: 'uppercase' }}>Protocol Deadlines</h4>
                    <div className="matrix-item" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem', paddingBottom: '1rem', borderBottom: '1px solid #f1f5f9' }}>
                      <label style={{ color: 'var(--text-muted)', fontSize: '0.8rem', fontWeight: 600 }}>NOMINATION_CLOSE</label>
                      <span style={{ fontWeight: 700, color: '#ef4444' }}>{new Date(selectedElection.nominationEndDate).toLocaleDateString()}</span>
                    </div>
                    <div className="matrix-item" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem', paddingBottom: '1rem', borderBottom: '1px solid #f1f5f9' }}>
                      <label style={{ color: 'var(--text-muted)', fontSize: '0.8rem', fontWeight: 600 }}>POLLING_DATE</label>
                      <span style={{ fontWeight: 700, color: 'var(--text-main)' }}>{new Date(selectedElection.pollingDate).toLocaleDateString()}</span>
                    </div>
                    <div className="matrix-item" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem', paddingBottom: '1rem', borderBottom: '1px solid #f1f5f9' }}>
                      <label style={{ color: 'var(--text-muted)', fontSize: '0.8rem', fontWeight: 600 }}>RESULT_WINDOW</label>
                      <span style={{ fontWeight: 700, color: 'var(--text-main)' }}>{new Date(selectedElection.resultDeclarationDate).toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>
                <div className="dossier-narrative" style={{ marginTop: '2rem' }}>
                  <label style={{ fontSize: '0.65rem', fontWeight: 900, color: 'var(--text-muted)', marginBottom: '1rem', display: 'block', textTransform: 'uppercase' }}>OFFICIAL_MEMORANDUM</label>
                  <p style={{ margin: 0, lineHeight: '1.7', color: 'var(--text-main)', background: '#f8fafc', padding: '1.5rem', borderRadius: '16px' }}>{selectedElection.description || 'No institutional narrative provided.'}</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {viewingCandidate && (
          <div className="sovereign-overlay" onClick={() => setViewingCandidate(null)} style={{ position: 'fixed', inset: 0, background: 'rgba(255, 255, 255, 0.05)', backdropFilter: 'blur(25px)', zIndex: 2000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem' }}>
            <div className="sovereign-modal-master animate-scale-up" style={{ maxWidth: '700px', background: 'white', width: '100%', borderRadius: '40px', overflow: 'hidden', boxShadow: '0 50px 100px -20px rgba(0,0,0,0.15)' }} onClick={e => e.stopPropagation()}>
              <header className="sovereign-modal-header dark" style={{ padding: '2.5rem 3rem', background: '#0f172a', color: 'white', border: 'none', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div className="candidate-identity-node" style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                  <div className="portrait-node" style={{ width: '80px', height: '80px', borderRadius: '20px', background: 'white', overflow: 'hidden', border: '2px solid rgba(255,255,255,0.1)' }}>
                    {viewingCandidate.candidateId?.profileImage ? (
                      <img src={getDocUrl(viewingCandidate.candidateId.profileImage)} alt="Portrait" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    ) : (
                      <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#0f172a', fontWeight: 800, fontSize: '1.5rem' }}>
                        {viewingCandidate.candidateId?.name?.charAt(0)}
                      </div>
                    )}
                  </div>
                   <div>
                     <h3 style={{ margin: 0, color: 'white', fontWeight: 800, fontSize: '1.5rem' }}>{viewingCandidate.candidateId?.name}</h3>
                     <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.5rem' }}>
                       <span className="party-badge" style={{ display: 'inline-block', padding: '0.2rem 0.8rem', background: 'var(--accent-blue)', borderRadius: '10px', fontSize: '0.7rem', fontWeight: 700 }}>{viewingCandidate.candidateId?.party || 'INDEPENDENT'}</span>
                       <span style={{ 
                         display: 'inline-block', 
                         padding: '0.2rem 0.6rem', 
                         background: viewingCandidate.applicationStatus === 'approved' ? '#ecfdf5' : '#fff7ed', 
                         color: viewingCandidate.applicationStatus === 'approved' ? '#065f46' : '#9a3412', 
                         borderRadius: '8px', 
                         fontSize: '0.65rem', 
                         fontWeight: 800 
                       }}>
                         {viewingCandidate.applicationStatus.toUpperCase()}
                       </span>
                     </div>
                   </div>
                </div>
                <button onClick={() => setViewingCandidate(null)} style={{ background: 'transparent', border: 'none', fontSize: '2rem', color: 'white', cursor: 'pointer' }}>×</button>
              </header>
              <div className="sovereign-modal-body" style={{ padding: '0' }}>
                <div className="intel-section" style={{ padding: '2rem 3rem', borderBottom: '1px solid #f1f5f9' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 800, fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '1rem' }}><Gavel /> Public Manifesto</label>
                  <div className="intel-block manifesto" style={{ padding: '1.5rem', background: '#f8fafc', borderRadius: '16px', borderLeft: '4px solid var(--accent-blue)', fontSize: '0.95rem', lineHeight: '1.8' }}>
                    {viewingCandidate.candidateId?.manifesto || 'No goals declared.'}
                  </div>
                </div>
                <div className="intel-section" style={{ padding: '2rem 3rem' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 800, fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '1rem' }}><Public /> Service History</label>
                  <div className="intel-block" style={{ fontSize: '0.95rem', lineHeight: '1.8', color: 'var(--text-main)' }}>
                    {viewingCandidate.candidateId?.experience || 'No history documented.'}
                  </div>
                </div>
              </div>
              <footer className="sovereign-modal-footer" style={{ padding: '2rem 3rem', borderTop: '1px solid #f1f5f9', textAlign: 'center' }}>
                <button className="btn-institutional-action" style={{ width: '100%', padding: '1.2rem', background: '#0f172a', color: 'white', border: 'none', borderRadius: '18px', fontWeight: 800, cursor: 'pointer' }} onClick={() => setViewingCandidate(null)}>ACKNOWLEDGE_DOSSIER</button>
              </footer>
            </div>
          </div>
        )}

        <header className="sovereign-header-corridor" style={{ marginBottom: '3rem' }}>
          <div className="corridor-top" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <button className="btn-institutional-back" style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', fontWeight: 700 }} onClick={() => setSelectedElection(null)}>
              <ArrowBack /> Return to Sessions
            </button>
            <div className="corridor-status" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--accent-emerald)', fontWeight: 800, fontSize: '0.75rem' }}>
              <Security /> <span className="pulse">SECURE_ACCESS_AUTHORIZED</span>
            </div>
          </div>
          <div className="corridor-main" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
            <div className="corridor-text">
              <h1 style={{ margin: 0, fontSize: '2.5rem' }}>{selectedElection.electionName} <span>Protocol.</span></h1>
              <p style={{ opacity: 0.6, marginTop: '0.5rem' }}>Execute jurisdiction selection and verify institutional contenders.</p>
            </div>
            <button className="btn-institutional-summary" style={{ padding: '0.8rem 2rem', background: 'var(--accent-blue)', color: 'white', border: 'none', borderRadius: '14px', fontWeight: 700, cursor: 'pointer' }} onClick={() => setShowDossierModal(true)}>
              Full Session Dossier
            </button>
          </div>
        </header>

        <div className="sovereign-grid-split" style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: '2.5rem' }}>
          <div className="sovereign-module matrix" style={{ background: 'white', borderRadius: '32px', border: '1px solid #e2e8f0', overflow: 'hidden' }}>
            <header className="module-header-alt" style={{ padding: '1.5rem 2rem', borderBottom: '1px solid #f1f5f9', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div className="header-title" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <Timeline style={{ color: 'var(--accent-blue)' }} />
                <h3 style={{ margin: 0, fontSize: '1.1rem' }}>Available Divisions</h3>
              </div>
              <span className="badge-type" style={{ padding: '0.4rem 1rem', background: '#eff6ff', color: 'var(--accent-blue)', borderRadius: '12px', fontSize: '0.7rem', fontWeight: 800 }}>{selectedElection.type.toUpperCase()}</span>
            </header>
            <div className="module-grid-content" style={{ padding: '2rem' }}>
              <div className="node-selector-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.2rem' }}>
                {subUnits.map((seg) => (
                  <div 
                    key={seg.code || seg.number || seg.name} 
                    className={`node-unit-card ${selectedSegment?.name === seg.name ? 'active' : ''}`}
                    onClick={() => handleSelectSegment(seg)}
                    style={{ 
                      padding: '1.5rem', 
                      background: selectedSegment?.name === seg.name ? '#eff6ff' : '#f8fafc', 
                      border: '1px solid', 
                      borderColor: selectedSegment?.name === seg.name ? 'var(--accent-blue)' : '#e2e8f0', 
                      borderRadius: '20px', 
                      cursor: 'pointer', 
                      transition: '0.2s', 
                      display: 'flex', 
                      alignItems: 'center', 
                      gap: '1.2rem', 
                      position: 'relative' 
                    }}
                  >
                    <div className="unit-indicator" style={{ width: '8px', height: '30px', background: selectedSegment?.name === seg.name ? 'var(--accent-blue)' : '#cbd5e1', borderRadius: '4px' }}></div>
                    <div className="unit-details">
                      <h4 style={{ margin: 0, fontSize: '0.95rem' }}>{seg.name}</h4>
                      <code style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '0.3rem', display: 'block' }}>{seg.number ? `NO: ${seg.number}` : seg.code ? `CODE: ${seg.code}` : ''}</code>
                    </div>
                    {isApplied(selectedElection._id, seg.code || seg.number || seg.name) && (
                      <div className="declared-badge" style={{ position: 'absolute', top: '1rem', right: '1rem', color: 'var(--accent-emerald)', fontSize: '1.2rem' }}><VerifiedUser /></div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="sovereign-module radar" style={{ background: 'white', borderRadius: '32px', border: '1px solid #e2e8f0', overflow: 'hidden' }}>
            <header className="module-header-alt" style={{ padding: '1.5rem 2rem', borderBottom: '1px solid #f1f5f9', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div className="header-title" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <Groups style={{ color: 'var(--accent-blue)' }} />
                <h3 style={{ margin: 0, fontSize: '1.1rem' }}>Intelligence Radar</h3>
              </div>
              <span className="badge-status" style={{ padding: '0.4rem 1rem', background: selectedSegment ? '#ecfdf5' : '#f1f5f9', color: selectedSegment ? 'var(--accent-emerald)' : 'var(--text-muted)', borderRadius: '12px', fontSize: '0.7rem', fontWeight: 800 }}>{selectedSegment ? 'READY' : 'WAITING'}</span>
            </header>
            <div className="module-radar-content" style={{ padding: '2rem' }}>
              {selectedSegment ? (
                <div className="radar-flow">
                  <div className="jurisdiction-card-mini" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem', background: '#f1f5f9', padding: '1.2rem', borderRadius: '16px', marginBottom: '2rem' }}>
                    <div className="mini-item"><label style={{ display: 'block', fontSize: '0.55rem', color: 'var(--text-muted)', fontWeight: 900, marginBottom: '0.2rem', textTransform: 'uppercase' }}>NAME</label><span style={{ fontWeight: 700, fontSize: '0.85rem' }}>{selectedSegment.name}</span></div>
                    <div className="mini-item"><label style={{ display: 'block', fontSize: '0.55rem', color: 'var(--text-muted)', fontWeight: 900, marginBottom: '0.2rem', textTransform: 'uppercase' }}>ID</label><span style={{ fontWeight: 700, fontSize: '0.85rem' }}>{selectedSegment.code || selectedSegment.number}</span></div>
                    <div className="mini-item"><label style={{ display: 'block', fontSize: '0.55rem', color: 'var(--text-muted)', fontWeight: 900, marginBottom: '0.2rem', textTransform: 'uppercase' }}>BOOTHS</label><span style={{ fontWeight: 700, fontSize: '0.85rem' }}>{selectedSegment.boothCount || 'PROV'}</span></div>
                  </div>

                  <h4 style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '1rem' }}>Active Contenders in Node</h4>
                  <div className="contender-stream" style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '2rem' }}>
                    {competitors && competitors.length > 0 ? competitors.map((comp) => (
                      <div 
                        key={comp._id} 
                        className={`contender-node ${comp.candidateId?._id === user?._id ? 'self-node' : ''}`} 
                        onClick={() => setViewingCandidate(comp)} 
                        style={{ 
                          padding: '1rem', 
                          background: comp.candidateId?._id === user?._id ? '#eff6ff' : 'white', 
                          border: comp.candidateId?._id === user?._id ? '1px solid var(--accent-blue)' : '1px solid #f1f5f9', 
                          borderRadius: '16px', 
                          display: 'flex', 
                          alignItems: 'center', 
                          gap: '1rem', 
                          cursor: 'pointer', 
                          transition: '0.2s' 
                        }}
                      >
                        <div className="contender-avatar" style={{ width: '45px', height: '45px', background: '#f1f5f9', borderRadius: '50%', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800 }}>
                          {comp.candidateId?.profileImage ? (
                            <img src={getDocUrl(comp.candidateId.profileImage)} alt="Portrait" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                          ) : (
                            comp.candidateId?.name?.charAt(0)
                          )}
                        </div>
                        <div className="contender-info" style={{ flex: 1 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
                            {comp.symbolId && <img src={getDocUrl(comp.symbolId.image)} alt="Symbol" style={{ width: '24px', height: '24px', objectFit: 'contain' }} />}
                            <div>
                              <strong style={{ display: 'block', fontSize: '0.9rem' }}>
                                {comp.candidateId?.name} {comp.candidateId?._id === user?._id && <span style={{ color: 'var(--accent-blue)', fontSize: '0.7rem', marginLeft: '0.5rem' }}>(YOU)</span>}
                              </strong>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <span style={{ fontSize: '0.75rem', color: 'var(--accent-blue)', fontWeight: 600 }}>{comp.candidateId?.party || 'Independent'}</span>
                                {comp.candidateId?._id === user?._id && (
                                  <span style={{ 
                                    padding: '0.1rem 0.4rem', 
                                    background: comp.applicationStatus === 'approved' ? '#ecfdf5' : '#fff7ed', 
                                    color: comp.applicationStatus === 'approved' ? '#065f46' : '#9a3412', 
                                    borderRadius: '6px', 
                                    fontSize: '0.6rem', 
                                    fontWeight: 800 
                                  }}>
                                    {comp.applicationStatus.toUpperCase()}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                        <ArrowBack style={{ transform: 'rotate(180deg)', fontSize: '1rem', opacity: 0.5 }} />
                      </div>
                    )) : (
                      <div className="radar-empty" style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
                        <Groups style={{ fontSize: '3rem', opacity: 0.1, marginBottom: '1rem' }} />
                        <p style={{ fontSize: '0.9rem' }}>No contenders discovered in this node.</p>
                      </div>
                    )}
                  </div>

                  {!isApplied(selectedElection._id, selectedSegment.code || selectedSegment.number || selectedSegment.name) && (
                    <div className="symbol-allocation-node" style={{ marginBottom: '2rem', padding: '1.5rem', background: '#f8fafc', borderRadius: '24px', border: '1px solid #e2e8f0' }}>
                      <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 800, fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '1.2rem', textTransform: 'uppercase', letterSpacing: '1px' }}>
                        <Domain style={{ fontSize: '1rem' }} /> Identity Allocation
                      </label>
                      
                      <div className="symbol-selector-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(80px, 1fr))', gap: '1rem' }}>
                        {symbols.map((sym) => {
                          const isTaken = (sym.category === 'Independent' || sym.category === 'Independent Party') && securedSymbols.includes(sym._id.toString());
                          const isSelected = selectedSymbol?._id === sym._id;
                          
                          return (
                            <div 
                              key={sym._id}
                              onClick={() => !isTaken && setSelectedSymbol(sym)}
                              style={{
                                padding: '0.8rem',
                                background: isSelected ? '#eff6ff' : 'white',
                                borderRadius: '16px',
                                border: isSelected ? '2px solid var(--accent-blue)' : '1px solid #e2e8f0',
                                cursor: isTaken ? 'not-allowed' : 'pointer',
                                opacity: isTaken ? 0.3 : 1,
                                transition: '0.2s',
                                textAlign: 'center',
                                position: 'relative'
                              }}
                              title={isTaken ? `Reserved by another contender` : sym.name}
                            >
                              <img src={getDocUrl(sym.image)} alt={sym.name} style={{ width: '40px', height: '40px', objectFit: 'contain' }} />
                              {isSelected && <div style={{ position: 'absolute', top: '-5px', right: '-5px', background: 'var(--accent-emerald)', color: 'white', borderRadius: '50%', width: '18px', height: '18px', fontSize: '0.7rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>✓</div>}
                            </div>
                          );
                        })}
                      </div>
                      
                      {selectedSymbol && (
                        <div style={{ marginTop: '1.2rem', padding: '0.8rem', background: 'white', borderRadius: '12px', fontSize: '0.8rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span style={{ fontWeight: 600, color: 'var(--text-muted)' }}>SELECTED_NODE:</span>
                          <strong style={{ color: 'var(--accent-blue)' }}>{selectedSymbol.name.toUpperCase()}</strong>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Status Toast */}
                  {applyStatus && (
                    <div style={{
                      padding: '1rem 1.5rem',
                      borderRadius: '16px',
                      marginBottom: '1.5rem',
                      background: applyStatus.type === 'success' ? '#ecfdf5' : '#fef2f2',
                      border: `1px solid ${applyStatus.type === 'success' ? '#6ee7b7' : '#fca5a5'}`,
                      color: applyStatus.type === 'success' ? '#065f46' : '#991b1b',
                      fontSize: '0.85rem',
                      fontWeight: 600,
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: '0.75rem',
                      animation: 'fadeIn 0.3s ease'
                    }}>
                      <span style={{ fontSize: '1.1rem', flexShrink: 0 }}>{applyStatus.type === 'success' ? '✓' : '✕'}</span>
                      <span>{applyStatus.message}</span>
                    </div>
                  )}

                  {/* Nomination Window Check */}
                  {(() => {
                    const now = new Date();
                    now.setHours(0,0,0,0);
                    
                    const start = selectedElection.nominationStartDate ? new Date(selectedElection.nominationStartDate) : null;
                    const end = selectedElection.nominationEndDate ? new Date(selectedElection.nominationEndDate) : null;
                    
                    if (start) start.setHours(0,0,0,0);
                    if (end) end.setHours(0,0,0,0);
                    
                    if (start && now < start) {
                      return (
                        <div style={{ padding: '1.2rem', background: '#fef3c7', borderRadius: '18px', border: '1px solid #fcd34d', display: 'flex', alignItems: 'center', gap: '1rem', color: '#92400e' }}>
                          <Timeline style={{ fontSize: '1.5rem' }} />
                          <div>
                            <strong style={{ display: 'block', fontSize: '0.9rem' }}>NOMINATION_PENDING</strong>
                            <span style={{ fontSize: '0.75rem' }}>Window opens on {start.toLocaleDateString()}.</span>
                          </div>
                        </div>
                      );
                    }
                    
                    if (end && now > end) {
                      return (
                        <div style={{ padding: '1.2rem', background: '#f1f5f9', borderRadius: '18px', border: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', gap: '1rem', color: '#64748b' }}>
                          <Security style={{ fontSize: '1.5rem' }} />
                          <div>
                            <strong style={{ display: 'block', fontSize: '0.9rem' }}>WINDOW_CLOSED</strong>
                            <span style={{ fontSize: '0.75rem' }}>The legal nomination period has expired.</span>
                          </div>
                        </div>
                      );
                    }

                    // Original logic for declaration
                    if (isApplied(selectedElection._id, selectedSegment.code || selectedSegment.number || selectedSegment.name)) {
                      return (
                        <div style={{ padding: '1.2rem', background: '#ecfdf5', borderRadius: '18px', border: '1px solid #6ee7b7', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                          <VerifiedUser style={{ color: 'var(--accent-emerald)', fontSize: '1.5rem' }} />
                          <div>
                            <strong style={{ display: 'block', color: '#065f46', fontSize: '0.9rem' }}>Candidacy Declared</strong>
                            <span style={{ fontSize: '0.75rem', color: '#047857' }}>Your application for this division is pending review.</span>
                          </div>
                        </div>
                      );
                    } else if (confirmApply) {
                      return (
                        <div style={{ background: '#f8fafc', borderRadius: '20px', border: '1px solid #e2e8f0', overflow: 'hidden', animation: 'fadeIn 0.3s ease' }}>
                          <div style={{ padding: '1.5rem', borderBottom: '1px solid #e2e8f0' }}>
                            <h4 style={{ margin: '0 0 0.5rem', fontSize: '1rem', color: 'var(--text-main)' }}>Confirm Candidacy Declaration</h4>
                            <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: '1.6' }}>
                              You are about to declare candidacy for <strong style={{ color: 'var(--text-main)' }}>{selectedSegment.name}</strong> in <strong style={{ color: 'var(--text-main)' }}>{selectedElection.electionName}</strong>. This action will be recorded and sent for official review.
                            </p>
                          </div>
                          <div style={{ padding: '1.2rem', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.8rem' }}>
                            <button
                              onClick={() => setConfirmApply(false)}
                              style={{ padding: '0.9rem', background: 'white', border: '1px solid #e2e8f0', borderRadius: '14px', fontWeight: 700, cursor: 'pointer', color: 'var(--text-muted)', fontSize: '0.85rem' }}
                            >
                              Cancel
                            </button>
                            <button
                              onClick={handleApply}
                              disabled={applying}
                              style={{ padding: '0.9rem', background: applying ? '#93c5fd' : '#2563eb', color: 'white', border: 'none', borderRadius: '14px', fontWeight: 800, cursor: applying ? 'not-allowed' : 'pointer', fontSize: '0.85rem', transition: '0.2s', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}
                            >
                              {applying ? (
                                <><span style={{ display: 'inline-block', width: '14px', height: '14px', border: '2px solid white', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }}></span> Processing...</>
                              ) : 'Confirm Declaration'}
                            </button>
                          </div>
                        </div>
                      );
                    } else {
                      return (
                        <button
                          onClick={() => setConfirmApply(true)}
                          style={{ width: '100%', padding: '1.2rem', background: '#2563eb', color: 'white', border: 'none', borderRadius: '18px', fontWeight: 800, cursor: 'pointer', transition: '0.3s', fontSize: '0.95rem', letterSpacing: '0.3px' }}
                        >
                          Declare Candidacy in this Division
                        </button>
                      );
                    }
                  })()}
                </div>
              ) : (
                <div className="radar-waiting" style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-muted)' }}>
                  <Timeline className="pulse" style={{ fontSize: '3rem', opacity: 0.1, marginBottom: '1rem' }} />
                  <p style={{ fontSize: '0.9rem' }}>Select a jurisdiction node to initiate intelligence radar.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="registry-container" style={{ maxWidth: '1400px', margin: '0 auto', padding: '2rem' }}>
      <header className="registry-header" style={{ border: 'none', marginBottom: '3rem' }}>
        <div className="registry-header-text">
          <h1 style={{ fontSize: '2.5rem', letterSpacing: '-1px' }}>Electoral <span>Command.</span></h1>
          <p style={{ fontSize: '1.1rem', opacity: 0.7 }}>Browse active institutional sessions and declare your intent for candidacy.</p>
        </div>
      </header>

      <div className="sovereign-discovery-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(420px, 1fr))', gap: '2.5rem' }}>
        {elections.length > 0 ? elections.map((election) => (
          <div key={election._id} className="sovereign-session-card" style={{ background: 'white', borderRadius: '32px', border: '1px solid #e2e8f0', overflow: 'hidden', transition: '0.4s cubic-bezier(0.4, 0, 0.2, 1)', position: 'relative' }}>
            <div className="card-top" style={{ padding: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div className="card-icon-node" style={{ width: '60px', height: '60px', background: '#f1f5f9', borderRadius: '20px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--accent-blue)', fontSize: '1.8rem' }}>{getIcon(election.type)}</div>
              <div className="card-badge" style={{ padding: '0.4rem 1rem', background: '#eff6ff', color: 'var(--accent-blue)', borderRadius: '12px', fontSize: '0.7rem', fontWeight: 800, letterSpacing: '1px' }}>{election.type.toUpperCase()}</div>
            </div>
            <div className="card-content" style={{ padding: '0 2rem 2rem 2rem' }}>
              <h3 style={{ margin: '0 0 1.5rem 0', fontSize: '1.4rem', color: 'var(--text-main)', lineHeight: '1.3' }}>{election.electionName}</h3>
              <div className="metric-row" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '2rem' }}>
                <div className="metric-item">
                  <label style={{ display: 'block', fontSize: '0.6rem', color: 'var(--text-muted)', fontWeight: 800, letterSpacing: '0.5px', marginBottom: '0.4rem', textTransform: 'uppercase' }}>JURISDICTION</label>
                  <span style={{ fontWeight: 700, color: 'var(--text-main)', fontSize: '0.95rem' }}>{election.state}</span>
                </div>
                <div className="metric-item">
                  <label style={{ display: 'block', fontSize: '0.6rem', color: 'var(--text-muted)', fontWeight: 800, letterSpacing: '0.5px', marginBottom: '0.4rem', textTransform: 'uppercase' }}>DISTRICT</label>
                  <span style={{ fontWeight: 700, color: 'var(--text-main)', fontSize: '0.95rem' }}>{election.district}</span>
                </div>
                <div className="metric-item highlight">
                  <label style={{ display: 'block', fontSize: '0.6rem', color: 'var(--text-muted)', fontWeight: 800, letterSpacing: '0.5px', marginBottom: '0.4rem', textTransform: 'uppercase' }}>NODES_AVAILABLE</label>
                  <span style={{ fontWeight: 700, color: 'var(--accent-emerald)', fontSize: '0.95rem' }}>{getSubUnits(election).length} Available</span>
                </div>
                <div className="metric-item deadline">
                  <label style={{ display: 'block', fontSize: '0.6rem', color: 'var(--text-muted)', fontWeight: 800, letterSpacing: '0.5px', marginBottom: '0.4rem', textTransform: 'uppercase' }}>NOMINATION_CLOSE</label>
                  <span style={{ fontWeight: 700, color: '#ef4444', fontSize: '0.95rem' }}>{new Date(election.nominationEndDate).toLocaleDateString()}</span>
                </div>
              </div>
              {(() => {
                const now = new Date();
                now.setHours(0,0,0,0);
                const start = election.nominationStartDate ? new Date(election.nominationStartDate) : null;
                const end = election.nominationEndDate ? new Date(election.nominationEndDate) : null;
                
                if (start) start.setHours(0,0,0,0);
                if (end) end.setHours(0,0,0,0);
                
                const isPending = start && now < start;
                const isClosed = end && now > end;

                return (
                  <button 
                    className="btn-sovereign-primary"
                    onClick={() => !isPending && !isClosed && handleSelectElection(election)}
                    style={{ 
                      width: '100%', 
                      padding: '1.2rem', 
                      background: isClosed ? '#f1f5f9' : (isPending ? '#fff7ed' : '#0f172a'), 
                      color: isClosed ? '#94a3b8' : (isPending ? '#9a3412' : 'white'), 
                      border: 'none', 
                      borderRadius: '20px', 
                      fontWeight: 800, 
                      cursor: (isPending || isClosed) ? 'not-allowed' : 'pointer', 
                      transition: '0.3s', 
                      fontSize: '1rem',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '0.75rem'
                    }}
                  >
                    {isPending ? (
                      <><Timeline style={{ fontSize: '1.2rem' }} /> WINDOW_PENDING</>
                    ) : isClosed ? (
                      <><Security style={{ fontSize: '1.2rem' }} /> WINDOW_CLOSED</>
                    ) : 'Initiate Protocol Handshake'}
                  </button>
                );
              })()}
            </div>
          </div>
        )) : (
          <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '6rem', background: 'white', borderRadius: '40px', border: '1px solid #e2e8f0' }}>
            <Security style={{ fontSize: '4rem', opacity: 0.1, display: 'block', margin: '0 auto 1.5rem' }} />
            <h3 style={{ color: 'var(--text-main)', margin: '0 0 0.5rem' }}>No Active Institutional Sessions</h3>
            <p style={{ color: 'var(--text-muted)', margin: 0 }}>Electoral corridors are currently dormant.</p>
          </div>
        )}
      </div>

      <style>{`
        @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes scaleUp { from { opacity: 0; transform: scale(0.95); } to { opacity: 1; transform: scale(1); } }
        @keyframes pulse { 0% { opacity: 1; } 50% { opacity: 0.5; } 100% { opacity: 1; } }
        @keyframes spin { to { transform: rotate(360deg); } }
        .animate-fade-up { animation: fadeIn 0.5s cubic-bezier(0.4, 0, 0.2, 1); }
        .animate-scale-up { animation: scaleUp 0.4s cubic-bezier(0.4, 0, 0.2, 1); }
        .pulse { animation: pulse 2s infinite; }
        .sovereign-session-card:hover { transform: translateY(-8px); border-color: var(--accent-blue); box-shadow: 0 25px 50px -12px rgba(0,0,0,0.1); }
        .btn-sovereign-primary:hover { background: #1e293b !important; transform: translateY(-2px); box-shadow: 0 10px 20px -5px rgba(15,23,42,0.3); }
        .node-unit-card:hover { transform: scale(1.02); }
      `}</style>
    </div>
  );
};

export default AvailableElections;
