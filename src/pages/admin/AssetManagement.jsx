import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import {
  getAllSymbols,
  createSymbol,
  updateSymbol,
  deleteSymbol
} from '../../api/symbolApi';
import './AdminCommon.css';
import Delete from '@mui/icons-material/Delete';

import Edit from '@mui/icons-material/Edit';
import CloudUpload from '@mui/icons-material/CloudUpload';
import CheckCircle from '@mui/icons-material/CheckCircle';
import Info from '@mui/icons-material/Info';

const AssetManagement = () => {
  const [activeTab, setActiveTab] = useState('view'); // 'view' | 'add'
  const [symbols, setSymbols] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [editingSymbol, setEditingSymbol] = useState(null);

  const [formData, setFormData] = useState({
    name: '',
    image: null,
    imagePreview: null,
    category: 'Independent Party'
  });

  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetchSymbols();
  }, []);

  const fetchSymbols = async () => {
    try {
      setLoading(true);
      const data = await getAllSymbols();
      setSymbols(data);
      setLoading(false);
    } catch (err) {
      setError(err.message || 'Failed to synchronize with electoral ledger.');
      setLoading(false);
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({
          ...prev,
          image: reader.result,
          imagePreview: reader.result
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || (!formData.image && !editingSymbol)) {
      toast.error('Incomplete parameters detection. Name and icon are mandatory.');
      return;
    }

    setIsSubmitting(true);
    try {
      if (editingSymbol) {
        await updateSymbol(editingSymbol._id, {
          name: formData.name,
          image: formData.image,
          category: formData.category
        });
        toast.success('Symbol metadata synchronized successfully.');
      } else {
        await createSymbol({
          name: formData.name,
          image: formData.image,
          category: formData.category
        });
        toast.success('New symbol cluster initialized on the ledger.');
      }

      setFormData({ name: '', image: null, imagePreview: null, category: 'Independent Party' });
      setEditingSymbol(null);
      setActiveTab('view');
      fetchSymbols();
    } catch (err) {
      toast.error(err.message || 'System synchronization error.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to purge this symbol from the sovereign registry?')) {
      try {
        await deleteSymbol(id);
        fetchSymbols();
      } catch (err) {
        toast.error(err.message || 'Institutional purge failure.');
      }
    }
  };

  const startEdit = (symbol) => {
    setEditingSymbol(symbol);
    setFormData({
      name: symbol.name,
      image: null, // Keep null unless user uploads new one
      imagePreview: `http://localhost:5000/${symbol.image}`,
      category: symbol.category || 'Independent Party'
    });
    setActiveTab('add');
  };

  const resetForm = () => {
    setFormData({ name: '', image: null, imagePreview: null, category: 'Independent Party' });
    setEditingSymbol(null);
    if (activeTab === 'add') setActiveTab('view');
  };

  return (
    <div className="registry-container">
      <header className="registry-header">
        <div className="registry-header-text">
          <h2>Asset <span>Management.</span></h2>
          <p>Initialize and synchronize electoral symbols on the sovereign ledger. Ensure high-resolution assets are used for ballot clarity.</p>
        </div>
        <div className="rdm-tabs-container">
          <button
            className={`rdm-tab-btn ${activeTab === 'view' ? 'active' : ''}`}
            onClick={() => setActiveTab('view')}
          >
            Registry Feed
          </button>
          <button
            className={`rdm-tab-btn ${activeTab === 'add' ? 'active' : ''}`}
            onClick={() => {
              setEditingSymbol(null);
              setFormData({ name: '', image: null, imagePreview: null, category: 'Independent Party' });
              setActiveTab('add');
            }}
          >
            Initiate Asset
          </button>
        </div>
      </header>

      {loading ? (
        <div className="state-loading">SYNCHRONIZING_LEDGER...</div>
      ) : activeTab === 'view' ? (
        <div className="registry-data-module animate-fade-up">
          <header className="rdm-command-bar" style={{ background: '#fbfcfe' }}>
            <div className="rdm-title">
              <div className="rdm-live-dot"></div>
              <h3>Active Asset Ledger</h3>
            </div>
            <div className="rdm-meta">
              <small>TOTAL_CLUSTERS: {symbols.length}</small>
            </div>
          </header>

          <div className="module-content">
            {symbols.length === 0 ? (
              <div style={{ padding: '4rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                <Info style={{ fontSize: '3rem', opacity: 0.2, marginBottom: '1rem' }} />
                <p>No symbols detected in the sovereign registry.</p>
              </div>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1.5rem' }}>
                {symbols.map((symbol) => (
                  <div key={symbol._id} className="matrix-module" style={{ transition: '0.3s' }}>
                    <div className="module-content" style={{ textAlign: 'center', padding: '2.5rem 1.5rem' }}>
                      <div style={{
                        width: '90px',
                        height: '90px',
                        margin: '0 auto 1.5rem',
                        background: 'white',
                        border: '1px solid var(--app-border)',
                        borderRadius: '16px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        overflow: 'hidden',
                        boxShadow: '0 8px 16px rgba(0,0,0,0.03)'
                      }}>
                        <img
                          src={`http://localhost:5000/${symbol.image}`}
                          alt={symbol.name}
                          style={{ width: '100%', height: '100%', objectFit: 'contain', padding: '10px' }}
                        />
                      </div>
                      <h4 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '0.5rem', color: 'var(--text-main)' }}>{symbol.name}</h4>
                      <div style={{ display: 'flex', justifyContent: 'center', gap: '0.5rem', marginBottom: '1.5rem' }}>
                        <span style={{ padding: '0.2rem 0.6rem', background: '#f1f5f9', borderRadius: '6px', fontSize: '0.65rem', fontWeight: 700, color: 'var(--text-muted)' }}>{symbol.category?.toUpperCase() || 'INDEPENDENT'}</span>
                        <span style={{ padding: '0.2rem 0.6rem', background: '#eff6ff', borderRadius: '6px', fontSize: '0.65rem', fontWeight: 700, color: 'var(--accent-blue)' }}>ID: {symbol._id.slice(-6).toUpperCase()}</span>
                      </div>

                      <div style={{ display: 'flex', gap: '0.75rem' }}>
                        <button
                          className="btn-view-details"
                          style={{ background: '#f1f5f9', flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem' }}
                          onClick={() => startEdit(symbol)}
                        >
                          <Edit style={{ fontSize: '1rem' }} /> Edit
                        </button>
                        <button
                          className="btn-view-details"
                          style={{ background: '#fef2f2', color: '#ef4444', borderColor: '#fee2e2', flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem' }}
                          onClick={() => handleDelete(symbol._id)}
                        >
                          <Delete style={{ fontSize: '1rem' }} /> Delete
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="dashboard-matrix-sections animate-fade-up" style={{ gridTemplateColumns: '1fr' }}>
          <div className="matrix-module" style={{ maxWidth: '700px', margin: '0 auto' }}>
            <header className="module-header">
              <h3>{editingSymbol ? 'Update Asset Parameters' : 'New Symbol Initiation'}</h3>
              <span>{editingSymbol ? 'SYNC_NODE_v1.0' : 'ASSET_INIT_v1.0'}</span>
            </header>
            <form className="module-content" onSubmit={handleSubmit}>
              <div className="dossier-grid">
                <div className="dossier-item" style={{ marginBottom: '0.5rem' }}>
                  <label>Symbol Identity Anchor (Name)</label>
                  <input
                    className="command-search-input"
                    style={{ paddingLeft: '1.25rem' }}
                    placeholder="e.g., Justice Alliance Cluster"
                    value={formData.name}
                    onChange={(e) => {
                      const value = e.target.value;
                      if (/^[A-Za-z\s]*$/.test(value)) {
                        setFormData({ ...formData, name: value });
                      }
                    }}
                    required
                  />
                </div>

                <div className="dossier-item" style={{ marginBottom: '1.5rem' }}>
                  <label>Electoral Classification (Category)</label>
                  <select
                    className="command-search-input"
                    style={{ paddingLeft: '1.25rem', appearance: 'none', background: '#fbfcfe' }}
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  >
                    <option value="Independent Party">Independent Party</option>
                    <option value="Institutional Party">Institutional Party</option>
                  </select>
                </div>

                <div className="dossier-item">
                  <label>Sovereign Asset (Icon)</label>
                  <div
                    style={{
                      padding: '3rem',
                      border: '2px dashed var(--app-border)',
                      borderRadius: '20px',
                      textAlign: 'center',
                      background: '#fbfcfe',
                      transition: '0.3s',
                      cursor: 'pointer',
                      position: 'relative'
                    }}
                    onMouseOver={(e) => e.currentTarget.style.borderColor = 'var(--accent-blue)'}
                    onMouseOut={(e) => e.currentTarget.style.borderColor = 'var(--app-border)'}
                    onClick={() => document.getElementById('asset-upload').click()}
                  >
                    <input
                      type="file"
                      id="asset-upload"
                      hidden
                      accept="image/*"
                      onChange={handleFileChange}
                    />
                    {formData.imagePreview ? (
                      <div style={{ position: 'relative', display: 'inline-block' }}>
                        <img
                          src={formData.imagePreview}
                          alt="Preview"
                          style={{ width: '120px', height: '120px', objectFit: 'contain', background: 'white', borderRadius: '12px', padding: '10px', border: '1px solid var(--app-border)' }}
                        />
                        <div style={{ position: 'absolute', top: '-10px', right: '-10px', background: 'var(--accent-emerald)', color: 'white', borderRadius: '50%', width: '24px', height: '24px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem' }}><CheckCircle /></div>
                        <p style={{ marginTop: '1rem', fontSize: '0.8rem', color: 'var(--accent-blue)', fontWeight: 600 }}>ASSET_LOADED: READY_FOR_SYNC</p>
                      </div>
                    ) : (
                      <>
                        <CloudUpload style={{ fontSize: '3.5rem', color: 'var(--text-muted)', opacity: 0.3, marginBottom: '1rem' }} />
                        <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>Drag and drop or click to anchor digital asset</p>
                        <small style={{ color: 'var(--text-muted)', opacity: 0.6 }}>SVG, PNG, or JPG suggested (Min 512x512px)</small>
                      </>
                    )}
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                  <button
                    type="button"
                    className="btn-view-details"
                    style={{ background: '#f1f5f9', height: '55px' }}
                    onClick={resetForm}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="btn-view-details"
                    style={{ background: 'var(--text-main)', color: 'white', height: '55px', flex: 2 }}
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? 'Loading...' : editingSymbol ? 'Confirm Changes' : 'Add Symbol'}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AssetManagement;


