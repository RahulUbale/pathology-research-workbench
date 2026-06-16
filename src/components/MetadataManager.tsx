import React, { useState } from 'react';
import { Search, UserPlus, Trash2, Microscope, Filter } from 'lucide-react';
import type { PathologyCase } from '../types';

interface MetadataManagerProps {
  cases: PathologyCase[];
  onAddCase: (newCase: PathologyCase) => void;
  onDeleteCase: (id: string) => void;
  onNavigate: (tab: string, caseId?: string) => void;
}

export const MetadataManager: React.FC<MetadataManagerProps> = ({ 
  cases, 
  onAddCase, 
  onDeleteCase, 
  onNavigate 
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [stainFilter, setStainFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [showAddForm, setShowAddForm] = useState(false);

  // New Case Form State
  const [patientName, setPatientName] = useState('');
  const [age, setAge] = useState<number>(45);
  const [gender, setGender] = useState<'Male' | 'Female' | 'Other'>('Female');
  const [biopsySite, setBiopsySite] = useState('');
  const [stainingType, setStainingType] = useState('H&E Stain');
  const [attendingPathologist, setAttendingPathologist] = useState('Dr. Eleanor Vance');
  const [preScanNotes, setPreScanNotes] = useState('');
  const [sampleImagePreset, setSampleImagePreset] = useState<'he_stain' | 'immunofluorescence' | 'cytopathology' | 'custom'>('he_stain');
  const [customImageBase64, setCustomImageBase64] = useState<string>('');

  // Handle local file upload
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setCustomImageBase64(event.target.result as string);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!patientName || !biopsySite) {
      alert('Please fill out Patient Name and Biopsy Site.');
      return;
    }

    let imageUrl = '/he_stain.png'; // default
    if (sampleImagePreset === 'he_stain') imageUrl = '/he_stain.png';
    else if (sampleImagePreset === 'immunofluorescence') imageUrl = '/immunofluorescence.png';
    else if (sampleImagePreset === 'cytopathology') imageUrl = '/cytopathology.png';
    else if (sampleImagePreset === 'custom' && customImageBase64) imageUrl = customImageBase64;

    const newCase: PathologyCase = {
      id: `case-${Math.floor(1000 + Math.random() * 9000)}`,
      patientName,
      age,
      gender,
      biopsySite,
      stainingType,
      status: 'Draft',
      date: new Date().toISOString().split('T')[0],
      image: imageUrl,
      attendingPathologist,
      preScanNotes
    };

    onAddCase(newCase);
    
    // Reset Form
    setPatientName('');
    setAge(45);
    setGender('Female');
    setBiopsySite('');
    setStainingType('H&E Stain');
    setAttendingPathologist('Dr. Eleanor Vance');
    setPreScanNotes('');
    setSampleImagePreset('he_stain');
    setCustomImageBase64('');
    setShowAddForm(false);
  };

  // Filter cases
  const filteredCases = cases.filter(c => {
    const matchesSearch = 
      c.patientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.biopsySite.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.attendingPathologist.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesStain = stainFilter === 'All' || c.stainingType === stainFilter;
    const matchesStatus = statusFilter === 'All' || c.status === statusFilter;

    return matchesSearch && matchesStain && matchesStatus;
  });

  return (
    <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px', overflowY: 'auto', flex: 1 }}>
      
      {/* Header and Add Button */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h2 style={{ fontSize: '20px', color: '#fff' }}>Patient & Sample Registry</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '13px' }}>Register new diagnostic specimens and query patient metadata archives.</p>
        </div>
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          style={{
            backgroundColor: showAddForm ? 'var(--bg-tertiary)' : 'var(--accent-color)',
            color: '#fff',
            border: 'none',
            borderRadius: '6px',
            padding: '8px 16px',
            fontWeight: 600,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            transition: 'background-color 0.2s'
          }}
        >
          <UserPlus size={16} />
          {showAddForm ? 'Cancel Registration' : 'Register Specimen'}
        </button>
      </div>

      {/* Register Specimen Form */}
      {showAddForm && (
        <form className="glassmorphism" onSubmit={handleSubmit} style={{ padding: '24px', borderRadius: '10px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <h3 style={{ fontSize: '15px', borderBottom: '1px solid var(--border-color)', paddingBottom: '8px', color: 'var(--accent-color)' }}>
            New Specimen Intake Form
          </h3>
          
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontSize: '12px', color: 'var(--text-secondary)', fontWeight: 500 }}>Patient Full Name</label>
              <input 
                type="text" 
                value={patientName} 
                onChange={(e) => setPatientName(e.target.value)} 
                placeholder="e.g. John Doe"
                style={{ backgroundColor: 'var(--bg-primary)', border: '1px solid var(--border-color)', color: '#fff', borderRadius: '6px', padding: '8px 12px', outline: 'none' }}
                required
              />
            </div>
            
            <div style={{ display: 'flex', gridGap: '16px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', flex: 1 }}>
                <label style={{ fontSize: '12px', color: 'var(--text-secondary)', fontWeight: 500 }}>Age</label>
                <input 
                  type="number" 
                  value={age} 
                  onChange={(e) => setAge(parseInt(e.target.value) || 0)} 
                  style={{ backgroundColor: 'var(--bg-primary)', border: '1px solid var(--border-color)', color: '#fff', borderRadius: '6px', padding: '8px 12px', outline: 'none' }}
                  min="0"
                  max="130"
                />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', flex: 1 }}>
                <label style={{ fontSize: '12px', color: 'var(--text-secondary)', fontWeight: 500 }}>Gender</label>
                <select 
                  value={gender} 
                  onChange={(e) => setGender(e.target.value as any)}
                  style={{ backgroundColor: 'var(--bg-primary)', border: '1px solid var(--border-color)', color: '#fff', borderRadius: '6px', padding: '8px 12px', outline: 'none', cursor: 'pointer' }}
                >
                  <option value="Female">Female</option>
                  <option value="Male">Male</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontSize: '12px', color: 'var(--text-secondary)', fontWeight: 500 }}>Biopsy Site / Tissue Origin</label>
              <input 
                type="text" 
                value={biopsySite} 
                onChange={(e) => setBiopsySite(e.target.value)} 
                placeholder="e.g. Liver (Right Lobe)"
                style={{ backgroundColor: 'var(--bg-primary)', border: '1px solid var(--border-color)', color: '#fff', borderRadius: '6px', padding: '8px 12px', outline: 'none' }}
                required
              />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontSize: '12px', color: 'var(--text-secondary)', fontWeight: 500 }}>Staining Method</label>
              <select 
                value={stainingType} 
                onChange={(e) => setStainingType(e.target.value)}
                style={{ backgroundColor: 'var(--bg-primary)', border: '1px solid var(--border-color)', color: '#fff', borderRadius: '6px', padding: '8px 12px', outline: 'none', cursor: 'pointer' }}
              >
                <option value="H&E Stain">H&E Stain</option>
                <option value="Immunofluorescence">Immunofluorescence</option>
                <option value="Cytology (Pap Stain)">Cytology (Pap Stain)</option>
                <option value="IHC Stain">IHC Stain</option>
              </select>
            </div>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontSize: '12px', color: 'var(--text-secondary)', fontWeight: 500 }}>Attending Pathologist</label>
              <input 
                type="text" 
                value={attendingPathologist} 
                onChange={(e) => setAttendingPathologist(e.target.value)} 
                style={{ backgroundColor: 'var(--bg-primary)', border: '1px solid var(--border-color)', color: '#fff', borderRadius: '6px', padding: '8px 12px', outline: 'none' }}
              />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontSize: '12px', color: 'var(--text-secondary)', fontWeight: 500 }}>Microscopy Image Source</label>
              <select 
                value={sampleImagePreset} 
                onChange={(e) => setSampleImagePreset(e.target.value as any)}
                style={{ backgroundColor: 'var(--bg-primary)', border: '1px solid var(--border-color)', color: '#fff', borderRadius: '6px', padding: '8px 12px', outline: 'none', cursor: 'pointer' }}
              >
                <option value="he_stain">Preset: Breast Tissue Slide (H&E)</option>
                <option value="immunofluorescence">Preset: Glomerular Capillaries (IF)</option>
                <option value="cytopathology">Preset: Thyroid FNA (Cytology)</option>
                <option value="custom">Upload Local Microscopy Image</option>
              </select>
            </div>
          </div>

          {/* Custom File Upload Input */}
          {sampleImagePreset === 'custom' && (
            <div style={{ border: '1px dashed var(--border-color)', padding: '16px', borderRadius: '6px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
              <input 
                type="file" 
                accept="image/*" 
                onChange={handleImageUpload}
                style={{ fontSize: '13px', color: 'var(--text-secondary)' }}
              />
              <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Supported formats: PNG, JPG, WEBP. Files are processed locally.</span>
              {customImageBase64 && <span style={{ fontSize: '11px', color: 'var(--accent-color)' }}>✓ Image uploaded successfully</span>}
            </div>
          )}

          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <label style={{ fontSize: '12px', color: 'var(--text-secondary)', fontWeight: 500 }}>Pre-Scan Intake Clinical Notes</label>
            <textarea 
              value={preScanNotes} 
              onChange={(e) => setPreScanNotes(e.target.value)} 
              placeholder="Enter patient clinical background, tumor size, staging suspicisons, or special requests..."
              style={{ backgroundColor: 'var(--bg-primary)', border: '1px solid var(--border-color)', color: '#fff', borderRadius: '6px', padding: '8px 12px', outline: 'none', minHeight: '80px', fontFamily: 'var(--font-sans)', resize: 'vertical' }}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
            <button 
              type="button" 
              onClick={() => setShowAddForm(false)}
              style={{ backgroundColor: 'transparent', border: '1px solid var(--border-color)', color: 'var(--text-secondary)', padding: '8px 16px', borderRadius: '6px', cursor: 'pointer', fontWeight: 600 }}
            >
              Cancel
            </button>
            <button 
              type="submit" 
              style={{ backgroundColor: 'var(--accent-color)', color: '#fff', border: 'none', padding: '8px 16px', borderRadius: '6px', cursor: 'pointer', fontWeight: 600 }}
            >
              Save Registry Record
            </button>
          </div>
        </form>
      )}

      {/* Query Filters */}
      <div className="glassmorphism" style={{ padding: '16px', borderRadius: '8px', display: 'flex', flexWrap: 'wrap', gap: '16px', alignItems: 'center' }}>
        
        {/* Search Input */}
        <div style={{ position: 'relative', flex: 1, minWidth: '240px' }}>
          <Search size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input 
            type="text" 
            placeholder="Search by Patient Name, Case ID, Biopsy Site..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{ 
              width: '100%', 
              backgroundColor: 'var(--bg-primary)', 
              border: '1px solid var(--border-color)', 
              color: '#fff', 
              borderRadius: '6px', 
              padding: '8px 12px 8px 36px', 
              outline: 'none', 
              fontSize: '13px'
            }}
          />
        </div>

        {/* Stain Filter */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Filter size={14} style={{ color: 'var(--text-muted)' }} />
          <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Staining:</span>
          <select 
            value={stainFilter} 
            onChange={(e) => setStainFilter(e.target.value)}
            style={{ backgroundColor: 'var(--bg-primary)', border: '1px solid var(--border-color)', color: '#fff', borderRadius: '6px', padding: '6px 12px', outline: 'none', fontSize: '12px', cursor: 'pointer' }}
          >
            <option value="All">All Methods</option>
            <option value="H&E Stain">H&E Stain</option>
            <option value="Immunofluorescence">Immunofluorescence</option>
            <option value="Cytology (Pap Stain)">Cytology (Pap Stain)</option>
            <option value="IHC Stain">IHC Stain</option>
          </select>
        </div>

        {/* Status Filter */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Status:</span>
          <select 
            value={statusFilter} 
            onChange={(e) => setStatusFilter(e.target.value)}
            style={{ backgroundColor: 'var(--bg-primary)', border: '1px solid var(--border-color)', color: '#fff', borderRadius: '6px', padding: '6px 12px', outline: 'none', fontSize: '12px', cursor: 'pointer' }}
          >
            <option value="All">All Statuses</option>
            <option value="Draft">Draft</option>
            <option value="Analyzing">Analyzing</option>
            <option value="Pending Review">Pending Review</option>
            <option value="Completed">Completed</option>
          </select>
        </div>
        
        {/* Total Results Count */}
        <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginLeft: 'auto', fontWeight: 500 }}>
          Showing {filteredCases.length} of {cases.length} records
        </div>
      </div>

      {/* Case Grid Table */}
      <div className="glassmorphism" style={{ borderRadius: '10px', overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border-color)', backgroundColor: 'rgba(255,255,255,0.01)', color: 'var(--text-secondary)', fontSize: '12px', fontWeight: 600 }}>
              <th style={{ padding: '12px 16px' }}>Case ID</th>
              <th style={{ padding: '12px 16px' }}>Patient Name</th>
              <th style={{ padding: '12px 16px' }}>Age/Sex</th>
              <th style={{ padding: '12px 16px' }}>Biopsy Origin</th>
              <th style={{ padding: '12px 16px' }}>Staining Method</th>
              <th style={{ padding: '12px 16px' }}>Attending Pathologist</th>
              <th style={{ padding: '12px 16px' }}>Intake Date</th>
              <th style={{ padding: '12px 16px' }}>Status</th>
              <th style={{ padding: '12px 16px', textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredCases.length === 0 ? (
              <tr>
                <td colSpan={9} style={{ padding: '36px', textAlign: 'center', color: 'var(--text-muted)' }}>
                  No patient records matching current criteria. Register a new specimen using the form above.
                </td>
              </tr>
            ) : (
              filteredCases.map(c => (
                <tr key={c.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.02)', fontSize: '13px', transition: 'background-color 0.15s' }} className="case-row-hover">
                  <td style={{ padding: '14px 16px', fontFamily: 'var(--font-mono)', fontWeight: 600, color: 'var(--accent-color)' }}>{c.id}</td>
                  <td style={{ padding: '14px 16px', fontWeight: 500, color: '#fff' }}>{c.patientName}</td>
                  <td style={{ padding: '14px 16px', color: 'var(--text-secondary)' }}>{c.age} y/o ({c.gender[0]})</td>
                  <td style={{ padding: '14px 16px', color: 'var(--text-secondary)' }}>{c.biopsySite}</td>
                  <td style={{ padding: '14px 16px', color: 'var(--text-muted)' }}>{c.stainingType}</td>
                  <td style={{ padding: '14px 16px', color: 'var(--text-secondary)' }}>{c.attendingPathologist}</td>
                  <td style={{ padding: '14px 16px', color: 'var(--text-muted)' }}>{c.date}</td>
                  <td style={{ padding: '14px 16px' }}>
                    <span style={{ 
                      fontSize: '11px', 
                      fontWeight: 600, 
                      padding: '2px 8px', 
                      borderRadius: '4px',
                      backgroundColor: 
                        c.status === 'Completed' ? 'rgba(16, 185, 129, 0.15)' :
                        c.status === 'Pending Review' ? 'rgba(245, 158, 11, 0.15)' :
                        c.status === 'Analyzing' ? 'rgba(59, 130, 246, 0.15)' : 'rgba(107, 114, 128, 0.15)',
                      color: 
                        c.status === 'Completed' ? 'var(--accent-color)' :
                        c.status === 'Pending Review' ? 'var(--warning-color)' :
                        c.status === 'Analyzing' ? 'var(--info-color)' : 'var(--text-secondary)',
                    }}>
                      {c.status}
                    </span>
                  </td>
                  <td style={{ padding: '14px 16px', textAlign: 'right' }}>
                    <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                      <button 
                        onClick={() => onNavigate('analyzer', c.id)}
                        title="Open in Slide Analyzer"
                        style={{ 
                          backgroundColor: 'rgba(16, 185, 129, 0.12)', 
                          color: 'var(--accent-color)', 
                          border: 'none', 
                          borderRadius: '4px', 
                          padding: '6px', 
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center'
                        }}
                      >
                        <Microscope size={14} />
                      </button>
                      <button 
                        onClick={() => onDeleteCase(c.id)}
                        title="Delete Specimen Record"
                        style={{ 
                          backgroundColor: 'rgba(239, 68, 68, 0.12)', 
                          color: 'var(--danger-color)', 
                          border: 'none', 
                          borderRadius: '4px', 
                          padding: '6px', 
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center'
                        }}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
