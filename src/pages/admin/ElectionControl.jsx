import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { createElection } from '../../api/electionApi';
import { indiaData } from '../../data/indiaData';
import './AdminCommon.css';
import EventAvailable from '@mui/icons-material/EventAvailable';
import VerifiedUser from '@mui/icons-material/VerifiedUser';
import Domain from '@mui/icons-material/Domain';
import Ballot from '@mui/icons-material/Ballot';
import LocationCity from '@mui/icons-material/LocationCity';
import Gavel from '@mui/icons-material/Gavel';
import Public from '@mui/icons-material/Public';
import Language from '@mui/icons-material/Language';
import CheckCircle from '@mui/icons-material/CheckCircle';

const stateCodeMap = {
  "Andaman and Nicobar Islands": "AN", "Andhra Pradesh": "AP", "Arunachal Pradesh": "AR", "Assam": "AS",
  "Bihar": "BR", "Chandigarh": "CH", "Chhattisgarh": "CG", "Dadra and Nagar Haveli": "DN",
  "Daman and Diu": "DD", "Delhi": "DL", "Goa": "GA", "Gujarat": "GJ", "Haryana": "HR",
  "Himachal Pradesh": "HP", "Jammu and Kashmir": "JK", "Jharkhand": "JH", "Karnataka": "KA",
  "Kerala": "KL", "Ladakh": "LA", "Lakshadweep": "LD", "Madhya Pradesh": "MP", "Maharashtra": "MH",
  "Manipur": "MN", "Meghalaya": "ML", "Mizoram": "MZ", "Nagaland": "NL", "Odisha": "OR",
  "Puducherry": "PY", "Punjab": "PB", "Rajasthan": "RJ", "Sikkim": "SK", "Tamil Nadu": "TN",
  "Telangana": "TG", "Tripura": "TR", "Uttar Pradesh": "UP", "Uttarakhand": "UK", "West Bengal": "WB"
};

const ElectionControl = () => {
  const [formData, setFormData] = useState({
    type: 'LocalBody',
    country: 'India',
    electionName: '',
    electionPhase: 'Phase 1',
    electionYear: new Date().getFullYear(),
    description: '',
    state: '',
    district: '',
    parliamentaryConstituencyName: '',
    name: '',
    constituencyName: '',
    constituencyCode: '',
    totalAssemblySegments: '',
    segmentName: '',
    segmentCode: '',
    wardCount: '',
    totalConstituencies: '',
    totalBoothCount: '',
    boothPrefix: 'Booth',
    assemblySegments: [{ name: '', code: '' }],
    divisions: [],
    notificationDate: '',
    nominationStartDate: '',
    nominationEndDate: '',
    scrutinyDate: '',
    withdrawalLastDate: '',
    pollingDate: '',
    votingDate: '',
    countingDate: '',
    resultDeclarationDate: '',
    resultDate: '',
    startTime: '',
    endTime: ''
  });

  const [districts, setDistricts] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const today = new Date().toISOString().split('T')[0];
  const currentYear = new Date().getFullYear();
  const yearOptions = Array.from({ length: 10 }, (_, i) => currentYear + i);



  // Sync Districts when State changes
  useEffect(() => {
    if (!formData.state) {
      setDistricts([]);
      return;
    }
    const stateObj = indiaData.find(s => s.state === formData.state);
    if (stateObj) {
      setDistricts(stateObj.districts);
    }
  }, [formData.state]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    // Auto-generate Constituency Code if District changes
    if (name === 'district' && formData.type !== 'Assembly') {
      const stateCode = stateCodeMap[formData.state] || "ST";
      const distIdx = districts.indexOf(value) + 101;
      const generatedCode = `${stateCode}-${distIdx}`;

      setFormData(prev => ({
        ...prev,
        [name]: value,
        constituencyCode: generatedCode
      }));
    } else if (name === 'state') {
      const stateObj = indiaData.find(s => s.state === value);
      const stateCode = stateCodeMap[value] || "ST";
      setFormData(prev => {
        const next = {
          ...prev,
          [name]: value,
          district: '',
          constituencyCode: prev.type === 'Assembly' ? `${stateCode}-ASM-01` : '',
          totalConstituencies: (prev.type === 'Assembly' && stateObj) ? stateObj.assemblySeats : prev.totalConstituencies
        };
        if (prev.type === 'Assembly' && stateObj?.constituencies) {
          next.divisions = stateObj.constituencies.map((name, index) => ({ name, number: index + 1, status: 'open' }));
        } else if (prev.type === 'Assembly' && stateObj) {
          next.divisions = Array.from({ length: stateObj.assemblySeats }, (_, i) => ({ name: `Constituency ${i + 1}`, number: i + 1, status: 'open' }));
        }
        return next;
      });
    } else if (name === 'type') {
      const stateObj = indiaData.find(s => s.state === formData.state);
      const stateCode = stateCodeMap[formData.state] || "ST";
      setFormData(prev => {
        const next = {
          ...prev,
          [name]: value,
          district: '',
          constituencyCode: value === 'Assembly' ? `${stateCode}-ASM-01` : '',
          totalConstituencies: (value === 'Assembly' && stateObj) ? stateObj.assemblySeats : '',
          constituencyName: '', // Reset for Assembly as it's state-wide
          parliamentaryConstituencyName: ''
        };
        if (value === 'Assembly' && stateObj?.constituencies) {
          next.divisions = stateObj.constituencies.map((name, index) => ({ name, number: index + 1, status: 'open' }));
        } else if (value === 'Assembly' && stateObj) {
          next.divisions = Array.from({ length: stateObj.assemblySeats }, (_, i) => ({ name: `Constituency ${i + 1}`, number: i + 1, status: 'open' }));
        } else {
          next.divisions = [];
        }
        return next;
      });
    } else {
      setFormData(prev => {
        const next = { ...prev, [name]: value };
        if (name === 'votingDate') next.pollingDate = value;
        if (name === 'pollingDate') next.votingDate = value;
        if (name === 'resultDate') next.resultDeclarationDate = value;
        if (name === 'resultDeclarationDate') next.resultDate = value;
        return next;
      });
    }
  };

  const handleSegmentChange = (index, e) => {
    const { name, value } = e.target;
    const segments = [...formData.assemblySegments];
    segments[index][name] = value;
    setFormData(prev => ({ ...prev, assemblySegments: segments, totalAssemblySegments: segments.length }));
  };

  const addSegment = () => {
    setFormData(prev => ({
      ...prev,
      assemblySegments: [...prev.assemblySegments, { name: '', code: '' }],
      totalAssemblySegments: prev.assemblySegments.length + 1
    }));
  };

  const removeSegment = (index) => {
    const segments = formData.assemblySegments.filter((_, i) => i !== index);
    setFormData(prev => ({ ...prev, assemblySegments: segments, totalAssemblySegments: segments.length }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await createElection(formData);
      toast.success('Sovereign Electoral Session Initialized and Synchronized.');
      setFormData({
        type: 'LocalBody', country: 'India', electionName: '', electionPhase: 'Phase 1',
        electionYear: new Date().getFullYear(), description: '', state: '', district: '',
        parliamentaryConstituencyName: '', name: '', constituencyName: '', constituencyCode: '',
        totalAssemblySegments: '', segmentName: '', segmentCode: '', wardCount: '',
        totalConstituencies: '', totalBoothCount: '', boothPrefix: 'Booth',
        assemblySegments: [{ name: '', code: '' }],
        divisions: [],
        notificationDate: '', nominationStartDate: '', nominationEndDate: '',
        scrutinyDate: '', withdrawalLastDate: '', pollingDate: '', votingDate: '',
        countingDate: '', resultDeclarationDate: '', resultDate: '', startTime: '', endTime: ''
      });
    } catch (err) {
      toast.error(err.message || 'Synchronization Error: Protocol Denied.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const currentIcon = () => {
    switch (formData.type) {
      case 'LocalBody': return <Domain style={{ color: 'var(--accent-emerald)' }} />;
      case 'Assembly': return <Gavel style={{ color: '#f59e0b' }} />;
      case 'Parliament': return <Public style={{ color: '#ef4444' }} />;
      default: return <VerifiedUser />;
    }
  };

  return (
    <div className="registry-container">
      <header className="registry-header">
        <div className="registry-header-text">
          <h2>Election <span>Dispatch.</span></h2>
          <p>Initialize institutional electoral sessions. The system adapts jurisdiction parameters and timelines based on the election hierarchy.</p>
        </div>
      </header>

      <div className="dashboard-matrix-sections animate-fade-up" style={{ gridTemplateColumns: '1fr' }}>
        <div className="matrix-module" style={{ maxWidth: '1000px', margin: '0 auto' }}>
          <header className="module-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              {currentIcon()}
              <h3>{formData.type === 'LocalBody' ? 'Local Body' : formData.type === 'Assembly' ? 'State Assembly' : 'Parliamentary'} Protocol Initiation</h3>
            </div>
            <span>SYNC_LEVEL_OFFICIAL</span>
          </header>

          <form className="module-content" onSubmit={handleSubmit}>
            <div style={{ marginBottom: '2.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
                <Ballot style={{ color: 'var(--text-muted)', fontSize: '1.2rem' }} />
                <h4 style={{ fontSize: '0.85rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1px' }}>Protocol Identity</h4>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr 1fr', gap: '1.5rem' }}>
                <div className="dossier-item">
                  <label>Selection Cluster Type</label>
                  <select name="type" className="command-search-input" style={{ paddingLeft: '1.25rem' }} value={formData.type} onChange={handleChange} required>
                    <option value="Parliament">Parliamentary Election</option>
                    <option value="Assembly">State Assembly Election</option>
                    <option value="LocalBody">Local Body Election</option>
                  </select>
                </div>
                <div className="dossier-item">
                  <label>Institutional Year</label>
                  <select name="electionYear" className="command-search-input" style={{ paddingLeft: '1.25rem' }} value={formData.electionYear} onChange={handleChange} required>
                    {yearOptions.map(year => (
                      <option key={year} value={year}>{year}</option>
                    ))}
                  </select>
                </div>
                <div className="dossier-item">
                  <label>Election Phase</label>
                  <input type="text" name="electionPhase" className="command-search-input" style={{ paddingLeft: '1.25rem' }} value={formData.electionPhase} onChange={handleChange} placeholder="e.g. Phase 1" />
                </div>
              </div>
              <div style={{ marginTop: '1.5rem' }}>
                <div className="dossier-item">
                  <label>Official Election Name</label>
                  <input type="text" name="electionName" className="command-search-input" style={{ paddingLeft: '1.25rem' }} value={formData.electionName} onChange={handleChange} placeholder={formData.type === 'Parliament' ? "e.g. Lok Sabha Election 2029" : formData.type === 'Assembly' ? "e.g. Kerala Assembly Election 2026" : "e.g. Municipality Election 2026"} required />
                </div>
              </div>
              <div style={{ marginTop: '1.5rem' }}>
                <div className="dossier-item">
                  <label>Description / Additional Directives</label>
                  <textarea
                    name="description"
                    className="command-search-input"
                    style={{ paddingLeft: '1.25rem', height: '80px', paddingTop: '0.75rem', resize: 'none' }}
                    value={formData.description}
                    onChange={handleChange}
                    placeholder="Enter institutional directives for this session..."
                  />
                </div>
              </div>
            </div>

            <div style={{ marginBottom: '2.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
                <LocationCity style={{ color: 'var(--text-muted)', fontSize: '1.2rem' }} />
                <h4 style={{ fontSize: '0.85rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1px' }}>Jurisdiction Analysis</h4>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: formData.type === 'Assembly' ? 'repeat(3, 1fr)' : 'repeat(2, 1fr)', gap: '1.5rem' }}>
                <div className="dossier-item">
                  <label>Country Authority (Locked)</label>
                  <div className="command-search-wrapper" style={{ maxWidth: '100%', opacity: 0.8 }}>
                    <Language className="search-icon-stub" style={{ color: 'var(--accent-blue)' }} />
                    <input type="text" name="country" className="command-search-input" value={formData.country} readOnly disabled />
                  </div>
                </div>

                <div className="dossier-item">
                  <label>State Jurisdiction</label>
                  <select name="state" className="command-search-input" style={{ paddingLeft: '1.25rem' }} value={formData.state} onChange={handleChange} required>
                    <option value="">Select Sovereign State</option>
                    {indiaData.map(s => <option key={s.state} value={s.state}>{s.state}</option>)}
                  </select>
                </div>

                {formData.type !== 'Assembly' && (
                  <div className="dossier-item">
                    <label>District Authority</label>
                    <select name="district" className="command-search-input" style={{ paddingLeft: '1.25rem' }} value={formData.district} onChange={handleChange} required disabled={!formData.state}>
                      <option value="">Select Regional District</option>
                      {districts.map(d => <option key={d} value={d}>{d}</option>)}
                    </select>
                  </div>
                )}

                {formData.type === 'Parliament' ? (
                  <>
                    <div className="dossier-item">
                      <label>Parliamentary Constituency Name</label>
                      <input type="text" name="parliamentaryConstituencyName" className="command-search-input" style={{ paddingLeft: '1.25rem' }} value={formData.parliamentaryConstituencyName} onChange={handleChange} placeholder="e.g. Thiruvananthapuram" required />
                    </div>
                    <div className="dossier-item">
                      <label>Constituency Code (Automated)</label>
                      <input type="text" name="constituencyCode" className="command-search-input" style={{ paddingLeft: '1.25rem', color: 'var(--accent-blue)', fontWeight: 600 }} value={formData.constituencyCode} readOnly />
                    </div>
                  </>
                ) : formData.type === 'Assembly' ? (
                  <>
                    <div className="dossier-item">
                      <label>Election Scope (Automated)</label>
                      <input type="text" className="command-search-input" style={{ paddingLeft: '1.25rem', background: 'rgba(255,255,255,0.05)' }} value={`All ${formData.totalConstituencies || ''} Constituencies in ${formData.state || 'State'}`} readOnly />
                    </div>
                    <div className="dossier-item">
                      <label>Institutional Level</label>
                      <input type="text" className="command-search-input" style={{ paddingLeft: '1.25rem', color: 'var(--accent-blue)', fontWeight: 600 }} value="STATE_ASSEMBLY" readOnly />
                    </div>
                  </>
                ) : (
                  <>
                    <div className="dossier-item">
                      <label>Local Body Name</label>
                      <input type="text" name="name" className="command-search-input" style={{ paddingLeft: '1.25rem' }} value={formData.name} onChange={handleChange} placeholder="e.g. Kochi Municipality" required />
                    </div>
                    <div className="dossier-item">
                      <label>Constituency Code (Automated)</label>
                      <input type="text" name="constituencyCode" className="command-search-input" style={{ paddingLeft: '1.25rem', color: 'var(--accent-blue)', fontWeight: 600 }} value={formData.constituencyCode} readOnly />
                    </div>
                  </>
                )}
              </div>
            </div>

            <div style={{ marginBottom: '2.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
                <VerifiedUser style={{ color: 'var(--text-muted)', fontSize: '1.2rem' }} />
                <h4 style={{ fontSize: '0.85rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1px' }}>Metrics & Regional Boundaries</h4>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: (formData.type === 'Assembly' || formData.type === 'Parliament') ? 'repeat(3, 1fr)' : '1fr', gap: '1.5rem' }}>
                {formData.type === 'Parliament' ? (
                  <>
                    <div className="dossier-item">
                      <label>Total Booth Count</label>
                      <input type="number" name="totalBoothCount" className="command-search-input" style={{ paddingLeft: '1.25rem' }} value={formData.totalBoothCount} onChange={handleChange} placeholder="e.g. 1200" required />
                    </div>
                    <div className="dossier-item">
                      <label>Booth Prefix Name</label>
                      <input type="text" name="boothPrefix" className="command-search-input" style={{ paddingLeft: '1.25rem' }} value={formData.boothPrefix} onChange={handleChange} required />
                    </div>
                    <div style={{ gridColumn: 'span 3' }}>
                      <div style={{ padding: '2rem', background: '#f8fafc', borderRadius: '16px', border: '1px solid #e2e8f0', marginTop: '1rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                            <Domain style={{ color: 'var(--accent-blue)', fontSize: '1.2rem' }} />
                            <h4 style={{ fontSize: '0.8rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '1px' }}>Sub-Territory Ledger (Assembly Segments)</h4>
                          </div>
                          <button type="button" onClick={addSegment} className="btn-view-details" style={{ width: 'auto', padding: '0.5rem 1rem', background: 'var(--text-main)', color: 'white' }}>+ Add Sub-Territory</button>
                        </div>
                        {formData.assemblySegments.map((segment, index) => (
                          <div key={index} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 40px', gap: '1rem', marginBottom: '1rem', alignItems: 'flex-end' }}>
                            <div className="dossier-item">
                              <label>Segment Name</label>
                              <input type="text" name="name" className="command-search-input" style={{ paddingLeft: '1.25rem' }} value={segment.name} onChange={(e) => handleSegmentChange(index, e)} placeholder="e.g. Kovalam" required />
                            </div>
                            <div className="dossier-item">
                              <label>Segment Code</label>
                              <input type="text" name="code" className="command-search-input" style={{ paddingLeft: '1.25rem' }} value={segment.code} onChange={(e) => handleSegmentChange(index, e)} placeholder="e.g. KV-01" required />
                            </div>
                            {formData.assemblySegments.length > 1 && (
                              <button type="button" onClick={() => removeSegment(index)} style={{ height: '45px', border: 'none', background: '#fee2e2', color: '#ef4444', borderRadius: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>X</button>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  </>
                ) : formData.type === 'Assembly' ? (
                  <>
                    <div className="dossier-item">
                      <label>Total Assembly Constituencies</label>
                      <input type="number" name="totalConstituencies" className="command-search-input" style={{ paddingLeft: '1.25rem', background: 'rgba(59, 130, 246, 0.05)', fontWeight: 700 }} value={formData.totalConstituencies} readOnly required />
                    </div>
                    <div className="dossier-item">
                      <label>Total Booth Count</label>
                      <input type="number" name="totalBoothCount" className="command-search-input" style={{ paddingLeft: '1.25rem' }} value={formData.totalBoothCount} onChange={handleChange} placeholder="e.g. 450" required />
                    </div>
                    <div className="dossier-item">
                      <label>Booth Prefix Name</label>
                      <input type="text" name="boothPrefix" className="command-search-input" style={{ paddingLeft: '1.25rem' }} value={formData.boothPrefix} onChange={handleChange} required />
                    </div>
                    {formData.divisions.length > 0 && (
                      <div style={{ gridColumn: 'span 3', marginTop: '1.5rem' }}>
                        <div style={{ padding: '1.5rem', background: 'rgba(59, 130, 246, 0.03)', borderRadius: '12px', border: '1px dashed var(--accent-blue)' }}>
                          <h5 style={{ fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase', marginBottom: '1rem', color: 'var(--accent-blue)' }}>Institutional Division Map (Auto-Generated)</h5>
                          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '0.5rem', maxHeight: '150px', overflowY: 'auto', paddingRight: '0.5rem' }}>
                            {formData.divisions.map((div, i) => (
                              <div key={i} style={{ fontSize: '0.7rem', padding: '0.4rem', background: 'white', borderRadius: '4px', border: '1px solid #e2e8f0', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                <span style={{ opacity: 0.5, marginRight: '4px' }}>{div.number}.</span> {div.name}
                              </div>
                            ))}
                          </div>
                          <p style={{ fontSize: '0.65rem', marginTop: '1rem', color: 'var(--text-muted)' }}>* The system has automatically mapped all {formData.totalConstituencies} constituencies for {formData.state}. These will be initialized as distinct electoral divisions.</p>
                        </div>
                      </div>
                    )}
                  </>
                ) : (
                  <div className="dossier-item">
                    <label>Ward Count</label>
                    <input type="number" name="wardCount" className="command-search-input" style={{ paddingLeft: '1.25rem' }} value={formData.wardCount} onChange={handleChange} placeholder="e.g. 60" required />
                  </div>
                )}
              </div>
            </div>

            <div style={{ padding: '2rem', background: '#fbfcfe', borderRadius: '16px', border: '1px solid var(--app-border)', marginBottom: '2.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem', color: 'var(--text-muted)' }}>
                <EventAvailable style={{ fontSize: '1.2rem' }} />
                <h4 style={{ fontSize: '0.9rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1px' }}>Electoral Timeline Sequence</h4>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1.5rem' }}>
                <div className="dossier-item">
                  <label>Gazette Notification</label>
                  <input type="date" name="notificationDate" className="command-search-input" style={{ paddingLeft: '1.25rem' }} value={formData.notificationDate} onChange={handleChange} min={today} required />
                </div>
                <div className="dossier-item">
                  <label>Nomination Start</label>
                  <input type="date" name="nominationStartDate" className="command-search-input" style={{ paddingLeft: '1.25rem' }} value={formData.nominationStartDate} onChange={handleChange} min={today} required />
                </div>
                <div className="dossier-item">
                  <label>Nomination End</label>
                  <input type="date" name="nominationEndDate" className="command-search-input" style={{ paddingLeft: '1.25rem' }} value={formData.nominationEndDate} onChange={handleChange} min={today} required />
                </div>
                <div className="dossier-item">
                  <label>Scrutiny Date</label>
                  <input type="date" name="scrutinyDate" className="command-search-input" style={{ paddingLeft: '1.25rem' }} value={formData.scrutinyDate} onChange={handleChange} min={today} required />
                </div>
                <div className="dossier-item">
                  <label>Withdrawal Date</label>
                  <input type="date" name="withdrawalLastDate" className="command-search-input" style={{ paddingLeft: '1.25rem' }} value={formData.withdrawalLastDate} onChange={handleChange} min={today} required />
                </div>
                <div className="dossier-item">
                  <label>Polling Date</label>
                  <input type="date" name="votingDate" className="command-search-input" style={{ paddingLeft: '1.25rem' }} value={formData.votingDate} onChange={handleChange} min={today} required />
                </div>
                <div className="dossier-item">
                  <label>Counting Date</label>
                  <input type="date" name="countingDate" className="command-search-input" style={{ paddingLeft: '1.25rem' }} value={formData.countingDate} onChange={handleChange} min={today} required />
                </div>
                <div className="dossier-item">
                  <label>Result Declaration</label>
                  <input type="date" name="resultDate" className="command-search-input" style={{ paddingLeft: '1.25rem' }} value={formData.resultDate} onChange={handleChange} min={today} required />
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginRight: 'auto', color: 'var(--text-muted)' }}>
                <CheckCircle style={{ color: (formData.wardCount || formData.totalBoothCount) ? 'var(--accent-emerald)' : '#cbd5e1', fontSize: '1.2rem' }} />
                <small>{(formData.wardCount || formData.totalBoothCount) ? 'Institutional Parameters Validated' : 'Complete institutional metrics'}</small>
              </div>
              <button
                type="submit"
                className="btn-view-details"
                style={{ width: '300px', height: '55px', background: 'var(--text-main)', color: 'white', fontSize: '1rem' }}
                disabled={isSubmitting}
              >
                {isSubmitting ? 'DISPATCHING TO LEDGER...' : 'Initialize Sovereign Session'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ElectionControl;
