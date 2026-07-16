import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  Shield, 
  User, 
  CheckCircle, 
  AlertTriangle, 
  Loader2, 
  ArrowLeft, 
  MapPin, 
  Grid, 
  Check, 
  UserCheck, 
  Camera, 
  FileCheck, 
  UploadCloud,
  Zap,
  Fingerprint
} from 'lucide-react';
import { getCompetitors } from '../../api/participationApi';
import { castVote, checkVoteStatus } from '../../api/voteApi';
import { getAllElections } from '../../api/electionApi';
import { verifyVoterId } from '../../api/verificationApi';
import '../voter/CastVote.css'; // Reusing CSS but adding candidate-specific classes below

const CandidateCastVote = () => {
  const { electionId } = useParams();
  const navigate = useNavigate();
  const [election, setElection] = useState(null);
  const [candidates, setCandidates] = useState([]);
  const [allCompetitors, setAllCompetitors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [hasVoted, setHasVoted] = useState(false);
  const [selectedCandidate, setSelectedCandidate] = useState(null);
  const [showConfirm, setShowConfirm] = useState(false);
  
  // Multi-step flow
  const [step, setStep] = useState(-1); // -1: Briefing, 0: ID Verification, 1: Division/Segment Selection, 2: Candidate Selection
  const [selectedDivision, setSelectedDivision] = useState(null);
  const [availableDivisions, setAvailableDivisions] = useState([]);
  
  // Verification State
  const [isVerified, setIsVerified] = useState(false);
  const [idImage, setIdImage] = useState(null);
  const [verifyingId, setVerifyingId] = useState(false);
  const [verificationError, setVerificationError] = useState(null);

  const candidateData = JSON.parse(localStorage.getItem('userProfile') || '{}');

  const handleIdUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = async () => {
      const base64Image = reader.result;
      setIdImage(base64Image);
      setIsVerified(false);
      setVerifyingId(true);
      setVerificationError(null);

      try {
        const result = await verifyVoterId({ 
          image: base64Image
        });

        if (result.success) {
          setIsVerified(true);
          setTimeout(() => {
            setStep(election?.type === 'LocalBody' ? 1 : 2);
          }, 1500);
        } else {
          setIsVerified(false);
          setVerificationError(result.message || 'Identity is not authorized.');
        }
      } catch (err) {
        setIsVerified(false);
        setVerificationError(err.message || 'Identity verification failed.');
      } finally {
        setVerifyingId(false);
      }
    };
    reader.readAsDataURL(file);
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        const allElections = await getAllElections();
        const currentElection = allElections.find(e => e._id === electionId);
        setElection(currentElection);

        if (!currentElection) {
          setLoading(false);
          return;
        }

        // Check if session is actually active (Robust check)
        const now = new Date();
        let start = currentElection.startTime ? new Date(currentElection.startTime) : null;
        let end = currentElection.endTime ? new Date(currentElection.endTime) : null;

        if (!start && (currentElection.votingDate || currentElection.pollingDate)) {
          const baseDate = new Date(currentElection.votingDate || currentElection.pollingDate);
          start = new Date(baseDate.setHours(7, 0, 0, 0));
        }
        if (!end && (currentElection.votingDate || currentElection.pollingDate)) {
          const baseDate = new Date(currentElection.votingDate || currentElection.pollingDate);
          end = new Date(baseDate.setHours(18, 0, 0, 0));
        }

        const checkLiveStatus = () => {
          if (currentElection.status === 'ongoing') return true;
          if (currentElection.status === 'completed' || currentElection.isResultPublished) return false;

          const today = now.toLocaleDateString('en-CA');
          const pollDate = currentElection.pollingDate ? new Date(currentElection.pollingDate).toLocaleDateString('en-CA') : null;
          const voteDate = currentElection.votingDate ? new Date(currentElection.votingDate).toLocaleDateString('en-CA') : null;

          if (today === pollDate || today === voteDate) return true;

          if (start && end) {
            return now >= start && now <= end;
          }
          return false;
        };

        if (!checkLiveStatus()) {
          setLoading(false);
          setElection({ ...currentElection, isInactive: true });
          return;
        }

        const status = await checkVoteStatus(electionId);
        setHasVoted(status.hasVoted);

        if (!status.hasVoted) {
          const response = await getCompetitors({ electionId, applicationStatus: 'approved' });
          const competitors = Array.isArray(response) ? response : (response.candidates || []);
          setAllCompetitors(competitors);

          if (currentElection.type === 'LocalBody') {
            const divisions = currentElection.divisions?.length > 0 
              ? currentElection.divisions 
              : Array.from(new Set(competitors.map(c => c.divisionName))).map(name => ({ name }));
            setAvailableDivisions(divisions);
          } else {
            setCandidates(competitors);
          }
        }
      } catch (error) {
        console.error('Data Fetch Failure:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [electionId]);

  const handleDivisionSelect = (division) => {
    setSelectedDivision(division);
    const competitorsArray = Array.isArray(allCompetitors) ? allCompetitors : [];
    const divisionCandidates = competitorsArray.filter(c => {
      const cDiv = String(c.divisionName || '').trim().toLowerCase();
      const sDiv = String(division.name || '').trim().toLowerCase();
      return cDiv === sDiv;
    });
    
    setCandidates(divisionCandidates);
    setStep(2);
  };

  const handleVote = async () => {
    if (!selectedCandidate) return;
    
    setSubmitting(true);
    try {
      await castVote({
        electionId,
        candidateId: selectedCandidate.candidateId._id,
        segmentName: selectedCandidate.segmentName,
        segmentCode: selectedCandidate.segmentCode,
        divisionName: selectedCandidate.divisionName
      });
      setHasVoted(true);
      setShowConfirm(false);
    } catch (error) {
      toast.error(error.message || 'Electoral protocol failed.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="vote-loading">
        <Loader2 className="animate-spin" size={48} />
        <p>Synchronizing with Sovereign Ledger...</p>
      </div>
    );
  }

  if (!election || election.isInactive) {
    return (
      <div className="vote-error candidate-style">
        <Clock size={60} style={{ color: '#ef4444', marginBottom: '1.5rem' }} />
        <h2>Institutional Session Inactive</h2>
        <p style={{ maxWidth: '400px', margin: '1rem auto 2rem', color: '#64748b' }}>
          This electoral protocol is currently outside of authorized voting hours or has been officially concluded.
        </p>
        <button 
          onClick={() => navigate('/candidate/my-elections')}
          style={{ background: '#0f172a', color: 'white', padding: '12px 32px', borderRadius: '8px', border: 'none', cursor: 'pointer', fontWeight: 600 }}
        >
          Return to Desk
        </button>
      </div>
    );
  }

  if (hasVoted) {
    return (
      <div className="vote-success candidate-success">
        <div className="success-icon">
          <CheckCircle size={80} />
        </div>
        <h1>Candidate Vote Recorded</h1>
        <p>Your sovereign participation as a candidate has been permanently etched into the institutional ledger.</p>
        <div className="success-actions">
          <button onClick={() => navigate('/candidate/my-elections')}>Return to Desk</button>
          <button className="secondary" onClick={() => navigate('/voter/results')}>View Live Results</button>
        </div>
      </div>
    );
  }

  return (
    <div className="cast-vote-page candidate-voting">
      <header className="vote-header candidate-style">
        <div className="header-left">
          <button className="back-btn" onClick={() => step === 2 && election.type === 'LocalBody' ? setStep(1) : navigate('/candidate/my-elections')}>
            <ArrowLeft size={20} />
          </button>
          <div className="vote-title">
            <div className="candidate-access-badge">
              <Zap size={14} />
              <span>CANDIDATE_ACCESS_NODE</span>
            </div>
            <h1>{election.electionName || election.title}</h1>
            <p>{election.description}</p>
          </div>
        </div>
        <div className="desk-identity-pill">
            <Fingerprint size={16} />
            <span>{candidateData.name}</span>
        </div>
      </header>

      <div className="voting-container">
        {/* Progress Stepper */}
        <div className="stepper-corridor candidate-stepper">
          <div className={`step-node ${step >= -1 ? 'active' : ''} ${step > -1 ? 'completed' : ''}`}>
            <span className="node-idx">{step > -1 ? <Check size={14} /> : '1'}</span>
            <span className="node-label">Protocol Briefing</span>
          </div>
          <div className={`step-connector ${step >= 0 ? 'active' : ''}`}></div>
          <div className={`step-node ${step >= 0 ? 'active' : ''} ${step > 0 ? 'completed' : ''}`}>
            <span className="node-idx">{step > 0 ? <Check size={14} /> : '2'}</span>
            <span className="node-label">Credential Verification</span>
          </div>
          <div className={`step-connector ${step >= 1 ? 'active' : ''}`}></div>
          <div className={`step-node ${step >= 1 ? 'active' : ''}`}>
            <span className="node-idx">3</span>
            <span className="node-label">Sovereign Ballot</span>
          </div>
        </div>

        {/* Briefing */}
        {step === -1 && (
          <div className="selection-step animate-in">
            <div className="briefing-card candidate-briefing">
              <div className="briefing-header-institutional">
                <div className="shield-glow-box">
                  <Shield size={42} />
                </div>
                <h2>Candidate Participation Protocol</h2>
                <p className="briefing-subtitle">Verify your identity node to initiate sovereign voting.</p>
                <div className="handshake-divider"></div>
              </div>
              
              <div className="briefing-body">
                <div className="briefing-text-block-pro">
                  <p>As an authorized candidate, your participation in the electoral process is vital. This session uses end-to-end cryptographic encryption to protect your choice.</p>
                </div>

                <div className="briefing-stats-grid">
                  <div className="stat-badge">
                    <MapPin size={20} />
                    <div className="stat-info">
                      <small>Node</small>
                      <strong>{election.state}, India</strong>
                    </div>
                  </div>
                  <div className="stat-badge">
                    <Grid size={20} />
                    <div className="stat-info">
                      <small>Session Type</small>
                      <strong>{election.type}</strong>
                    </div>
                  </div>
                  <div className="stat-badge">
                    <CheckCircle size={20} />
                    <div className="stat-info">
                      <small>Status</small>
                      <strong className="status-authorized">AUTHORIZED</strong>
                    </div>
                  </div>
                </div>
              </div>

              <div className="briefing-actions">
                <button className="participate-btn-pro candidate-btn" onClick={() => setStep(0)}>
                  INITIATE VOTING PROTOCOL
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ID Verification */}
        {step === 0 && (
          <div className="selection-step animate-in">
            <div className="verification-card candidate-v-card">
              <div className="verification-header-main">
                <Camera size={32} />
                <h2>Credential Handshake</h2>
                <p>Upload your institutional Voter ID for neural validation.</p>
              </div>

              <div className="id-upload-zone">
                {idImage ? (
                  <div className="id-preview-box">
                    <img src={idImage} alt="Voter ID" className="id-preview-img" />
                    {verifyingId && (
                      <div className="ai-overlay">
                        <Loader2 className="animate-spin" size={32} />
                        <span>AI Neural Analysis...</span>
                      </div>
                    )}
                    {isVerified && (
                      <div className="verification-success-overlay">
                        <CheckCircle size={48} />
                        <span>Identity Authenticated</span>
                      </div>
                    )}
                  </div>
                ) : (
                  <label className="upload-placeholder">
                    <input type="file" accept="image/*" onChange={handleIdUpload} hidden />
                    <div className="upload-icon-box"><UploadCloud size={48} /></div>
                    <span>Scan Institutional ID</span>
                  </label>
                )}
              </div>

              {verificationError && (
                <div className="verification-error-box animate-shake">
                  <AlertTriangle size={20} />
                  <span>{verificationError}</span>
                  <button onClick={() => {setIdImage(null); setVerificationError(null);}} className="retry-btn">Retry</button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Division Selection */}
        {step === 1 && election.type === 'LocalBody' && (
          <div className="selection-step animate-in">
            <div className="step-header">
              <MapPin size={24} />
              <div>
                <h2>Identify Your Jurisdiction</h2>
                <p>Select your authorized administrative node.</p>
              </div>
            </div>
            
            <div className="divisions-grid">
              {availableDivisions.map((division, index) => (
                <div key={index} className="division-card" onClick={() => handleDivisionSelect(division)}>
                  <div className="division-info">
                    <span className="division-number">{division.number || index + 1}</span>
                    <h3>{division.name}</h3>
                  </div>
                  <ArrowLeft className="rotate-180" size={20} />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Candidate Selection */}
        {step === 2 && (
          <div className="selection-step animate-in">
            <div className="step-header">
              <UserCheck size={24} />
              <div>
                <h2>Cast Your Ballot</h2>
                <p>Select your representative for this sovereign segment.</p>
              </div>
            </div>

            <div className="candidates-grid">
              {candidates.length > 0 ? (
                candidates.map((candidate) => (
                  <div 
                    key={candidate._id} 
                    className={`candidate-card-new ${selectedCandidate?._id === candidate._id ? 'selected' : ''}`}
                    onClick={() => setSelectedCandidate(candidate)}
                  >
                    <div className="candidate-profile-box">
                      <div className="candidate-img">
                        {candidate.candidateId?.profileImage ? (
                          <img src={`http://localhost:5000/${candidate.candidateId.profileImage}`} alt="" />
                        ) : (
                          <User size={30} />
                        )}
                      </div>
                      <div className="candidate-name-info">
                        <h3>{candidate.candidateId?.name}</h3>
                        <span className="party-tag">{candidate.candidateId?.party || 'Independent'}</span>
                      </div>
                    </div>
                    {candidate.symbolId && (
                      <div className="symbol-preview">
                        <img src={`http://localhost:5000/${candidate.symbolId.image}`} alt="" />
                      </div>
                    )}
                    <div className="selection-dot"><div className="inner-dot"></div></div>
                  </div>
                ))
              ) : (
                <div className="no-candidates-box">
                  <AlertTriangle size={48} />
                  <h3>No Contenders Found</h3>
                  <button onClick={() => setStep(1)} className="back-btn-inline">Change Node</button>
                </div>
              )}
            </div>

            {selectedCandidate && (
              <footer className="vote-footer animate-up candidate-footer">
                <div className="selected-summary">
                  <span>Choice: <strong>{selectedCandidate.candidateId?.name}</strong></span>
                </div>
                <button className="finalize-btn" onClick={() => setShowConfirm(true)}>
                  Finalize Sovereign Choice
                </button>
              </footer>
            )}
          </div>
        )}
      </div>

      {showConfirm && (
        <div className="vote-modal-overlay">
          <div className="vote-modal">
            <div className="modal-header"><Shield size={32} /><h2>Final Authorization</h2></div>
            <p>You are about to cast your vote for <strong>{selectedCandidate.candidateId?.name}</strong>. This institutional action is permanent.</p>
            <div className="modal-actions">
              <button className="cancel-btn" onClick={() => setShowConfirm(false)}>Review Choice</button>
              <button className="confirm-btn candidate-confirm" onClick={handleVote} disabled={submitting}>
                {submitting ? <Loader2 className="animate-spin" /> : 'Sign & Cast Vote'}
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        .candidate-voting { background: #fbfcfe; }
        .candidate-style { background: white; border-bottom: 2px solid #eff6ff; }
        .candidate-access-badge { display: flex; alignItems: center; gap: 6px; background: #eff6ff; color: #2563eb; padding: 4px 10px; border-radius: 6px; font-size: 0.65rem; font-weight: 800; margin-bottom: 8px; width: fit-content; border: 1px solid #dbeafe; }
        .desk-identity-pill { display: flex; alignItems: center; gap: 8px; background: #0f172a; color: white; padding: 8px 16px; border-radius: 100px; font-size: 0.85rem; font-weight: 700; }
        .candidate-stepper { border: 1px solid #dbeafe; background: #f8fafc; }
        .candidate-btn { background: #2563eb !important; }
        .candidate-btn:hover { background: #1d4ed8 !important; }
        .candidate-footer { background: #0f172a; border: 1px solid rgba(255,255,255,0.1); }
        .candidate-confirm { background: #2563eb !important; }
      `}</style>
    </div>
  );
};

export default CandidateCastVote;
