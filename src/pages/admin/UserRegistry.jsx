import React, { useState, useEffect } from 'react';
import { getAllUsers } from '../../api/authApi';
import './AdminCommon.css';

const UserRegistry = () => {
  const [users, setUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedUser, setSelectedUser] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const data = await getAllUsers();
        setUsers(data);
        setFilteredUsers(data);
        console.log(data)
      } catch (err) {
        setError(err.message || 'Identity synchronization failed.');
      } finally {
        setLoading(false);
      }
    };
    fetchUsers();
  }, []);

  useEffect(() => {
    const results = users.filter(user => 
      user.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.voterId?.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredUsers(results);
  }, [searchTerm, users]);

  const getInitials = (name) => name ? name.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase() : '??';

  const closeDossier = () => setSelectedUser(null);

  if (loading) {
    return (
      <div className="registry-container">
        <div className="state-loading">Loading Identity Ledger...</div>
      </div>
    );
  }

  return (
    <div className="registry-container">
      <header className="registry-header">
        <div className="registry-header-text">
          <h2>Citizen <span>Registry.</span></h2>
          <p>Global identifier ledger for authorized voting personnel. Securely manage and verify citizen credentials.</p>
        </div>
      </header>

      <div className="registry-data-module">
        <div className="rdm-command-bar">
          <div className="rdm-title">
            <div className="rdm-live-dot"></div>
            <h3>Active Monitor</h3>
          </div>
          
          <div className="command-search-wrapper">
            <div className="search-icon-stub">🔍</div>
            <input 
              type="text" 
              className="command-search-input" 
              placeholder="Search by name, email or voter ID..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="rdm-meta">
            <small>
              Records: {filteredUsers.length}
            </small>
          </div>
        </div>

        <div className="registry-table-wrapper">
          <table className="registry-ledger">
            <thead>
              <tr>
                <th>Node ID</th>
                <th>Citizen Profile</th>
                <th>Email Address</th>
                <th>Voter ID</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.length > 0 ? filteredUsers.map((user) => (
                <tr key={user._id}>
                  <td className="cell-node-id" style={{ color: 'var(--accent-blue)', fontWeight: 600 }}>
                    {user._id.slice(-8).toUpperCase()}
                  </td>
                  <td className="cell-citizen">
                    <div className="citizen-avatar" style={{ overflow: 'hidden', background: user.profileImage ? 'transparent' : undefined }}>
                      {user.profileImage ? (
                        <img 
                          src={`http://localhost:5000/${user.profileImage}`} 
                          alt={user.name}
                          style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '8px' }}
                        />
                      ) : (
                        getInitials(user.name)
                      )}
                    </div>
                    <div className="citizen-meta">
                      <strong>{user.name}</strong>
                      <small>Verified Citizen</small>
                    </div>
                  </td>
                  <td className="cell-email">{user.email}</td>
                  <td className="cell-voter-id" style={{ fontFamily: 'JetBrains Mono', fontSize: '0.85rem' }}>
                    {user.voterId || 'Pending'}
                  </td>
                  <td>
                    <button 
                      className="btn-view-details"
                      onClick={() => setSelectedUser(user)}
                    >
                      View Details
                    </button>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan="6" style={{ textAlign: 'center', padding: '10rem', color: 'var(--text-muted)' }}>
                    No matching identities found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {selectedUser && (
        <div className="dossier-overlay" onClick={closeDossier}>
          <div className="dossier-drawer" onClick={(e) => e.stopPropagation()}>
            <button className="dossier-close" onClick={closeDossier}>&times;</button>
            <div className="dossier-content">
              <div className="dossier-photo-frame">
                {selectedUser.profileImage ? (
                  <img src={`http://localhost:5000/${selectedUser.profileImage}`} alt="Citizen" />
                ) : (
                  <div style={{ fontSize: '2.5rem', fontWeight: 800, color: 'var(--accent-blue)', fontFamily: 'Outfit' }}>
                    {getInitials(selectedUser.name)}
                  </div>
                )}
              </div>

              <div className="dossier-identity">
                <h4>{selectedUser.name}</h4>
                <p>ID: {selectedUser._id.toUpperCase()}</p>
              </div>

              <div className="dossier-grid">
                <div className="dossier-item">
                  <label>Email Address</label>
                  <span>{selectedUser.email}</span>
                </div>
                <div className="dossier-item">
                  <label>Voter ID Anchor</label>
                  <span>{selectedUser.voterId || 'Pending Verification'}</span>
                </div>
                <div className="dossier-item">
                  <label>Status</label>
                  <span style={{ color: 'var(--accent-emerald)' }}>Authorized Access</span>
                </div>
                <div className="dossier-item">
                  <label>Registration Date</label>
                  <span>{new Date(selectedUser.createdAt).toLocaleDateString()}</span>
                </div>
              </div>

              <div style={{ marginTop: 'auto', borderTop: '1px solid var(--app-border)', paddingTop: '2.5rem' }}>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', lineHeight: 1.6 }}>
                  This citizen identity is securely synchronized with the institutional electoral ledger. Verified at Level 1 Clearance.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserRegistry;