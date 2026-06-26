import React, { useEffect, useState } from 'react';
import { 
  Shield, 
  FileText, 
  BadgeCheck, 
  BarChart3, 
  Megaphone, 
  Zap, 
  Activity, 
  Flag,
  ArrowUpRight
} from 'lucide-react';
import { getMyApplications } from '../../api/participationApi';
import { getMyVoteCount } from '../../api/voteApi';
import { getAllElections } from '../../api/electionApi';
import './CandidateDashboard.css';

// Institutional Command Center Synchronized
const CandidateDashboard = () => {
    const [user, setUser] = useState(JSON.parse(localStorage.getItem('user') || '{}'));
    const [applications, setApplications] = useState([]);
    const [elections, setElections] = useState([]);
    const [voteCount, setVoteCount] = useState(0);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                const [appsData, electionsData, votesData] = await Promise.all([
                    getMyApplications(),
                    getAllElections(),
                    getMyVoteCount()
                ]);
                setApplications(appsData);
                setElections(electionsData);
                setVoteCount(votesData.count || 0);
            } catch (error) {
                console.error('Institutional Handshake Failure:', error);
            } finally {
                setLoading(false);
            }
        };
        fetchDashboardData();
    }, []);

    const activeCandidacies = applications.filter(a => a.applicationStatus === 'approved').length;
    const pendingReviews = applications.filter(a => a.applicationStatus === 'pending').length;
    const liveElections = elections.filter(e => {
        const now = new Date();
        const today = now.toLocaleDateString('en-CA');
        const pollingDate = e.pollingDate ? new Date(e.pollingDate).toLocaleDateString('en-CA') : null;
        const votingDate = e.votingDate ? new Date(e.votingDate).toLocaleDateString('en-CA') : null;
        const resultDeclDate = e.resultDeclarationDate ? new Date(e.resultDeclarationDate).toLocaleDateString('en-CA') : null;
        const resultDate = e.resultDate ? new Date(e.resultDate).toLocaleDateString('en-CA') : null;
        
        return (today === pollingDate || today === votingDate || today === resultDeclDate || today === resultDate);
    }).length;

    const milestones = [
        { title: 'Identity Handshake', date: 'COMPLETED', desc: 'Sovereign biometric node verification successful.', active: true },
        { title: 'Candidacy Declaration', date: applications.length > 0 ? 'SYNCHRONIZED' : 'PENDING', desc: 'Registry of institutional intent for current cycle.', active: applications.length > 0 },
        { title: 'Nomination Audit', date: activeCandidacies > 0 ? 'AUTHORIZED' : 'REVIEWING', desc: 'Institutional clearance for ballot inclusion.', active: activeCandidacies > 0 },
        { title: 'Electoral Participation', date: voteCount > 0 ? 'PARTICIPATED' : 'DORMANT', desc: 'Verification of personal sovereign vote.', active: voteCount > 0 },
    ];

    if (loading) {
        return (
            <div className="candidate-command-center" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '80vh' }}>
                <div className="state-loading">INITIATING_COMMAND_STREAM...</div>
            </div>
        );
    }

    return (
        <div className="candidate-command-center">
            <header className="command-header-node">
                <h1>Candidate <span>Command.</span></h1>
                <p>Welcome, {user.name}. Your institutional node is synchronized with the sovereign ledger.</p>
            </header>

            <div className="command-metrics-grid">
                <div className="command-card">
                    <div className="command-pulse-dot"></div>
                    <div className="command-card-icon"><Shield size={28} /></div>
                    <div className="command-card-value">{activeCandidacies.toString().padStart(2, '0')}</div>
                    <div className="command-card-label">Active Candidacies</div>
                </div>

                <div className="command-card">
                    <div className="command-card-icon"><Zap size={28} /></div>
                    <div className="command-card-value">{pendingReviews.toString().padStart(2, '0')}</div>
                    <div className="command-card-label">Pending Audits</div>
                </div>

                <div className="command-card">
                    <div className="command-card-icon"><Activity size={28} /></div>
                    <div className="command-card-value">{liveElections.toString().padStart(2, '0')}</div>
                    <div className="command-card-label">Live Sessions</div>
                </div>

                <div className="command-card">
                    <div className="command-card-icon"><BarChart3 size={28} /></div>
                    <div className="command-card-value">{voteCount.toString().padStart(2, '0')}</div>
                    <div className="command-card-label">Sovereign Votes</div>
                </div>
            </div>

            <div className="command-matrix">
                <div className="matrix-block">
                    <h3><FileText /> Institutional Registry</h3>
                    <div className="institutional-log">
                        {applications.length > 0 ? applications.map((app, idx) => (
                            <div key={idx} className="log-node">
                                <div className="log-node-meta">
                                    <span className="log-node-status">{app.applicationStatus.toUpperCase()}</span>
                                    <span className="log-node-time">NODE_ID: {app._id.slice(-6).toUpperCase()}</span>
                                </div>
                                <div className="log-node-content">
                                    <strong>{app.electionId?.electionName}</strong>
                                    <p style={{ margin: '4px 0 0 0', opacity: 0.7, fontSize: '0.8rem' }}>{app.segmentName || app.divisionName} • {app.electionId?.type}</p>
                                </div>
                            </div>
                        )) : (
                            <div className="log-node" style={{ justifyContent: 'center', padding: '4rem' }}>
                                <p style={{ opacity: 0.5, fontStyle: 'italic' }}>No electoral applications discovered in the active ledger.</p>
                            </div>
                            
                        )}
                    </div>
                </div>

                <div className="matrix-block">
                    <h3><Flag /> Protocol Milestones</h3>
                    <div className="milestone-tracker">
                        {milestones.map((m, idx) => (
                            <div key={idx} className={`milestone-item ${m.active ? 'active' : ''}`}>
                                <span className="milestone-date">{m.date}</span>
                                <div className="milestone-title">{m.title}</div>
                                <p className="milestone-desc">{m.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CandidateDashboard;
