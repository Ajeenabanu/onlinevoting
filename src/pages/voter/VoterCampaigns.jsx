import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { getAllCampaigns, toggleLikeCampaign } from '../../api/campaignApi';
import { Megaphone, Heart, Clock, User as UserIcon, CheckCircle } from 'lucide-react';
import '../voter/VoterDashboard.css';

const VoterCampaigns = () => {
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Get current user to check if they liked
  const currentUser = JSON.parse(localStorage.getItem('user') || '{}');

  useEffect(() => {
    fetchCampaigns();
  }, []);

  const fetchCampaigns = async () => {
    try {
      setLoading(true);
      const data = await getAllCampaigns();
      setCampaigns(data);
    } catch (error) {
      toast.error(error.message || 'Failed to load public assurances.');
    } finally {
      setLoading(false);
    }
  };

  const handleLike = async (id) => {
    try {
      const result = await toggleLikeCampaign(id);
      
      // Update local state without re-fetching everything
      setCampaigns(prev => prev.map(c => {
        if (c._id === id) {
          // If toggled on, add user ID to likes, if off, remove it
          let newLikes = [...(c.likes || [])];
          if (result.isLiked) {
            newLikes.push(currentUser._id);
          } else {
            newLikes = newLikes.filter(uid => uid !== currentUser._id);
          }
          return { ...c, likes: newLikes };
        }
        return c;
      }));

    } catch (error) {
      toast.error(error.message || 'Action failed.');
    }
  };

  if (loading) {
    return (
      <div className="voter-dashboard">
        <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--accent-blue)', fontWeight: 600 }}>
          <span style={{ display: 'inline-block', animation: 'spin 1s linear infinite' }}>⟳</span> INITIATING_LEDGER_SYNC...
        </div>
      </div>
    );
  }

  return (
    <div className="voter-dashboard">
      <header className="voter-header-hero animate-fade-up">
        <div className="hero-content">
          <h1>Public <span>Assurances.</span></h1>
          <p>Review the sovereign manifestos and campaign promises from participating candidates. Your engagement influences the electoral pulse.</p>
        </div>
      </header>

      <div className="voter-matrix animate-fade-up" style={{ animationDelay: '0.1s', marginTop: '2rem' }}>
        {campaigns.length === 0 ? (
          <div style={{ padding: '4rem', textAlign: 'center', background: 'white', borderRadius: '24px', border: '1px solid #e2e8f0', color: 'var(--text-muted)' }}>
            <Megaphone style={{ fontSize: '3rem', opacity: 0.2, marginBottom: '1rem' }} />
            <p>No campaign assurances detected on the public ledger.</p>
          </div>
        ) : (
          <div style={{ display: 'grid', gap: '2rem', maxWidth: '900px', margin: '0 auto' }}>
            {campaigns.map((post) => {
              const isLiked = post.likes?.includes(currentUser._id);
              const likeCount = post.likes?.length || 0;

              return (
                <div key={post._id} style={{ background: 'white', border: '1px solid var(--app-border)', borderRadius: '24px', overflow: 'hidden', boxShadow: '0 8px 24px rgba(0,0,0,0.03)', transition: 'transform 0.3s' }} className="campaign-card">
                  
                  {/* Candidate Header */}
                  <div style={{ padding: '1.5rem 2rem', borderBottom: '1px solid #f1f5f9', display: 'flex', alignItems: 'center', gap: '1rem', background: '#fafbfc' }}>
                    <div style={{ width: '48px', height: '48px', borderRadius: '50%', background: '#e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
                      {post.candidate?.profileImage ? (
                        <img src={`http://localhost:5000/${post.candidate.profileImage}`} alt={post.candidate?.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      ) : (
                        <UserIcon style={{ color: 'var(--text-muted)' }} />
                      )}
                    </div>
                    <div>
                      <h4 style={{ margin: 0, color: 'var(--text-main)', fontSize: '1.05rem', fontWeight: 700 }}>{post.candidate?.name || 'Unknown Candidate'}</h4>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--text-muted)', fontSize: '0.8rem', marginTop: '0.2rem' }}>
                        <span style={{ color: 'var(--accent-blue)' }}>NODE_{post.candidate?._id.slice(-6).toUpperCase()}</span>
                        <span>•</span>
                        <CheckCircle size={12} style={{ color: 'var(--accent-emerald)' }} /> AUTHORIZED
                      </div>
                    </div>
                  </div>

                  {/* Image Asset */}
                  {post.image && (
                    <div style={{ width: '100%', height: '300px', background: '#000', overflow: 'hidden' }}>
                      <img src={`http://localhost:5000/${post.image}`} alt={post.title} style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: 0.9 }} />
                    </div>
                  )}

                  {/* Content Body */}
                  <div style={{ padding: '2rem' }}>
                    <h3 style={{ margin: '0 0 1rem', color: 'var(--text-main)', fontSize: '1.4rem', fontWeight: 800, lineHeight: 1.3 }}>{post.title}</h3>
                    
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '1.5rem', fontWeight: 600 }}>
                      <Clock size={16} />
                      <span>{new Date(post.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}</span>
                    </div>

                    <p style={{ margin: 0, color: '#475569', fontSize: '1rem', lineHeight: '1.8', whiteSpace: 'pre-wrap' }}>
                      {post.content}
                    </p>
                  </div>

                  {/* Action Footer */}
                  <div style={{ padding: '1.2rem 2rem', borderTop: '1px solid #f1f5f9', background: '#fafbfc', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <button 
                      onClick={() => handleLike(post._id)}
                      style={{ 
                        background: isLiked ? '#fef2f2' : 'white', 
                        border: `1px solid ${isLiked ? '#fecaca' : '#e2e8f0'}`, 
                        padding: '0.6rem 1.2rem', 
                        borderRadius: '20px', 
                        display: 'flex', 
                        alignItems: 'center', 
                        gap: '0.6rem', 
                        cursor: 'pointer', 
                        color: isLiked ? '#ef4444' : 'var(--text-muted)',
                        fontWeight: 700,
                        transition: 'all 0.2s',
                        fontSize: '0.9rem'
                      }}
                      onMouseOver={(e) => { if(!isLiked) { e.currentTarget.style.borderColor = '#cbd5e1'; e.currentTarget.style.color = '#ef4444'; }}}
                      onMouseOut={(e) => { if(!isLiked) { e.currentTarget.style.borderColor = '#e2e8f0'; e.currentTarget.style.color = 'var(--text-muted)'; }}}
                    >
                      <Heart size={18} fill={isLiked ? '#ef4444' : 'none'} style={{ transition: '0.2s transform' }} className={isLiked ? 'pop-anim' : ''} />
                      {likeCount} {likeCount === 1 ? 'Endorsement' : 'Endorsements'}
                    </button>

                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                      ID: {post._id.slice(-8).toUpperCase()}
                    </div>
                  </div>

                </div>
              );
            })}
          </div>
        )}
      </div>
      
      <style>{`
        @keyframes pop {
          0% { transform: scale(1); }
          50% { transform: scale(1.3); }
          100% { transform: scale(1); }
        }
        .pop-anim {
          animation: pop 0.3s ease;
        }
        .campaign-card:hover {
          transform: translateY(-4px);
        }
      `}</style>
    </div>
  );
};

export default VoterCampaigns;
