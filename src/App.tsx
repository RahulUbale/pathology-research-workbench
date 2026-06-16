import { useState, useEffect } from 'react';
import { Home, Database, Microscope, FileText, Settings, Sparkles, AlertCircle } from 'lucide-react';
import type { PathologyCase } from './types';
import { Dashboard } from './components/Dashboard';
import { MetadataManager } from './components/MetadataManager';
import { ImageAnalyzer } from './components/ImageAnalyzer';
import { ReportBuilder } from './components/ReportBuilder';

// Initial Seed Data
const SEED_CASES: PathologyCase[] = [
  {
    id: 'case-1082',
    patientName: 'Eleanor Vance',
    age: 54,
    gender: 'Female',
    biopsySite: 'Breast (Left Upper Quadrant)',
    stainingType: 'H&E Stain',
    status: 'Completed',
    date: '2026-06-12',
    image: '/he_stain.png',
    attendingPathologist: 'Dr. Charles Xavier',
    preScanNotes: 'Intake patient with suspected invasive lobular neoplasm. Retained margins need verification.',
    findings: {
      cellularity: 65,
      mitoticRate: '4/10 HPF',
      diagnosis: 'Invasive Ductal Carcinoma, Grade II',
      markers: 'ER+, PR+, HER2-',
      details: 'Section shows invasive ductal carcinoma of the breast. The tumor cells are arranged in nests, cords, and tubules, infiltrating the surrounding fibrous stroma. Nuclei show moderate pleomorphism and moderate mitotic activity. No vascular invasion is identified.',
      boxes: [
        { x: 25, y: 30, w: 10, h: 12, label: 'Atypical Mitosis', type: 'danger' },
        { x: 40, y: 45, w: 8, h: 8, label: 'Neoplastic Nucleus', type: 'warning' },
        { x: 60, y: 22, w: 12, h: 10, label: 'Glandular Disruption', type: 'warning' },
        { x: 15, y: 50, w: 6, h: 6, label: 'Lymphocyte', type: 'success' },
        { x: 50, y: 65, w: 7, h: 7, label: 'Lymphocyte', type: 'success' }
      ]
    },
    pins: [
      { id: 'pin-1', x: 25, y: 30, label: 'Mitotic Figure', note: 'Atypical mitotic structure observed under 40x zoom.', type: 'danger' },
      { id: 'pin-2', x: 60, y: 22, label: 'Glandular Infiltration', note: 'Tumor nests disrupting benign acinar structures.', type: 'warning' }
    ]
  },
  {
    id: 'case-2491',
    patientName: 'Marcus Aurelius',
    age: 61,
    gender: 'Male',
    biopsySite: 'Kidney (Right Cortex)',
    stainingType: 'Immunofluorescence',
    status: 'Analyzing',
    date: '2026-06-15',
    image: '/immunofluorescence.png',
    attendingPathologist: 'Dr. Stephen Strange',
    preScanNotes: 'History of proteinuria and swelling. Suspected membranous glomerulopathy.',
    findings: {
      cellularity: 42,
      mitoticRate: '1/10 HPF',
      diagnosis: 'Membranous Nephropathy',
      markers: 'IgG (3+ Granular), C3 (2+)',
      details: 'Immunofluorescence microscopy reveals diffuse granular capillary wall staining for IgG and C3. Subepithelial deposits are visualized along the glomerular basement membrane, characteristic of Stage II membranous glomerulonephritis.',
      boxes: [
        { x: 35, y: 40, w: 14, h: 14, label: 'IgG Deposition (3+)', type: 'info' },
        { x: 55, y: 50, w: 12, h: 12, label: 'GBM Thickening', type: 'info' },
        { x: 20, y: 25, w: 10, h: 10, label: 'Normal Segment', type: 'success' }
      ]
    },
    pins: [
      { id: 'pin-3', x: 35, y: 40, label: 'IgG Aggregation', note: 'Granular immune-complex depositions lining capillary loops.', type: 'info' }
    ]
  },
  {
    id: 'case-8812',
    patientName: 'Sarah Connor',
    age: 38,
    gender: 'Female',
    biopsySite: 'Thyroid (Right Lobe FNA)',
    stainingType: 'Cytology (Pap Stain)',
    status: 'Pending Review',
    date: '2026-06-16',
    image: '/cytopathology.png',
    attendingPathologist: 'Dr. Beverly Crusher',
    preScanNotes: 'Cold nodule on thyroid scan. Fine Needle Aspirate mapping requested.',
    findings: {
      cellularity: 78,
      mitoticRate: '0/10 HPF',
      diagnosis: 'Papillary Thyroid Carcinoma (Bethesda VI)',
      markers: 'BRAF V600E high probability',
      details: 'FNA smear exhibits high cellularity with flat sheets and papillary clusters of follicular cells. Cells show classic nuclear features including enlargement, crowding, overlapping, pale chromatin, and prominent intranuclear pseudoinclusions.',
      boxes: [
        { x: 45, y: 35, w: 10, h: 10, label: 'Nuclear Groove', type: 'danger' },
        { x: 20, y: 55, w: 12, h: 12, label: 'Psammoma Body', type: 'warning' },
        { x: 65, y: 40, w: 8, h: 8, label: 'Intranuclear Inclusion', type: 'danger' }
      ]
    },
    pins: [
      { id: 'pin-4', x: 45, y: 35, label: 'Grooved Nuclei', note: 'Classic longitudinal nuclear grooves indicative of PTC.', type: 'danger' }
    ]
  }
];

export default function App() {
  const [cases, setCases] = useState<PathologyCase[]>([]);
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [selectedCaseId, setSelectedCaseId] = useState<string | null>(null);
  
  // Settings panel variables
  const [apiKey, setApiKey] = useState('••••••••••••••••••••••••••••••••');
  const [exportFormat, setExportFormat] = useState('PDF Brief');
  const [developerLogs, setDeveloperLogs] = useState(true);

  // Initialize cases from LocalStorage or seed data
  useEffect(() => {
    const saved = localStorage.getItem('pathology_workbench_cases');
    if (saved) {
      try {
        setCases(JSON.parse(saved));
      } catch (e) {
        setCases(SEED_CASES);
      }
    } else {
      setCases(SEED_CASES);
      localStorage.setItem('pathology_workbench_cases', JSON.stringify(SEED_CASES));
    }
  }, []);

  // Sync state to local storage
  const saveCases = (updatedCases: PathologyCase[]) => {
    setCases(updatedCases);
    localStorage.setItem('pathology_workbench_cases', JSON.stringify(updatedCases));
  };

  // Case manipulations
  const handleAddCase = (newCase: PathologyCase) => {
    const updated = [newCase, ...cases];
    saveCases(updated);
  };

  const handleDeleteCase = (id: string) => {
    if (confirm('Are you sure you want to delete this case record? All annotations and AI findings will be lost.')) {
      const updated = cases.filter(c => c.id !== id);
      saveCases(updated);
      if (selectedCaseId === id) {
        setSelectedCaseId(null);
      }
    }
  };

  const handleUpdateCase = (updatedCase: PathologyCase) => {
    const updated = cases.map(c => c.id === updatedCase.id ? updatedCase : c);
    saveCases(updated);
  };

  // Switch Tab Handler
  const handleNavigate = (tab: string, caseId?: string) => {
    setActiveTab(tab);
    if (caseId) {
      setSelectedCaseId(caseId);
    }
  };

  // Electron IPC window frame controls helper
  const sendWindowControl = (action: 'minimize' | 'maximize' | 'close') => {
    const isElectron = typeof window !== 'undefined' && (window as any).process && (window as any).process.type === 'renderer';
    if (isElectron) {
      try {
        const { ipcRenderer } = (window as any).require('electron');
        ipcRenderer.send(`window-${action}`);
      } catch (err) {
        console.warn('Electron window action failed:', err);
      }
    } else {
      console.log(`Window control action triggered: ${action} (mock browser client)`);
      if (action === 'close') {
        alert('Close application command received.');
      }
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', overflow: 'hidden' }}>
      
      {/* 1. Desktop Title Bar (Frameless window controls) */}
      <header className="app-titlebar no-print">
        <div className="app-titlebar-title">
          <Sparkles size={14} style={{ color: 'var(--accent-color)' }} />
          <span>Pathology Research Workbench</span>
          <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>v1.0.0</span>
        </div>
        
        {/* Menu Items (Windows Desktop Style) */}
        <div className="app-titlebar-menu">
          <span className="app-titlebar-menu-item">File</span>
          <span className="app-titlebar-menu-item">Edit</span>
          <span className="app-titlebar-menu-item" onClick={() => handleNavigate('analyzer')}>Workspace</span>
          <span className="app-titlebar-menu-item" onClick={() => handleNavigate('settings')}>Settings</span>
          <span className="app-titlebar-menu-item" onClick={() => alert('Pathology Research Workbench\nVersion 1.0.0\nPowered by Gemini 3.5 Flash')}>Help</span>
        </div>

        {/* Windows OS controls */}
        <div className="app-titlebar-controls">
          <button 
            className="app-titlebar-control-btn minimize" 
            title="Minimize Window" 
            onClick={() => sendWindowControl('minimize')}
          />
          <button 
            className="app-titlebar-control-btn maximize" 
            title="Maximize Window" 
            onClick={() => sendWindowControl('maximize')}
          />
          <button 
            className="app-titlebar-control-btn close" 
            title="Close Window" 
            onClick={() => sendWindowControl('close')}
          />
        </div>
      </header>

      {/* 2. Main Workbench Shell (Sidebar + Main panel) */}
      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        
        {/* Navigation Sidebar */}
        <nav 
          className="no-print"
          style={{ 
            width: '240px', 
            backgroundColor: 'var(--bg-secondary)', 
            borderRight: '1px solid var(--border-color)',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            padding: '16px 0'
          }}
        >
          {/* Top sidebar nav items */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            
            {/* Logo */}
            <div style={{ padding: '0 20px 16px 20px', display: 'flex', alignItems: 'center', gap: '8px', borderBottom: '1px solid rgba(255, 255, 255, 0.03)', marginBottom: '8px' }}>
              <Microscope size={22} style={{ color: 'var(--accent-color)' }} />
              <div>
                <span style={{ fontWeight: 800, fontSize: '13px', color: '#fff', letterSpacing: '0.05em' }}>BIO-MED TERMINAL</span>
                <p style={{ fontSize: '9px', color: 'var(--text-muted)' }}>Histopathology Hub</p>
              </div>
            </div>

            {/* Sidebar Buttons */}
            {[
              { id: 'dashboard', label: 'Workbench Dashboard', icon: <Home size={16} /> },
              { id: 'metadata', label: 'Patients & Cases', icon: <Database size={16} /> },
              { id: 'analyzer', label: 'Image Analyzer', icon: <Microscope size={16} /> },
              { id: 'report', label: 'Report Builder', icon: <FileText size={16} /> },
            ].map(item => (
              <button
                key={item.id}
                onClick={() => handleNavigate(item.id)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  padding: '12px 20px',
                  width: '100%',
                  border: 'none',
                  background: 'none',
                  color: activeTab === item.id ? 'var(--accent-color)' : 'var(--text-secondary)',
                  cursor: 'pointer',
                  fontWeight: activeTab === item.id ? 700 : 500,
                  fontSize: '13px',
                  textAlign: 'left',
                  borderLeft: activeTab === item.id ? '3px solid var(--accent-color)' : '3px solid transparent',
                  transition: 'all 0.15s ease',
                  backgroundColor: activeTab === item.id ? 'rgba(16, 185, 129, 0.04)' : 'transparent'
                }}
                onMouseOver={(e) => {
                  if (activeTab !== item.id) {
                    e.currentTarget.style.color = '#fff';
                    e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.02)';
                  }
                }}
                onMouseOut={(e) => {
                  if (activeTab !== item.id) {
                    e.currentTarget.style.color = 'var(--text-secondary)';
                    e.currentTarget.style.backgroundColor = 'transparent';
                  }
                }}
              >
                {item.icon}
                {item.label}
              </button>
            ))}

          </div>

          {/* Bottom sidebar settings / profile */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <button
              onClick={() => handleNavigate('settings')}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: '10px 20px',
                width: '100%',
                border: 'none',
                background: 'none',
                color: activeTab === 'settings' ? 'var(--accent-color)' : 'var(--text-secondary)',
                cursor: 'pointer',
                fontSize: '13px',
                textAlign: 'left',
                borderLeft: activeTab === 'settings' ? '3px solid var(--accent-color)' : '3px solid transparent'
              }}
            >
              <Settings size={16} />
              Workbench Settings
            </button>
            
            {/* System Status Indicators */}
            <div style={{ padding: '12px 20px 4px 20px', display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '11px', color: 'var(--text-muted)', borderTop: '1px solid rgba(255,255,255,0.03)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span>Host Environment</span>
                <span style={{ color: '#fff', fontWeight: 600 }}>Electron</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span>DB Synchronization</span>
                <span style={{ color: 'var(--accent-color)', fontWeight: 600 }}>Active</span>
              </div>
            </div>
          </div>

        </nav>

        {/* 3. Main Content Switchboard Router */}
        <main style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', backgroundColor: 'var(--bg-primary)' }}>
          {activeTab === 'dashboard' && (
            <Dashboard cases={cases} onNavigate={handleNavigate} />
          )}

          {activeTab === 'metadata' && (
            <MetadataManager 
              cases={cases} 
              onAddCase={handleAddCase} 
              onDeleteCase={handleDeleteCase} 
              onNavigate={handleNavigate} 
            />
          )}

          {activeTab === 'analyzer' && (
            <ImageAnalyzer 
              cases={cases} 
              selectedCaseId={selectedCaseId} 
              onUpdateCase={handleUpdateCase} 
              onNavigate={handleNavigate} 
            />
          )}

          {activeTab === 'report' && (
            <ReportBuilder 
              cases={cases} 
              selectedCaseId={selectedCaseId} 
              onNavigate={handleNavigate} 
            />
          )}

          {activeTab === 'settings' && (
            <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '24px', overflowY: 'auto', flex: 1 }}>
              <div>
                <h2 style={{ fontSize: '20px', color: '#fff' }}>Workbench Configurations</h2>
                <p style={{ color: 'var(--text-secondary)', fontSize: '13px' }}>Manage Gemini API endpoints, imaging hardware settings, and export configurations.</p>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px' }}>
                
                {/* API Settings */}
                <div className="glassmorphism" style={{ padding: '20px', borderRadius: '10px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  <h3 style={{ fontSize: '15px', color: '#fff' }}>Gemini Inference Credentials</h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <label style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Gemini API Token Key</label>
                    <input 
                      type="password" 
                      value={apiKey} 
                      onChange={(e) => setApiKey(e.target.value)}
                      style={{ backgroundColor: 'var(--bg-primary)', border: '1px solid var(--border-color)', color: '#fff', borderRadius: '6px', padding: '8px 12px', outline: 'none' }}
                    />
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <label style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Target AI Core Model</label>
                    <select style={{ backgroundColor: 'var(--bg-primary)', border: '1px solid var(--border-color)', color: '#fff', borderRadius: '6px', padding: '8px 12px', outline: 'none', cursor: 'pointer' }}>
                      <option>gemini-3.5-flash (Recommended)</option>
                      <option>gemini-3.5-pro</option>
                      <option>gemini-3.0-ultra</option>
                    </select>
                  </div>
                </div>

                {/* Hardware staging */}
                <div className="glassmorphism" style={{ padding: '20px', borderRadius: '10px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  <h3 style={{ fontSize: '15px', color: '#fff' }}>Microscope Staging & Imaging</h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '13px', cursor: 'pointer' }}>
                      <input 
                        type="checkbox" 
                        checked={developerLogs} 
                        onChange={() => setDeveloperLogs(!developerLogs)}
                        style={{ accentColor: 'var(--accent-color)' }}
                      />
                      Enable High-Resolution Slide Tiling
                    </label>
                    <p style={{ fontSize: '11px', color: 'var(--text-muted)', marginLeft: '24px' }}>Automatically tiles images larger than 50MB into 1024px coordinate sectors for faster parsing.</p>
                  </div>
                  
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <label style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Imaging Resolution Upscale Calibration</label>
                    <select style={{ backgroundColor: 'var(--bg-primary)', border: '1px solid var(--border-color)', color: '#fff', borderRadius: '6px', padding: '8px 12px', outline: 'none', cursor: 'pointer' }}>
                      <option>None (Direct Capture)</option>
                      <option>2x Super-Resolution Bilinear</option>
                      <option>4x AI-SRCNN Interpolation</option>
                    </select>
                  </div>
                </div>

                {/* Exporter */}
                <div className="glassmorphism" style={{ padding: '20px', borderRadius: '10px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  <h3 style={{ fontSize: '15px', color: '#fff' }}>Intake & Export Layout</h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <label style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Default Export Layout Schema</label>
                    <select 
                      value={exportFormat}
                      onChange={(e) => setExportFormat(e.target.value)}
                      style={{ backgroundColor: 'var(--bg-primary)', border: '1px solid var(--border-color)', color: '#fff', borderRadius: '6px', padding: '8px 12px', outline: 'none', cursor: 'pointer' }}
                    >
                      <option>PDF Clinical Brief</option>
                      <option>Raw Markdown Log</option>
                      <option>Structured JSON Schema</option>
                    </select>
                  </div>
                </div>

              </div>
              
              {/* Quick Reset info */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', border: '1px solid rgba(245,158,11,0.2)', backgroundColor: 'rgba(245,158,11,0.02)', padding: '16px', borderRadius: '8px', marginTop: 'auto' }}>
                <AlertCircle size={20} style={{ color: 'var(--warning-color)' }} />
                <div>
                  <strong style={{ fontSize: '13px', color: 'var(--warning-color)', display: 'block' }}>Reset Laboratory Archives</strong>
                  <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>You can clear all local storage cases and restore default seeding demo slides by clicking this button.</span>
                </div>
                <button
                  onClick={() => {
                    if (confirm('Clear local patient files and restore default clinical seed dataset? This action is permanent.')) {
                      localStorage.removeItem('pathology_workbench_cases');
                      setCases(SEED_CASES);
                      setSelectedCaseId(null);
                      setActiveTab('dashboard');
                    }
                  }}
                  style={{ marginLeft: 'auto', border: '1px solid var(--danger-color)', color: 'var(--danger-color)', backgroundColor: 'transparent', padding: '8px 16px', borderRadius: '6px', fontWeight: 600, cursor: 'pointer' }}
                >
                  Restore Factory State
                </button>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
