import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { getMyCampaigns, createCampaign, updateCampaign, deleteCampaign } from '../../api/campaignApi';
import { Megaphone, Edit3, Trash2, Image as ImageIcon, CheckCircle, Clock, Heart, Type, FileText, UploadCloud } from 'lucide-react';
import '../admin/AdminCommon.css'; // Leverage existing professional styles

const CampaignIntelligence = () => {
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('feed'); // 'feed' | 'compose'
  
  const [editingPost, setEditingPost] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    image: null,
    imagePreview: null
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetchCampaigns();
  }, []);

  const fetchCampaigns = async () => {
    try {
      setLoading(true);
      const data = await getMyCampaigns();
      setCampaigns(data);
    } catch (error) {
      toast.error(error.message || 'Failed to fetch campaign intelligence data.');
    } finally {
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
    if (!formData.title || !formData.content) {
      toast.error('Title and content are mandatory for public assurance.');
      return;
    }

    setIsSubmitting(true);
    try {
      if (editingPost) {
        await updateCampaign(editingPost._id, {
          title: formData.title,
          content: formData.content,
          image: formData.image
        });
        toast.success('Assurance post synchronized successfully.');
      } else {
        await createCampaign({
          title: formData.title,
          content: formData.content,
          image: formData.image
        });
        toast.success('New assurance published to the public ledger.');
      }

      setFormData({ title: '', content: '', image: null, imagePreview: null });
      setEditingPost(null);
      setActiveTab('feed');
      fetchCampaigns();
    } catch (err) {
      toast.error(err.message || 'System synchronization error.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to retract this assurance from the public record?')) {
      try {
        await deleteCampaign(id);
        toast.success('Assurance retracted successfully.');
        fetchCampaigns();
      } catch (err) {
        toast.error(err.message || 'Retraction failure.');
      }
    }
  };

  const startEdit = (post) => {
    setEditingPost(post);
    setFormData({
      title: post.title,
      content: post.content,
      image: null,
      imagePreview: post.image ? `http://localhost:5000/${post.image}` : null
    });
    setActiveTab('compose');
  };

  const resetForm = () => {
    setFormData({ title: '', content: '', image: null, imagePreview: null });
    setEditingPost(null);
    if (activeTab === 'compose') setActiveTab('feed');
  };

  return (
    <div className="registry-container">
      <header className="registry-header">
        <div className="registry-header-text">
          <h2>Campaign <span>Intelligence.</span></h2>
          <p>Publish and manage your public assurances. Institutional blogs directly visible to the electorate.</p>
        </div>
        <div className="rdm-tabs-container">
          <button
            className={`rdm-tab-btn ${activeTab === 'feed' ? 'active' : ''}`}
            onClick={() => setActiveTab('feed')}
          >
            Assurance Feed
          </button>
          <button
            className={`rdm-tab-btn ${activeTab === 'compose' ? 'active' : ''}`}
            onClick={() => {
              setEditingPost(null);
              setFormData({ title: '', content: '', image: null, imagePreview: null });
              setActiveTab('compose');
            }}
          >
            Compose Post
          </button>
        </div>
      </header>

      {loading ? (
        <div className="state-loading">SYNCHRONIZING_CAMPAIGN_DATA...</div>
      ) : activeTab === 'feed' ? (
        <div className="registry-data-module animate-fade-up">
          <header className="rdm-command-bar" style={{ background: '#fbfcfe' }}>
            <div className="rdm-title">
              <div className="rdm-live-dot"></div>
              <h3>Active Public Assurances</h3>
            </div>
            <div className="rdm-meta">
              <small>TOTAL_POSTS: {campaigns.length}</small>
            </div>
          </header>

          <div className="module-content">
            {campaigns.length === 0 ? (
              <div style={{ padding: '4rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                <Megaphone style={{ fontSize: '3rem', opacity: 0.2, marginBottom: '1rem' }} />
                <p>No campaign assurances detected. The public record is currently empty.</p>
              </div>
            ) : (
              <div style={{ display: 'grid', gap: '1.5rem' }}>
                {campaigns.map((post) => (
                  <div key={post._id} style={{ background: 'white', border: '1px solid #e2e8f0', borderRadius: '24px', overflow: 'hidden', boxShadow: '0 8px 24px rgba(0,0,0,0.03)', transition: 'transform 0.3s' }} className="campaign-card">
                    {/* Header with Title and Actions */}
                    <div style={{ padding: '1.5rem 2rem', borderBottom: '1px solid #f1f5f9', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', background: '#fafbfc' }}>
                      <div style={{ flex: 1, paddingRight: '1rem' }}>
                        <h4 style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--text-main)', margin: '0 0 0.5rem 0', lineHeight: 1.3 }}>{post.title}</h4>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem', color: 'var(--text-muted)', fontSize: '0.85rem', fontWeight: 600 }}>
                          <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}><Clock size={14} /> {new Date(post.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}</span>
                          <span style={{ opacity: 0.5 }}>•</span>
                          <span style={{ color: 'var(--accent-emerald)', display: 'flex', alignItems: 'center', gap: '0.3rem' }}><CheckCircle size={14} /> PUBLIC_RECORD</span>
                        </div>
                      </div>
                      <div style={{ display: 'flex', gap: '0.5rem', flexShrink: 0 }}>
                        <button onClick={() => startEdit(post)} style={{ background: 'white', border: '1px solid #e2e8f0', padding: '0.6rem', borderRadius: '12px', cursor: 'pointer', color: 'var(--accent-blue)', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.2s' }} onMouseOver={e => { e.currentTarget.style.background = '#f0f9ff'; e.currentTarget.style.borderColor = 'var(--accent-blue)'; }} onMouseOut={e => { e.currentTarget.style.background = 'white'; e.currentTarget.style.borderColor = '#e2e8f0'; }}>
                          <Edit3 size={18} />
                        </button>
                        <button onClick={() => handleDelete(post._id)} style={{ background: 'white', border: '1px solid #e2e8f0', padding: '0.6rem', borderRadius: '12px', cursor: 'pointer', color: '#ef4444', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.2s' }} onMouseOver={e => { e.currentTarget.style.background = '#fef2f2'; e.currentTarget.style.borderColor = '#fecaca'; }} onMouseOut={e => { e.currentTarget.style.background = 'white'; e.currentTarget.style.borderColor = '#e2e8f0'; }}>
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </div>

                    {/* Optional Image */}
                    {post.image && (
                      <div style={{ width: '100%', height: '280px', background: '#000', overflow: 'hidden' }}>
                        <img src={`http://localhost:5000/${post.image}`} alt={post.title} style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: 0.95 }} />
                      </div>
                    )}

                    {/* Content */}
                    <div style={{ padding: '2rem' }}>
                      <p style={{ margin: 0, fontSize: '1.05rem', color: '#475569', lineHeight: '1.8', whiteSpace: 'pre-wrap' }}>
                        {post.content}
                      </p>
                    </div>

                    {/* Footer / Meta Data */}
                    <div style={{ padding: '1.2rem 2rem', borderTop: '1px solid #f1f5f9', background: '#fafbfc', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', color: '#ef4444', fontWeight: 700, fontSize: '0.95rem', background: '#fef2f2', padding: '0.5rem 1rem', borderRadius: '20px', border: '1px solid #fecaca' }}>
                        <Heart size={18} fill="#ef4444" />
                        <span>{post.likes?.length || 0} {post.likes?.length === 1 ? 'Endorsement' : 'Endorsements'}</span>
                      </div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                        NODE ID: {post._id.slice(-8).toUpperCase()}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="dashboard-matrix-sections animate-fade-up" style={{ gridTemplateColumns: '1fr', padding: '2rem' }}>
          <div className="matrix-module" style={{ maxWidth: '850px', margin: '0 auto', background: 'white', borderRadius: '24px', boxShadow: '0 20px 60px rgba(0,0,0,0.06)', overflow: 'hidden', border: '1px solid #e2e8f0' }}>
            <header className="module-header" style={{ background: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)', borderBottom: '1px solid #e2e8f0', padding: '2.5rem 3rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h3 style={{ fontSize: '1.6rem', color: 'var(--text-main)', margin: '0 0 0.4rem 0', fontWeight: 800, letterSpacing: '-0.02em' }}>
                  {editingPost ? 'Update Assurance Node' : 'Compose Public Assurance'}
                </h3>
                <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.9rem' }}>Deploy official campaign manifestos to the electorate.</p>
              </div>
              <span style={{ fontSize: '0.75rem', fontWeight: 800, color: editingPost ? '#f59e0b' : 'var(--accent-blue)', letterSpacing: '0.1em', background: editingPost ? '#fef3c7' : '#eff6ff', padding: '0.5rem 1rem', borderRadius: '20px' }}>
                {editingPost ? 'EDIT_MODE_ACTIVE' : 'DRAFT_MODE_ACTIVE'}
              </span>
            </header>
            <form className="module-content" onSubmit={handleSubmit} style={{ padding: '3rem' }}>
              <div className="dossier-grid">
                <div className="dossier-item" style={{ marginBottom: '2rem', gridColumn: '1 / -1' }}>
                  <label style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.8rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Type size={16} /> Assurance Headline
                  </label>
                  <input
                    className="command-search-input"
                    style={{ paddingLeft: '1.5rem', height: '64px', fontSize: '1.15rem', fontWeight: 600, background: '#f8fafc', border: '2px solid #e2e8f0', borderRadius: '16px', width: '100%', transition: 'all 0.3s', color: 'var(--text-main)' }}
                    placeholder="e.g., My Vision for the Electorate"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    onFocus={(e) => { e.target.style.background = 'white'; e.target.style.borderColor = 'var(--accent-blue)'; e.target.style.boxShadow = '0 0 0 4px rgba(59, 130, 246, 0.1)'; }}
                    onBlur={(e) => { e.target.style.background = '#f8fafc'; e.target.style.borderColor = '#e2e8f0'; e.target.style.boxShadow = 'none'; }}
                    required
                  />
                </div>

                <div className="dossier-item" style={{ marginBottom: '2.5rem', gridColumn: '1 / -1' }}>
                  <label style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.8rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <FileText size={16} /> Assurance Detail
                  </label>
                  <textarea
                    className="command-search-input"
                    style={{ padding: '1.5rem', height: '260px', resize: 'vertical', fontFamily: 'inherit', lineHeight: '1.8', fontSize: '1.05rem', background: '#f8fafc', border: '2px solid #e2e8f0', borderRadius: '16px', width: '100%', transition: 'all 0.3s', color: 'var(--text-main)' }}
                    placeholder="Detail your promises, manifesto, and assurances to the society..."
                    value={formData.content}
                    onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                    onFocus={(e) => { e.target.style.background = 'white'; e.target.style.borderColor = 'var(--accent-blue)'; e.target.style.boxShadow = '0 0 0 4px rgba(59, 130, 246, 0.1)'; }}
                    onBlur={(e) => { e.target.style.background = '#f8fafc'; e.target.style.borderColor = '#e2e8f0'; e.target.style.boxShadow = 'none'; }}
                    required
                  />
                </div>

                <div className="dossier-item" style={{ gridColumn: '1 / -1' }}>
                  <label style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.8rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <ImageIcon size={16} /> Visual Asset
                  </label>
                  <div
                    style={{
                      padding: '4rem 2rem',
                      border: '2px dashed #cbd5e1',
                      borderRadius: '20px',
                      textAlign: 'center',
                      background: '#f8fafc',
                      transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                      cursor: 'pointer',
                      position: 'relative'
                    }}
                    onMouseOver={(e) => { e.currentTarget.style.borderColor = 'var(--accent-blue)'; e.currentTarget.style.background = '#f0f9ff'; }}
                    onMouseOut={(e) => { e.currentTarget.style.borderColor = '#cbd5e1'; e.currentTarget.style.background = '#f8fafc'; }}
                    onClick={() => document.getElementById('blog-image-upload').click()}
                  >
                    <input
                      type="file"
                      id="blog-image-upload"
                      hidden
                      accept="image/*"
                      onChange={handleFileChange}
                    />
                    {formData.imagePreview ? (
                      <div style={{ position: 'relative', display: 'inline-block' }}>
                        <img
                          src={formData.imagePreview}
                          alt="Preview"
                          style={{ width: '100%', maxWidth: '450px', height: 'auto', borderRadius: '16px', border: '1px solid var(--app-border)', boxShadow: '0 8px 24px rgba(0,0,0,0.1)' }}
                        />
                        <div style={{ position: 'absolute', top: '-12px', right: '-12px', background: 'var(--accent-emerald)', color: 'white', borderRadius: '50%', width: '32px', height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 10px rgba(16, 185, 129, 0.3)' }}><CheckCircle size={18} /></div>
                        <p style={{ marginTop: '1.5rem', fontSize: '0.85rem', color: 'var(--accent-emerald)', fontWeight: 800, letterSpacing: '0.05em' }}>ASSET_ANCHORED</p>
                      </div>
                    ) : (
                      <>
                        <div style={{ width: '70px', height: '70px', background: 'white', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem auto', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}>
                          <UploadCloud style={{ fontSize: '2rem', color: 'var(--accent-blue)' }} />
                        </div>
                        <p style={{ fontSize: '1.2rem', color: 'var(--text-main)', fontWeight: 700, margin: '0 0 0.5rem 0' }}>Click to anchor visual evidence</p>
                        <p style={{ fontSize: '0.95rem', color: 'var(--text-muted)', margin: 0 }}>Supports JPG, PNG, WEBP</p>
                      </>
                    )}
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '1rem', marginTop: '3rem', gridColumn: '1 / -1' }}>
                  <button
                    type="button"
                    className="btn-view-details"
                    style={{ background: '#f1f5f9', color: 'var(--text-main)', height: '60px', flex: 1, fontSize: '1rem', fontWeight: 700, borderRadius: '14px', border: '1px solid #e2e8f0' }}
                    onClick={resetForm}
                  >
                    Cancel Draft
                  </button>
                  <button
                    type="submit"
                    className="btn-view-details"
                    style={{ background: 'var(--accent-blue)', color: 'white', height: '60px', flex: 2, fontSize: '1rem', fontWeight: 700, borderRadius: '14px', border: 'none', boxShadow: '0 4px 14px rgba(59, 130, 246, 0.3)' }}
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? 'Synchronizing...' : editingPost ? 'Update Public Assurance' : 'Publish Assurance'}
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

export default CampaignIntelligence;
