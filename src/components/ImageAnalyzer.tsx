import React, { useState, useRef, useEffect } from 'react';
import { Microscope, Play, MapPin, ZoomIn, ZoomOut, RotateCcw, AlertTriangle, Terminal, CheckCircle2 } from 'lucide-react';
import type { PathologyCase, ROIPin, AIFindings } from '../types';

interface ImageAnalyzerProps {
  cases: PathologyCase[];
  selectedCaseId: string | null;
  onUpdateCase: (updatedCase: PathologyCase) => void;
  onNavigate: (tab: string, caseId?: string) => void;
}

export const ImageAnalyzer: React.FC<ImageAnalyzerProps> = ({
  cases,
  selectedCaseId,
  onUpdateCase,
  onNavigate
}) => {
  // Find current case or default to first
  const currentCase = cases.find(c => c.id === selectedCaseId) || cases[0];

  // Canvas Viewport zoom & pan states
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });

  // AI & Scanning control states
  const [isScanning, setIsScanning] = useState(false);
  const [scanProgress, setScanProgress] = useState(0);
  const [activeTab, setActiveTab] = useState<'overview' | 'findings' | 'notes'>('overview');
  const [showBoxes, setShowBoxes] = useState(true);
  const [stainCalibration, setStainCalibration] = useState('Autodetect');
  const [diagnosticDepth, setDiagnosticDepth] = useState('Deep Diagnostic');
  const [confidenceThreshold, setConfidenceThreshold] = useState(65);

  // Pin dropping states
  const [pinMode, setPinMode] = useState(false);
  const [showPinModal, setShowPinModal] = useState(false);
  const [newPinCoords, setNewPinCoords] = useState({ x: 0, y: 0 });
  const [newPinLabel, setNewPinLabel] = useState('');
  const [newPinNote, setNewPinNote] = useState('');
  const [newPinType, setNewPinType] = useState<'danger' | 'warning' | 'info' | 'success'>('warning');
  const [selectedPin, setSelectedPin] = useState<ROIPin | null>(null);

  // Terminal log streaming
  const [terminalLogs, setTerminalLogs] = useState<string[]>([]);
  const logIndex = useRef(0);

  const containerRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);

  // Sync state on case change
  useEffect(() => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
    setPinMode(false);
    setSelectedPin(null);
    setTerminalLogs([]);
  }, [selectedCaseId]);

  // Panning Event Handlers
  const handleMouseDown = (e: React.MouseEvent) => {
    if (pinMode) return;
    setIsDragging(true);
    setDragStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    setPan({ x: e.clientX - dragStart.x, y: e.clientY - dragStart.y });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleWheel = (e: React.WheelEvent) => {
    const scaleFactor = 1.1;
    const nextZoom = e.deltaY < 0 ? zoom * scaleFactor : zoom / scaleFactor;
    setZoom(Math.max(0.5, Math.min(8, nextZoom)));
  };

  const resetView = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  // Canvas Click for dropping Pin
  const handleCanvasClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!pinMode || !imageRef.current) return;

    const rect = imageRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;

    if (x >= 0 && x <= 100 && y >= 0 && y <= 100) {
      setNewPinCoords({ x, y });
      setShowPinModal(true);
      setPinMode(false);
    }
  };

  // Save Pin Action
  const handleSavePin = () => {
    if (!newPinLabel) return;

    const newPin: ROIPin = {
      id: `pin-${Math.floor(1000 + Math.random() * 9000)}`,
      x: newPinCoords.x,
      y: newPinCoords.y,
      label: newPinLabel,
      note: newPinNote,
      type: newPinType
    };

    const updatedCase: PathologyCase = {
      ...currentCase,
      pins: [...(currentCase.pins || []), newPin]
    };

    onUpdateCase(updatedCase);
    setShowPinModal(false);
    setNewPinLabel('');
    setNewPinNote('');
  };

  // Delete Pin Action
  const handleDeletePin = (pinId: string) => {
    const updatedCase: PathologyCase = {
      ...currentCase,
      pins: (currentCase.pins || []).filter(p => p.id !== pinId)
    };
    onUpdateCase(updatedCase);
    setSelectedPin(null);
  };

  // Simulated streaming terminal logs
  const logsSequence = [
    'INIT: Establishing Gemini 3.5 Flash vision session...',
    'CONFIG: Stain calibration mode: ' + stainCalibration,
    'CONFIG: Execution depth: ' + diagnosticDepth,
    'PARSING: Extracting histopathological slide visual tokens (1024x1024 chunks)...',
    'SEGMENTING: Identifying cellular nuclei boundaries and chromatin distributions...',
    'CLASSIFYING: Mapping cell morphologies to clinical diagnostic ontology classes...',
    'QUANTIFYING: Cellularity ratio extraction, mitotic activity count...',
    'COMPILING: Structuring pathology summaries and recommendations...'
  ];

  // Run AI Scanner Action
  const handleRunAI = () => {
    if (!currentCase) return;

    setIsScanning(true);
    setScanProgress(0);
    setTerminalLogs([logsSequence[0]]);
    logIndex.current = 0;

    // Log streaming timer
    const logInterval = setInterval(() => {
      if (logIndex.current < logsSequence.length - 1) {
        logIndex.current += 1;
        setTerminalLogs(prev => [...prev, logsSequence[logIndex.current]]);
      }
    }, 450);

    // Scan progress bar timer
    const progressInterval = setInterval(() => {
      setScanProgress(prev => {
        if (prev >= 100) {
          clearInterval(progressInterval);
          clearInterval(logInterval);
          finalizeScan();
          return 100;
        }
        return prev + 5;
      });
    }, 180);
  };

  const finalizeScan = () => {
    setIsScanning(false);
    
    // Generate simulated AI findings based on staining method if not already existing
    let computedFindings: AIFindings;

    if (currentCase.stainingType.includes('H&E')) {
      computedFindings = {
        cellularity: 65,
        mitoticRate: '4/10 HPF',
        diagnosis: 'Invasive Ductal Carcinoma, Grade II',
        markers: 'ER+, PR+, HER2-',
        details: 'Section shows invasive ductal carcinoma of the breast. The tumor cells are arranged in nests, cords, and tubules, infiltrating the surrounding fibrous stroma. Nuclei show moderate pleomorphism and moderate mitotic activity.',
        boxes: [
          { x: 25, y: 30, w: 10, h: 12, label: 'Atypical Mitosis', type: 'danger' },
          { x: 40, y: 45, w: 8, h: 8, label: 'Neoplastic Nucleus', type: 'warning' },
          { x: 60, y: 22, w: 12, h: 10, label: 'Glandular Disruption', type: 'warning' },
          { x: 15, y: 50, w: 6, h: 6, label: 'Lymphocyte', type: 'success' },
          { x: 50, y: 65, w: 7, h: 7, label: 'Lymphocyte', type: 'success' }
        ]
      };
    } else if (currentCase.stainingType.includes('Immunofluorescence')) {
      computedFindings = {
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
      };
    } else {
      // Cytopathology or default
      computedFindings = {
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
      };
    }

    const updatedCase: PathologyCase = {
      ...currentCase,
      status: 'Pending Review',
      findings: computedFindings
    };

    onUpdateCase(updatedCase);
  };

  // Sign off scan & lock in Completed status
  const handleSignOff = () => {
    if (!currentCase) return;
    const updatedCase: PathologyCase = {
      ...currentCase,
      status: 'Completed'
    };
    onUpdateCase(updatedCase);
    onNavigate('report', currentCase.id);
  };

  if (!currentCase) {
    return (
      <div style={{ display: 'flex', flex: 1, alignItems: 'center', justifyItems: 'center', padding: '48px', color: 'var(--text-muted)' }}>
        No specimen records created. Please visit Patients & Cases to register a slide first.
      </div>
    );
  }

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 380px', flex: 1, overflow: 'hidden', height: '100%' }}>
      
      {/* LEFT SIDE: Microscope Slide Viewport */}
      <div style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden', borderRight: '1px solid var(--border-color)', position: 'relative' }}>
        
        {/* Viewport Toolbar */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 16px', borderBottom: '1px solid var(--border-color)', backgroundColor: 'var(--bg-secondary)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '11px', fontWeight: 600, padding: '2px 6px', borderRadius: '4px', backgroundColor: 'rgba(16,185,129,0.1)', color: 'var(--accent-color)' }}>{currentCase.id}</span>
            <span style={{ fontWeight: 600, color: '#fff' }}>{currentCase.patientName}</span>
            <span style={{ color: 'var(--text-muted)', fontSize: '12px' }}>({currentCase.biopsySite})</span>
          </div>
          
          <div style={{ display: 'flex', gap: '8px' }}>
            <button 
              onClick={() => setZoom(prev => Math.min(8, prev + 0.25))} 
              title="Zoom In" 
              style={{ backgroundColor: 'var(--bg-tertiary)', border: '1px solid var(--border-color)', color: '#fff', borderRadius: '4px', padding: '6px', cursor: 'pointer', display: 'flex' }}
            >
              <ZoomIn size={14} />
            </button>
            <button 
              onClick={() => setZoom(prev => Math.max(0.5, prev - 0.25))} 
              title="Zoom Out" 
              style={{ backgroundColor: 'var(--bg-tertiary)', border: '1px solid var(--border-color)', color: '#fff', borderRadius: '4px', padding: '6px', cursor: 'pointer', display: 'flex' }}
            >
              <ZoomOut size={14} />
            </button>
            <button 
              onClick={resetView} 
              title="Reset View" 
              style={{ backgroundColor: 'var(--bg-tertiary)', border: '1px solid var(--border-color)', color: '#fff', borderRadius: '4px', padding: '6px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '11px' }}
            >
              <RotateCcw size={14} /> Reset
            </button>
            
            <div style={{ width: '1px', backgroundColor: 'var(--border-color)', margin: '0 4px' }}></div>
            
            <button 
              onClick={() => setPinMode(!pinMode)} 
              title="Place Specimen Annotation Pin" 
              style={{ 
                backgroundColor: pinMode ? 'var(--accent-color)' : 'var(--bg-tertiary)', 
                border: '1px solid var(--border-color)', 
                color: pinMode ? '#000' : '#fff', 
                borderRadius: '4px', 
                padding: '6px 10px', 
                cursor: 'pointer', 
                display: 'flex', 
                alignItems: 'center', 
                gap: '6px',
                fontSize: '11px',
                fontWeight: 600
              }}
            >
              <MapPin size={14} />
              {pinMode ? 'Drop Mode Active' : 'Add Annotation'}
            </button>
          </div>
        </div>

        {/* Viewport Canvas Container */}
        <div 
          ref={containerRef}
          onWheel={handleWheel}
          style={{ 
            flex: 1, 
            backgroundColor: '#05070c', 
            overflow: 'hidden', 
            position: 'relative', 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center' 
          }}
        >
          {/* Zoom/Pan Transformation Target */}
          <div 
            style={{ 
              transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
              transformOrigin: 'center center',
              position: 'relative',
              display: 'inline-block',
              transition: isDragging ? 'none' : 'transform 0.1s ease-out',
              cursor: pinMode ? 'crosshair' : (isDragging ? 'grabbing' : 'grab')
            }}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
            onClick={handleCanvasClick}
          >
            {/* Slide Specimen Image */}
            <img 
              ref={imageRef}
              src={currentCase.image} 
              alt="Slide Preview" 
              style={{ 
                display: 'block', 
                maxHeight: '70vh', 
                maxWidth: '100%', 
                borderRadius: '4px', 
                userSelect: 'none', 
                pointerEvents: 'none' 
              }} 
            />

            {/* Bounding Boxes (AI Segmentation Overlay) */}
            {showBoxes && currentCase.findings && currentCase.findings.boxes.map((box, i) => (
              <div 
                key={i} 
                className="detection-box"
                style={{
                  left: `${box.x}%`,
                  top: `${box.y}%`,
                  width: `${box.w}%`,
                  height: `${box.h}%`,
                  borderColor: 
                    box.type === 'danger' ? 'var(--danger-color)' :
                    box.type === 'warning' ? 'var(--warning-color)' :
                    box.type === 'info' ? 'var(--info-color)' : 'var(--accent-color)',
                  color: 
                    box.type === 'danger' ? 'var(--danger-color)' :
                    box.type === 'warning' ? 'var(--warning-color)' :
                    box.type === 'info' ? 'var(--info-color)' : 'var(--accent-color)'
                }}
              >
                <span className="detection-label">{box.label}</span>
              </div>
            ))}

            {/* Annotation Pins */}
            {currentCase.pins && currentCase.pins.map((pin) => (
              <div 
                key={pin.id} 
                className={`roi-pin ${pin.type}`} 
                style={{ left: `${pin.x}%`, top: `${pin.y}%` }}
                onClick={(e) => { e.stopPropagation(); setSelectedPin(pin); }}
                title={pin.label}
              />
            ))}
          </div>

          {/* AI Scan Sweep Line Overlay */}
          {isScanning && (
            <>
              <div className="scanner-line"></div>
              <div className="scanner-grid"></div>
            </>
          )}

          {/* Canvas Instructions Overlay */}
          {!currentCase.findings && !isScanning && (
            <div style={{ position: 'absolute', bottom: '20px', left: '50%', transform: 'translateX(-50%)', backgroundColor: 'rgba(0,0,0,0.8)', border: '1px solid var(--border-color)', color: 'var(--text-secondary)', padding: '8px 16px', borderRadius: '20px', fontSize: '11px', pointerEvents: 'none', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <AlertTriangle size={12} style={{ color: 'var(--warning-color)' }} />
              AI scan required. Click "Run Gemini 3.5 Flash Scan" in the right sidebar.
            </div>
          )}
        </div>

        {/* Selected Pin Details Dialog Overlay */}
        {selectedPin && (
          <div className="glassmorphism" style={{ position: 'absolute', bottom: '20px', left: '20px', width: '280px', borderRadius: '8px', padding: '16px', zIndex: 100, display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span style={{ 
                  width: '8px', 
                  height: '8px', 
                  borderRadius: '50%', 
                  backgroundColor: 
                    selectedPin.type === 'danger' ? 'var(--danger-color)' :
                    selectedPin.type === 'warning' ? 'var(--warning-color)' :
                    selectedPin.type === 'info' ? 'var(--info-color)' : 'var(--accent-color)'
                }}></span>
                <strong style={{ fontSize: '13px', color: '#fff' }}>{selectedPin.label}</strong>
              </div>
              <button onClick={() => setSelectedPin(null)} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: '12px' }}>×</button>
            </div>
            <p style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>{selectedPin.note || 'No description provided.'}</p>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '4px' }}>
              <span style={{ fontSize: '10px', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>x: {selectedPin.x.toFixed(1)}% | y: {selectedPin.y.toFixed(1)}%</span>
              <button 
                onClick={() => handleDeletePin(selectedPin.id)}
                style={{ background: 'none', border: 'none', color: 'var(--danger-color)', cursor: 'pointer', fontSize: '11px', fontWeight: 600 }}
              >
                Delete Pin
              </button>
            </div>
          </div>
        )}

        {/* New Pin Registry Modal */}
        {showPinModal && (
          <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 110 }}>
            <div className="glassmorphism" style={{ width: '360px', padding: '24px', borderRadius: '10px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <h3 style={{ fontSize: '15px', color: '#fff' }}>Intraparenchymal ROI Annotation</h3>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Annotation Label</label>
                <input 
                  type="text" 
                  value={newPinLabel} 
                  onChange={(e) => setNewPinLabel(e.target.value)} 
                  placeholder="e.g. Atypical Mitosis, Tissue Necrosis"
                  style={{ backgroundColor: 'var(--bg-primary)', border: '1px solid var(--border-color)', color: '#fff', borderRadius: '6px', padding: '8px 12px', outline: 'none' }}
                  required
                />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Diagnostic Notes / Observations</label>
                <textarea 
                  value={newPinNote} 
                  onChange={(e) => setNewPinNote(e.target.value)} 
                  placeholder="Describe histopathological patterns, cellular abnormalities, or questions..."
                  style={{ backgroundColor: 'var(--bg-primary)', border: '1px solid var(--border-color)', color: '#fff', borderRadius: '6px', padding: '8px 12px', outline: 'none', minHeight: '80px', fontFamily: 'var(--font-sans)', resize: 'none' }}
                />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Risk Classification Marker</label>
                <select 
                  value={newPinType} 
                  onChange={(e) => setNewPinType(e.target.value as any)}
                  style={{ backgroundColor: 'var(--bg-primary)', border: '1px solid var(--border-color)', color: '#fff', borderRadius: '6px', padding: '8px 12px', outline: 'none', cursor: 'pointer' }}
                >
                  <option value="danger">High Risk / Malignancy Suspected (Red)</option>
                  <option value="warning">Borderline / Atypical Features (Amber)</option>
                  <option value="info">General Observation / Deposition (Blue)</option>
                  <option value="success">Normal Structure / Control Reference (Green)</option>
                </select>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                <button 
                  onClick={() => setShowPinModal(false)}
                  style={{ backgroundColor: 'transparent', border: '1px solid var(--border-color)', color: 'var(--text-secondary)', padding: '8px 16px', borderRadius: '6px', cursor: 'pointer' }}
                >
                  Cancel
                </button>
                <button 
                  onClick={handleSavePin}
                  style={{ backgroundColor: 'var(--accent-color)', color: '#fff', border: 'none', padding: '8px 16px', borderRadius: '6px', cursor: 'pointer', fontWeight: 600 }}
                >
                  Place Pin
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* RIGHT SIDE: Controls & AI Findings Panel */}
      <div style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '20px', overflowY: 'auto', backgroundColor: 'var(--bg-secondary)' }}>
        
        {/* Switch Case dropdown */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
          <label style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-secondary)' }}>Active Specimen</label>
          <select 
            value={currentCase.id} 
            onChange={(e) => onNavigate('analyzer', e.target.value)}
            style={{ backgroundColor: 'var(--bg-primary)', border: '1px solid var(--border-color)', color: '#fff', borderRadius: '6px', padding: '8px 12px', outline: 'none', cursor: 'pointer', fontWeight: 500 }}
          >
            {cases.map(c => (
              <option key={c.id} value={c.id}>[{c.id}] {c.patientName}</option>
            ))}
          </select>
        </div>

        {/* Scan Actions & Setup */}
        <div className="glassmorphism" style={{ padding: '16px', borderRadius: '8px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <h3 style={{ fontSize: '13px', borderBottom: '1px solid var(--border-color)', paddingBottom: '8px', color: '#fff', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Microscope size={14} style={{ color: 'var(--accent-color)' }} />
            AI Scan Configuration
          </h3>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>Stain Calibration</span>
            <select 
              value={stainCalibration} 
              onChange={(e) => setStainCalibration(e.target.value)}
              style={{ backgroundColor: 'var(--bg-primary)', border: '1px solid var(--border-color)', color: '#fff', borderRadius: '4px', padding: '6px', outline: 'none', fontSize: '12px', cursor: 'pointer' }}
            >
              <option value="Autodetect">Autodetect Dye Channels</option>
              <option value="H&E Dye Calibration">H&E Dye Calibration</option>
              <option value="FITC/TRITC Fluorophore">FITC/TRITC Fluorophore</option>
              <option value="DAB IHC Specimen">DAB IHC Specimen</option>
            </select>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>Analysis Depth</span>
            <div style={{ display: 'flex', gap: '6px' }}>
              {['Fast Scan', 'Deep Diagnostic'].map(mode => (
                <button
                  key={mode}
                  onClick={() => setDiagnosticDepth(mode)}
                  style={{ 
                    flex: 1, 
                    fontSize: '11px', 
                    padding: '6px', 
                    borderRadius: '4px', 
                    cursor: 'pointer',
                    border: '1px solid',
                    borderColor: diagnosticDepth === mode ? 'var(--accent-color)' : 'var(--border-color)',
                    backgroundColor: diagnosticDepth === mode ? 'rgba(16, 185, 129, 0.15)' : 'var(--bg-primary)',
                    color: diagnosticDepth === mode ? 'var(--accent-color)' : 'var(--text-secondary)',
                    fontWeight: 600
                  }}
                >
                  {mode}
                </button>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Confidence Threshold</span>
              <span style={{ color: 'var(--accent-color)', fontFamily: 'var(--font-mono)' }}>{confidenceThreshold}%</span>
            </div>
            <input 
              type="range" 
              min="30" 
              max="95" 
              value={confidenceThreshold}
              onChange={(e) => setConfidenceThreshold(parseInt(e.target.value))}
              style={{ accentColor: 'var(--accent-color)', width: '100%', cursor: 'pointer' }}
            />
          </div>

          {/* Trigger Scan Button */}
          {isScanning ? (
            <div style={{ marginTop: '6px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '4px' }}>
                <span style={{ color: 'var(--accent-color)', fontWeight: 500, display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <span className="scanner-line" style={{ position: 'relative', width: '8px', height: '8px', display: 'inline-block', borderRadius: '50%', animation: 'none', backgroundColor: 'var(--accent-color)' }}></span>
                  Scanning Slide spec...
                </span>
                <span style={{ fontFamily: 'var(--font-mono)' }}>{scanProgress}%</span>
              </div>
              <div style={{ height: '4px', backgroundColor: 'var(--bg-primary)', borderRadius: '2px', overflow: 'hidden' }}>
                <div style={{ width: `${scanProgress}%`, height: '100%', backgroundColor: 'var(--accent-color)', transition: 'width 0.2s' }}></div>
              </div>
            </div>
          ) : (
            <button
              onClick={handleRunAI}
              style={{
                marginTop: '6px',
                backgroundColor: 'var(--accent-color)',
                color: '#fff',
                border: 'none',
                borderRadius: '6px',
                padding: '10px 14px',
                fontWeight: 700,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                transition: 'background-color 0.2s'
              }}
              onMouseOver={(e) => e.currentTarget.style.backgroundColor = 'var(--accent-hover)'}
              onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'var(--accent-color)'}
            >
              <Play size={14} fill="currentColor" />
              Run Gemini 3.5 Flash Scan
            </button>
          )}
        </div>

        {/* Live Terminal logs */}
        {terminalLogs.length > 0 && (
          <div className="glassmorphism" style={{ padding: '12px', borderRadius: '6px', backgroundColor: '#070a13', border: '1px solid var(--border-color)', display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <div style={{ fontSize: '10px', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '4px', fontFamily: 'var(--font-mono)' }}>
              <Terminal size={10} />
              ANALYSIS PIPELINE TERMINAL LOGS
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', maxHeight: '100px', overflowY: 'auto', fontFamily: 'var(--font-mono)', fontSize: '10px', color: '#10b981' }}>
              {terminalLogs.map((log, i) => (
                <div key={i}>{log}</div>
              ))}
            </div>
          </div>
        )}

        {/* AI FINDINGS COMPONENT */}
        {currentCase.findings ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', flex: 1 }}>
            
            {/* Tabs Selector */}
            <div style={{ display: 'flex', borderBottom: '1px solid var(--border-color)', gap: '16px' }}>
              {(['overview', 'findings', 'notes'] as const).map(tab => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  style={{
                    background: 'none',
                    border: 'none',
                    borderBottom: activeTab === tab ? '2px solid var(--accent-color)' : '2px solid transparent',
                    color: activeTab === tab ? 'var(--accent-color)' : 'var(--text-secondary)',
                    fontWeight: 600,
                    padding: '6px 4px',
                    fontSize: '12px',
                    cursor: 'pointer',
                    textTransform: 'capitalize'
                  }}
                >
                  {tab}
                </button>
              ))}
            </div>

            {/* Tab Contents */}
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '12px' }}>
              
              {/* Tab 1: Overview */}
              {activeTab === 'overview' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  
                  {/* Diagnosis */}
                  <div className="glassmorphism" style={{ padding: '14px', borderRadius: '8px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <span style={{ fontSize: '10px', color: 'var(--text-muted)', fontWeight: 600 }}>DIAGNOSTIC CONCLUSION</span>
                    <strong style={{ fontSize: '14px', color: 'var(--danger-color)' }}>{currentCase.findings.diagnosis}</strong>
                  </div>

                  {/* Quantitative Details Grid */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                    <div className="glassmorphism" style={{ padding: '12px', borderRadius: '8px' }}>
                      <div style={{ fontSize: '10px', color: 'var(--text-muted)', fontWeight: 600 }}>TUMOR CELLULARITY</div>
                      <div style={{ fontSize: '16px', fontWeight: 700, color: '#fff', marginTop: '2px' }}>{currentCase.findings.cellularity}%</div>
                    </div>
                    <div className="glassmorphism" style={{ padding: '12px', borderRadius: '8px' }}>
                      <div style={{ fontSize: '10px', color: 'var(--text-muted)', fontWeight: 600 }}>MITOTIC RATE</div>
                      <div style={{ fontSize: '16px', fontWeight: 700, color: '#fff', marginTop: '2px' }}>{currentCase.findings.mitoticRate}</div>
                    </div>
                  </div>

                  {/* Markers */}
                  <div className="glassmorphism" style={{ padding: '12px', borderRadius: '8px' }}>
                    <div style={{ fontSize: '10px', color: 'var(--text-muted)', fontWeight: 600 }}>BIOMARKER PANEL STATUS</div>
                    <div style={{ fontSize: '13px', fontWeight: 600, color: '#fff', marginTop: '2px', fontFamily: 'var(--font-mono)' }}>{currentCase.findings.markers}</div>
                  </div>

                  {/* Staged review checklist */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', border: '1px solid var(--border-color)', borderRadius: '6px', padding: '10px', backgroundColor: 'var(--bg-primary)' }}>
                    <CheckCircle2 size={16} style={{ color: currentCase.status === 'Completed' ? 'var(--accent-color)' : 'var(--text-muted)' }} />
                    <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Pathologist Approval Sign-Off</span>
                    {currentCase.status !== 'Completed' && (
                      <button 
                        onClick={handleSignOff}
                        style={{ marginLeft: 'auto', backgroundColor: 'var(--accent-color)', color: '#000', border: 'none', borderRadius: '4px', padding: '4px 8px', fontSize: '11px', fontWeight: 700, cursor: 'pointer' }}
                      >
                        Sign Off
                      </button>
                    )}
                  </div>
                </div>
              )}

              {/* Tab 2: Findings Details */}
              {activeTab === 'findings' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  
                  {/* Segmentation overlays count */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '11px', color: 'var(--text-secondary)' }}>
                    <span>Overlay Cellular Segmentations ({currentCase.findings.boxes.length})</span>
                    <button 
                      onClick={() => setShowBoxes(!showBoxes)}
                      style={{ background: 'none', border: 'none', color: 'var(--accent-color)', cursor: 'pointer', fontSize: '11px', fontWeight: 600 }}
                    >
                      {showBoxes ? 'Hide Overlays' : 'Show Overlays'}
                    </button>
                  </div>

                  {/* Details paragraph */}
                  <div className="glassmorphism" style={{ padding: '12px', borderRadius: '8px', fontSize: '12px', color: 'var(--text-secondary)', lineHeight: '145%' }}>
                    <div style={{ fontSize: '10px', color: 'var(--text-muted)', fontWeight: 600, marginBottom: '6px' }}>MORPHOLOGICAL REPORT</div>
                    {currentCase.findings.details}
                  </div>

                  {/* List of segmentations */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    {Array.from(new Set(currentCase.findings.boxes.map(b => b.label))).map(label => {
                      const count = currentCase.findings?.boxes.filter(b => b.label === label).length || 0;
                      const box = currentCase.findings?.boxes.find(b => b.label === label);
                      return (
                        <div key={label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '6px 10px', borderRadius: '4px', backgroundColor: 'var(--bg-primary)', borderLeft: '3px solid', borderColor: box?.type === 'danger' ? 'var(--danger-color)' : box?.type === 'warning' ? 'var(--warning-color)' : box?.type === 'info' ? 'var(--info-color)' : 'var(--accent-color)' }}>
                          <span style={{ fontSize: '12px', fontWeight: 500 }}>{label}</span>
                          <span style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', fontWeight: 600, color: 'var(--text-muted)' }}>{count} detected</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Tab 3: Patient Intake notes */}
              {activeTab === 'notes' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '12px' }}>
                  <div className="glassmorphism" style={{ padding: '12px', borderRadius: '8px' }}>
                    <div style={{ fontSize: '10px', color: 'var(--text-muted)', fontWeight: 600, marginBottom: '4px' }}>ATTENDING PATHOLOGIST</div>
                    <div style={{ color: '#fff', fontWeight: 500 }}>{currentCase.attendingPathologist}</div>
                  </div>
                  <div className="glassmorphism" style={{ padding: '12px', borderRadius: '8px' }}>
                    <div style={{ fontSize: '10px', color: 'var(--text-muted)', fontWeight: 600, marginBottom: '4px' }}>CLINICAL REGISTRY BACKGROUND</div>
                    <div style={{ color: 'var(--text-secondary)', lineHeight: '140%' }}>
                      {currentCase.preScanNotes || 'No initial intake notes entered.'}
                    </div>
                  </div>
                </div>
              )}

            </div>
          </div>
        ) : (
          <div style={{ display: 'flex', flex: 1, flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '32px', color: 'var(--text-muted)', textAlign: 'center', border: '1px dashed var(--border-color)', borderRadius: '8px' }}>
            <Microscope size={28} style={{ marginBottom: '12px', color: 'var(--text-muted)' }} />
            No scanning findings loaded.<br />Select configuration and click "Run Gemini 3.5 Flash Scan".
          </div>
        )}

      </div>

    </div>
  );
};
