import React, { useEffect, useState } from 'react';
import { 
  Groups, 
  Security, 
  Verified, 
  HowToVote, 
  Timeline, 
  History, 
  Ballot,
  Dns, 
  Lock 
} from '@mui/icons-material';
import { getAllUsers, getCandidateRequests } from '../../api/authApi';
import { adminGetAllApplications } from '../../api/participationApi';
import { getAllElections } from '../../api/electionApi';
import { getGlobalVoteCount } from '../../api/voteApi';
import './AdminDashboard.css';

const AdminDashboard = () => {
    const [stats, setStats] = useState([
        { label: 'Total Electorate', value: '...', icon: <Groups />, change: 'SYNCING', status: 'pending', width: '0%' },
        { label: 'Pending Clearance', value: '...', icon: <Security />, change: 'AUDIT', status: 'pending', width: '0%' },
        { label: 'Approved Nodes', value: '...', icon: <Verified />, change: 'STABLE', status: 'pending', width: '0%' },
        { label: 'Active Ballots', value: '...', icon: <HowToVote />, change: 'LIVE', status: 'pending', width: '0%' },
    ]);
    const [recentLogs, setRecentLogs] = useState([]);
    const [networkStats, setNetworkStats] = useState({
        participation: { label: 'Voter Participation', value: '0%', width: '0%' },
        clearance: { label: 'Candidate Clearance', value: '0%', width: '0%' },
        activity: { label: 'Active Engagement', value: '0%', width: '0%' }
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchAdminMetrics = async () => {
            try {
                const [users, applications, elections, voteData, candidateReqs] = await Promise.all([
                    getAllUsers(),
                    adminGetAllApplications(),
                    getAllElections(),
                    getGlobalVoteCount(),
                    getCandidateRequests()
                ]);

                const pendingRoleReqs = candidateReqs.length;
                const pendingElectionApps = applications.filter(a => a.applicationStatus === 'pending').length;
                const totalPendingClearance = pendingRoleReqs + pendingElectionApps;

                const approvedRoleUsers = users.filter(u => u.role === 'candidate' && u.nodeStatus === 'active').map(u => u._id.toString());
                const approvedElectionUsers = applications.filter(a => a.applicationStatus === 'approved').map(a => a.candidateId._id?.toString() || a.candidateId?.toString());
                
                const uniqueApprovedCandidates = new Set([...approvedRoleUsers, ...approvedElectionUsers]);
                const totalCandidateCount = users.filter(u => u.role === 'candidate').length;
                const totalApprovedCandidates = uniqueApprovedCandidates.size;
                
                const activeBallots = elections.filter(e => e.status !== 'completed' && !e.isResultPublished).length;
                
                const liveElections = elections.filter(e => {
                    if (e.status === 'completed' || e.isResultPublished) return false;
                    if (e.status === 'ongoing') return true;

                    const now = new Date();
                    // Local day boundaries
                    const todayStart = new Date(now.setHours(0,0,0,0)).getTime();
                    const todayEnd = todayStart + 24 * 60 * 60 * 1000 - 1;
                    const currentTime = new Date().getTime();

                    // Precise Time Window (Priority)
                    if (e.startTime && e.endTime) {
                        const start = new Date(e.startTime).getTime();
                        const end = new Date(e.endTime).getTime();
                        return currentTime >= start && currentTime <= end;
                    }

                    // Fallback: Date Match (Today)
                    const pollDate = e.pollingDate ? new Date(e.pollingDate).setHours(0,0,0,0) : null;
                    const voteDate = e.votingDate ? new Date(e.votingDate).setHours(0,0,0,0) : null;
                    
                    return (pollDate === todayStart || voteDate === todayStart);
                }).length;

                setStats([
                    { 
                        label: 'Total Electorate', 
                        value: users.length.toLocaleString(), 
                        icon: <Groups />, 
                        change: 'Nominal', 
                        status: 'nominal', 
                        width: '100%' 
                    },
                    { 
                        label: 'Pending Clearance', 
                        value: totalPendingClearance.toString().padStart(2, '0'), 
                        icon: <Security />, 
                        change: totalPendingClearance > 0 ? 'Action Required' : 'Cleared', 
                        status: totalPendingClearance > 0 ? 'alert' : 'nominal', 
                        width: '100%' 
                    },
                    { 
                        label: 'Approved Candidates', 
                        value: totalApprovedCandidates.toString().padStart(2, '0'), 
                        icon: <Verified />, 
                        change: 'Institutional', 
                        status: 'nominal', 
                        width: '100%' 
                    },
                    { 
                        label: 'Active Ballots', 
                        value: activeBallots.toString().padStart(2, '0'), 
                        icon: <Ballot />, 
                        change: activeBallots > 0 ? 'Live Network' : 'Idle', 
                        status: activeBallots > 0 ? 'nominal' : 'pending', 
                        width: '100%' 
                    }
                ]);

                const totalVotes = voteData.count || 0;
                const participationRate = users.length > 0 ? (totalVotes / users.length) * 100 : 0;
                const clearanceRate = totalCandidateCount > 0 ? (totalApprovedCandidates / totalCandidateCount) * 100 : 0;
                const activityRate = elections.length > 0 ? (liveElections / elections.length) * 100 : 0;

                setNetworkStats({
                    participation: { 
                        label: 'Registered Electorate', 
                        value: `${users.length} TOTAL NODES`, 
                        width: '100%' 
                    },
                    clearance: { 
                        label: 'Candidate Clearance', 
                        value: `${clearanceRate.toFixed(1)}% APPROVED`, 
                        width: `${clearanceRate}%` 
                    },
                    activity: { 
                        label: 'Active Engagement', 
                        value: `${liveElections} LIVE SESSIONS`, 
                        width: `${activityRate}%` 
                    }
                });

                const logs = [];
                // Log most recent users
                users.slice(-3).reverse().forEach(u => {
                    logs.push({
                        time: new Date(u.createdAt).toLocaleTimeString(),
                        msg: `Identity Node Initialized: ${u.name} [${u.role.toUpperCase()}]`
                    });
                });

                // Log candidate requests
                candidateReqs.slice(0, 2).forEach(req => {
                    logs.push({
                        time: 'PENDING',
                        msg: `Clearance Requested: ${req.name} for Candidate Role`
                    });
                });

                if (applications.length > 0) {
                    applications.slice(0, 2).forEach(app => {
                        logs.push({
                            time: new Date(app.createdAt).toLocaleTimeString(),
                            msg: `Candidacy Dispatch: ${app.candidateId?.name || 'Node'} for ${app.electionId?.electionName || 'Session'}`
                        });
                    });
                }
                if (elections.length > 0) {
                    elections.slice(-2).reverse().forEach(e => {
                        logs.push({
                            time: new Date(e.createdAt).toLocaleTimeString(),
                            msg: `Election Protocol Initialized: ${e.electionName}`
                        });
                    });
                }

                setRecentLogs(logs.slice(0, 6));

            } catch (error) {
                console.error('System Audit Failure:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchAdminMetrics();
    }, []);

    if (loading) {
        return (
            <div className="admin-dash-corridor" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '80vh' }}>
                <div className="admin-dash-loading">SYNCHRONIZING_GLOBAL_COMMAND_MATRIX...</div>
            </div>
        );
    }

    return (
        <div className="admin-dash-corridor">
            <header className="admin-dash-header" style={{ textAlign: 'center', borderLeft: 'none', paddingLeft: 0 }}>
                <h2>System <span>Oversight.</span></h2>
                <p style={{ margin: '0.5rem auto' }}>Global oversight metrics and real-time activity for the Sovereign Electoral Network.</p>
            </header>

            <div className="admin-dash-stats-grid">
                {stats.map((stat) => (
                    <div key={stat.label} className={`admin-dash-card ${stat.status}`}>
                        <div className="admin-dash-pulse-dot"></div>
                        <div className="admin-dash-card-icon">{stat.icon}</div>
                        <div className="admin-dash-card-value">{stat.value}</div>
                        <div className="admin-dash-card-label">{stat.label}</div>
                        <div className="admin-dash-status-badge">{stat.change}</div>
                    </div>
                ))}
            </div>

            <div className="admin-dash-matrix-grid">
                <div className="admin-dash-module">
                    <header className="admin-dash-module-header">
                        <h3>Institutional Event Log</h3>
                        <span>REAL-TIME STREAM</span>
                    </header>
                    <div className="admin-dash-module-content">
                        {recentLogs.length > 0 ? recentLogs.map((log, idx) => (
                            <div key={idx} className="admin-dash-log-entry">
                                <span className="admin-dash-log-time">{log.time}</span>
                                <span className="admin-dash-log-msg">{log.msg}</span>
                            </div>
                        )) : (
                            <div className="admin-dash-log-entry">
                                <span className="admin-dash-log-msg" style={{ opacity: 0.5 }}>No recent institutional activity detected in the ledger.</span>
                            </div>
                        )}
                    </div>
                </div>

                <div className="admin-dash-module">
                    <header className="admin-dash-module-header">
                        <h3>Identity Distribution</h3>
                        {/* <span>NETWORK_ANALYTICS_V2</span> */}
                    </header>
                    <div className="admin-dash-graph-container">
                        <div className="admin-dash-graph-info">
                            <div className="graph-info-item">
                                <div className="graph-dot" style={{ background: 'var(--accent-blue)' }}></div>
                                <span>Total Electorate</span>
                                <strong>{stats[0].value}</strong>
                            </div>
                            <div className="graph-info-item">
                                <div className="graph-dot" style={{ background: 'var(--accent-emerald)' }}></div>
                                <span>Approved Candidates</span>
                                <strong>{stats[2].value}</strong>
                            </div>
                        </div>
                        <div className="admin-dash-svg-wrapper">
                            {(() => {
                                const eVal = parseInt(stats[0].value.replace(/,/g, '') || 0) || 0;
                                const aVal = parseInt(stats[2].value.replace(/,/g, '') || 0) || 0;
                                const max = Math.max(eVal, aVal, 5); // Minimum scale of 5 for small numbers
                                const eH = (eVal / max) * 100;
                                const aH = (aVal / max) * 100;
                                
                                return (
                                    <svg viewBox="0 0 400 180" preserveAspectRatio="xMidYMid meet">
                                        <defs>
                                            <linearGradient id="gradBlue" x1="0%" y1="0%" x2="0%" y2="100%">
                                                <stop offset="0%" stopColor="#3b82f6" />
                                                <stop offset="100%" stopColor="#1d4ed8" />
                                            </linearGradient>
                                            <linearGradient id="gradEmerald" x1="0%" y1="0%" x2="0%" y2="100%">
                                                <stop offset="0%" stopColor="#10b981" />
                                                <stop offset="100%" stopColor="#047857" />
                                            </linearGradient>
                                        </defs>
                                        
                                        <line x1="40" y1="30" x2="360" y2="30" stroke="#f1f5f9" strokeWidth="1" />
                                        <line x1="40" y1="80" x2="360" y2="80" stroke="#f1f5f9" strokeWidth="1" />
                                        <line x1="40" y1="130" x2="360" y2="130" stroke="#f1f5f9" strokeWidth="1" />
                                        
                                        <rect x="100" y={130 - eH} width="50" height={eH} rx="6" fill="url(#gradBlue)">
                                            <animate attributeName="height" from="0" to={eH} dur="1s" fill="freeze" />
                                            <animate attributeName="y" from="130" to={130 - eH} dur="1s" fill="freeze" />
                                        </rect>

                                        <rect x="250" y={130 - aH} width="50" height={aH} rx="6" fill="url(#gradEmerald)">
                                            <animate attributeName="height" from="0" to={aH} dur="1.2s" fill="freeze" />
                                            <animate attributeName="y" from="130" to={130 - aH} dur="1.2s" fill="freeze" />
                                        </rect>

                                        <line x1="40" y1="130" x2="360" y2="130" stroke="#e2e8f0" strokeWidth="2" strokeLinecap="round" />
                                        
                                        <text x="125" y="155" textAnchor="middle" fill="#64748b" fontSize="10" fontWeight="700">ELECTORATE</text>
                                        <text x="275" y="155" textAnchor="middle" fill="#64748b" fontSize="10" fontWeight="700">APPROVED</text>
                                    </svg>
                                );
                            })()}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
