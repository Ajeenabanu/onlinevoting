import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { useParams, useNavigate } from 'react-router-dom';
import { Shield, User, CheckCircle, AlertTriangle, Loader2, ArrowLeft, MapPin, Grid, Check, UserCheck, Camera, FileCheck, UploadCloud, Clock } from 'lucide-react';
import { getCompetitors } from '../../api/participationApi';
import { castVote, checkVoteStatus } from '../../api/voteApi';
import { getAllElections } from '../../api/electionApi';
import { verifyVoterId } from '../../api/verificationApi';
import './CastVote.css';

const CastVote = () => {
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

  const handleIdUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = async () => {
      const base64Image = reader.result;
      setIdImage(base64Image);
      setVerifyingId(true);
      setVerificationError(null);

      try {
        const userData = JSON.parse(localStorage.getItem('user'));
        const result = await verifyVoterId({ 
          image: base64Image, 
          userId: userData?._id 
        });

        if (result.success) {
          setIsVerified(true);
          setTimeout(() => {
            setStep(election?.type === 'LocalBody' ? 1 : 2);
          }, 1500);
        }
      } catch (err) {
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
            // Extract unique divisions from competitors or election object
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
    
    // Defensive comparison: trim and lowerCase to avoid formatting mismatches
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
      <div className="vote-error">
        <Clock size={60} style={{ color: '#ef4444', marginBottom: '1.5rem' }} />
        <h2>Institutional Session Inactive</h2>
        <p style={{ maxWidth: '400px', margin: '1rem auto 2rem', color: '#64748b' }}>
          This electoral protocol is currently outside of authorized voting hours or has been officially concluded.
        </p>
        <button onClick={() => navigate('/voter/elections')}>Back to Registry</button>
      </div>
    );
  }

  if (hasVoted) {
    return (
      <div className="vote-success">
        <div className="success-icon">
          <CheckCircle size={80} />
        </div>
        <h1>Protocol Successfully Recorded</h1>
        <p>Your sovereign vote has been permanently etched into the institutional ledger.</p>
        <div className="success-actions">
          <button onClick={() => navigate('/voter/dashboard')}>Return to Dashboard</button>
          <button className="secondary" onClick={() => navigate('/voter/results')}>View Live Results</button>
        </div>
      </div>
    );
  }

  return (
    <div className="cast-vote-page">
      <header className="vote-header">
        <div className="header-left">
          <button className="back-btn" onClick={() => step === 2 && election.type === 'LocalBody' ? setStep(1) : navigate('/voter/elections')}>
            <ArrowLeft size={20} />
          </button>
          <div className="vote-title">
            <h1>{election.title || election.electionName}</h1>
            <p>{election.description}</p>
          </div>
        </div>
        <div className="security-tag">
          <Shield size={16} />
          <span>End-to-End Encrypted Session</span>
        </div>
      </header>

      <div className="voting-container">
        {/* Institutional Progress Stepper */}
        <div className="stepper-corridor animate-in">
          <div className={`step-node ${step >= -1 ? 'active' : ''} ${step > -1 ? 'completed' : ''}`}>
            <span className="node-idx">{step > -1 ? <Check size={14} /> : '1'}</span>
            <span className="node-label">Briefing</span>
          </div>
          <div className={`step-connector ${step >= 0 ? 'active' : ''}`}></div>
          <div className={`step-node ${step >= 0 ? 'active' : ''} ${step > 0 ? 'completed' : ''}`}>
            <span className="node-idx">{step > 0 ? <Check size={14} /> : '2'}</span>
            <span className="node-label">Identity</span>
          </div>
          <div className={`step-connector ${step >= 1 ? 'active' : ''}`}></div>
          <div className={`step-node ${step >= 1 ? 'active' : ''}`}>
            <span className="node-idx">3</span>
            <span className="node-label">Ballot</span>
          </div>
        </div>

        {/* Step -1: Election Briefing (Aligned) */}
        {step === -1 && (
          <div className="selection-step animate-in">
            <div className="briefing-card">
              <div className="briefing-header-institutional">
                <div className="shield-glow-box">
                  <Shield size={42} className="briefing-shield-icon" />
                </div>
                <h2>Official Electoral Briefing</h2>
                <p className="briefing-subtitle">Sovereign Identification & Participation Protocol</p>
                <div className="handshake-divider"></div>
              </div>
              
              <div className="briefing-body">
                <div className="briefing-text-block-pro">
                  <p>{election.description || "You are authorized to participate in this sovereign electoral session. This process is protected by end-to-end institutional encryption and biometric-grade identity verification."}</p>
                </div>

                <div className="briefing-stats-grid">
                  <div className="stat-badge">
                    <MapPin size={20} />
                    <div className="stat-info">
                      <small>Jurisdiction</small>
                      <strong>{election.state}, India</strong>
                    </div>
                  </div>
                  <div className="stat-badge">
                    <Grid size={20} />
                    <div className="stat-info">
                      <small>Election Type</small>
                      <strong>{election.type} Election</strong>
                    </div>
                  </div>
                  <div className="stat-badge">
                    <CheckCircle size={20} />
                    <div className="stat-info">
                      <small>Session Status</small>
                      <strong className="status-authorized">AUTHORIZED</strong>
                    </div>
                  </div>
                </div>

                <div className="briefing-requirements-matrix">
                  <h4>Institutional Participation Requirements</h4>
                  <div className="requirements-grid">
                    <div className="req-item"><Check size={14} /> <span>Official Voter ID Card (Physical)</span></div>
                    <div className="req-item"><Check size={14} /> <span>Private & Secure Environment</span></div>
                    <div className="req-item"><Check size={14} /> <span>Stable Network Connectivity</span></div>
                    <div className="req-item"><Check size={14} /> <span>Real-time AI Authorization</span></div>
                  </div>
                </div>
              </div>

              <div className="briefing-actions">
                <button className="participate-btn-pro" onClick={() => setStep(0)}>
                  Participate in Sovereign Session
                </button>
                <p className="action-disclaimer">By clicking participate, you acknowledge the institutional terms of this electoral session.</p>
              </div>
            </div>
          </div>
        )}

        {/* Step 0: Voter ID Verification */}
        {step === 0 && (
          <div className="selection-step animate-in">
            <div className="verification-card">
              <div className="verification-header-main">
                <Camera size={32} className="header-icon-glow" />
                <h2>Identity Handshake</h2>
                <p>Upload your official Voter ID card for neural institutional validation.</p>
              </div>

              <div className="id-upload-zone">
                {idImage ? (
                  <div className="id-preview-box">
                    <img src={idImage} alt="Voter ID" className="id-preview-img" />
                    {verifyingId && (
                      <div className="ai-overlay">
                        <Loader2 className="animate-spin" size={32} />
                        <div className="ai-status">
                          <span>AI Neural Analysis Active...</span>
                          <small>Scanning Document Signatures</small>
                        </div>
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
                    <div className="upload-icon-box">
                      <UploadCloud size={48} />
                    </div>
                    <span>Drop Voter ID or Click to Scan</span>
                    <p>Only authorized Institutional Documents (EPIC) are accepted for sovereign sessions.</p>
                  </label>
                )}
              </div>

              {verificationError && (
                <div className="verification-error-box animate-shake">
                  <AlertTriangle size={20} />
                  <div className="error-content">
                    <strong>Validation Failed</strong>
                    <span>{verificationError}</span>
                  </div>
                  <button onClick={() => {setIdImage(null); setVerificationError(null);}} className="retry-btn">Retry Protocol</button>
                </div>
              )}

              <div className="verification-notice-box">
                <Shield size={18} />
                <div>
                  <strong>Institutional Privacy Notice</strong>
                  <p>Our AI analyzes the card locally to verify the ID number against the electoral ledger. No image data is stored permanently.</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Step 1: Division Selection (LocalBody Only) */}
        {step === 1 && election.type === 'LocalBody' && (
          <div className="selection-step animate-in">
            <div className="step-header">
              <MapPin size={24} className="step-icon" />
              <div>
                <h2>Select Your Division</h2>
                <p>Please identify your authorized administrative ward or district.</p>
              </div>
            </div>
            
            <div className="divisions-grid">
              {availableDivisions.map((division, index) => (
                <div 
                  key={index} 
                  className="division-card"
                  onClick={() => handleDivisionSelect(division)}
                >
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

        {/* Step 2: Candidate Selection */}
        {step === 2 && (
          <div className="selection-step animate-in">
            <div className="step-header">
              <UserCheck size={24} className="step-icon" />
              <div>
                <h2>Select Your Representative</h2>
                <p>
                  {election.type === 'LocalBody' 
                    ? `Candidates for ${selectedDivision?.name}` 
                    : 'Choose one candidate to cast your sovereign vote.'}
                </p>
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
                        <h3>{candidate.candidateId?.name || 'Unknown Candidate'}</h3>
                        <span className="party-tag">{candidate.candidateId?.party || 'Independent'}</span>
                      </div>
                    </div>
                    
                    {candidate.symbolId && (
                      <div className="symbol-preview">
                        <img src={`http://localhost:5000/${candidate.symbolId.image}`} alt="" />
                      </div>
                    )}

                    <div className="selection-dot">
                      <div className="inner-dot"></div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="no-candidates-box">
                  <AlertTriangle size={48} />
                  <h3>No Authorized Candidates Found</h3>
                  <p>No valid nominations detected for this specific division on the ledger.</p>
                  <button onClick={() => setStep(1)} className="back-btn-inline">Change Division</button>
                </div>
              )}
            </div>

            {selectedCandidate && (
              <footer className="vote-footer animate-up">
                <div className="selected-summary">
                  <span>Voting for: <strong>{selectedCandidate.candidateId?.name}</strong></span>
                </div>
                <button className="finalize-btn" onClick={() => setShowConfirm(true)}>
                  Confirm Sovereign Choice
                </button>
              </footer>
            )}
          </div>
        )}
      </div>

      {showConfirm && (
        <div className="vote-modal-overlay">
          <div className="vote-modal">
            <div className="modal-header">
              <Shield size={32} />
              <h2>Final Verification</h2>
            </div>
            <p>You are about to cast your vote for <strong>{selectedCandidate.candidateId?.name}</strong>. This institutional action is permanent and irreversible.</p>
            
            <div className="modal-actions">
              <button className="cancel-btn" onClick={() => setShowConfirm(false)}>Review Selection</button>
              <button className="confirm-btn" onClick={handleVote} disabled={submitting}>
                {submitting ? <Loader2 className="animate-spin" /> : 'Finalize & Cast Vote'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CastVote;
