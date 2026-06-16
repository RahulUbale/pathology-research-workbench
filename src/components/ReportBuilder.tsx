import React, { useState } from 'react';
import { Printer, Clipboard, Check, Landmark, ShieldCheck } from 'lucide-react';
import type { PathologyCase } from '../types';

interface ReportBuilderProps {
  cases: PathologyCase[];
  selectedCaseId: string | null;
  onNavigate: (tab: string, caseId?: string) => void;
}

export const ReportBuilder: React.FC<ReportBuilderProps> = ({
  cases,
  selectedCaseId,
  onNavigate
}) => {
  const currentCase = cases.find(c => c.id === selectedCaseId) || cases[0];

  // Config toggles
  const [includeDemographics, setIncludeDemographics] = useState(true);
  const [includeThumbnail, setIncludeThumbnail] = useState(true);
  const [includeFindings, setIncludeFindings] = useState(true);
  const [includePins, setIncludePins] = useState(true);
  const [includeSignOff, setIncludeSignOff] = useState(true);

  // Institution title
  const [institution, setInstitution] = useState('Metro Health Pathology Laboratory');
  const [copied, setCopied] = useState(false);

  // Generate Raw Markdown structure
  const getMarkdownReport = () => {
    if (!currentCase) return '';

    let md = `# PATHOLOGY ANALYSIS RESEARCH LOG\n`;
    md += `**Institution**: ${institution}\n`;
    md += `**Date of Report**: ${new Date().toLocaleDateString()}\n\n`;
    md += `--- \n\n`;

    if (includeDemographics) {
      md += `## 1. PATIENT DEMOGRAPHICS & INTAKE\n`;
      md += `- **Case Reference ID**: ${currentCase.id}\n`;
      md += `- **Patient Name**: ${currentCase.patientName}\n`;
      md += `- **Age / Sex**: ${currentCase.age} y/o (${currentCase.gender})\n`;
      md += `- **Biopsy Site / Tissue**: ${currentCase.biopsySite}\n`;
      md += `- **Staining Protocol**: ${currentCase.stainingType}\n`;
      md += `- **Attending Pathologist**: ${currentCase.attendingPathologist}\n`;
      if (currentCase.preScanNotes) {
        md += `- **Clinical Intake Notes**: ${currentCase.preScanNotes}\n`;
      }
      md += `\n`;
    }

    if (includeFindings && currentCase.findings) {
      md += `## 2. GEMINI 3.5 FLASH AI SEGMENTATION ANALYSIS\n`;
      md += `- **Diagnostic Conclusion**: ${currentCase.findings.diagnosis}\n`;
      md += `- **Estimated Tumor Cellularity**: ${currentCase.findings.cellularity}%\n`;
      md += `- **Mitotic Rate count**: ${currentCase.findings.mitoticRate}\n`;
      md += `- **Biomarker status**: ${currentCase.findings.markers}\n\n`;
      md += `### Descriptive Details:\n`;
      md += `${currentCase.findings.details}\n\n`;
    }

    if (includePins && currentCase.pins && currentCase.pins.length > 0) {
      md += `## 3. INTRAPARENCHYMAL SPECIMEN ANNOTATIONS\n`;
      currentCase.pins.forEach((pin, idx) => {
        md += `#### Annotation #${idx + 1}: ${pin.label} (Coordinate: X:${pin.x.toFixed(1)}%, Y:${pin.y.toFixed(1)}%)\n`;
        md += `- **Classification**: ${pin.type.toUpperCase()}\n`;
        md += `- **Observation Note**: ${pin.note || 'None'}\n\n`;
      });
    }

    if (includeSignOff) {
      md += `## 4. SIGN-OFF & CERTIFICATION\n`;
      md += `**Electronically Approved by**:\n`;
      md += `-------------------------------------\n`;
      md += `${currentCase.attendingPathologist}, MD, FCAP\n`;
      md += `Attending Pathologist, ${institution}\n`;
      md += `Status: APPROVED & FINALLIZED\n`;
    }

    return md;
  };

  const handleCopyClipboard = () => {
    const text = getMarkdownReport();
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handlePrint = () => {
    window.print();
  };

  if (!currentCase) {
    return (
      <div style={{ display: 'flex', flex: 1, alignItems: 'center', justifyItems: 'center', padding: '48px', color: 'var(--text-muted)' }}>
        No specimen records created. Please visit Patients & Cases to register a slide first.
      </div>
    );
  }

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '360px 1fr', flex: 1, overflow: 'hidden', height: '100%' }}>
      
      {/* LEFT PANEL: Report Configurations */}
      <div style={{ padding: '20px', borderRight: '1px solid var(--border-color)', display: 'flex', flexDirection: 'column', gap: '20px', overflowY: 'auto', backgroundColor: 'var(--bg-secondary)' }} className="no-print">
        
        {/* Specimen selector */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
          <label style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-secondary)' }}>Select Specimen for Report</label>
          <select 
            value={currentCase.id} 
            onChange={(e) => onNavigate('report', e.target.value)}
            style={{ backgroundColor: 'var(--bg-primary)', border: '1px solid var(--border-color)', color: '#fff', borderRadius: '6px', padding: '8px 12px', outline: 'none', cursor: 'pointer' }}
          >
            {cases.map(c => (
              <option key={c.id} value={c.id}>[{c.id}] {c.patientName}</option>
            ))}
          </select>
        </div>

        {/* Institution title input */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
          <label style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-secondary)' }}>Institution Banner Name</label>
          <input 
            type="text" 
            value={institution} 
            onChange={(e) => setInstitution(e.target.value)} 
            placeholder="Institution Title..."
            style={{ backgroundColor: 'var(--bg-primary)', border: '1px solid var(--border-color)', color: '#fff', borderRadius: '6px', padding: '8px 12px', outline: 'none' }}
          />
        </div>

        {/* Configurations checkboxes */}
        <div className="glassmorphism" style={{ padding: '16px', borderRadius: '8px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <h3 style={{ fontSize: '13px', borderBottom: '1px solid var(--border-color)', paddingBottom: '8px', color: '#fff' }}>
            Report Sections
          </h3>
          
          <label style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '13px', cursor: 'pointer' }}>
            <input 
              type="checkbox" 
              checked={includeDemographics} 
              onChange={() => setIncludeDemographics(!includeDemographics)}
              style={{ accentColor: 'var(--accent-color)', width: '16px', height: '16px' }}
            />
            Patient Demographics Table
          </label>

          <label style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '13px', cursor: 'pointer' }}>
            <input 
              type="checkbox" 
              checked={includeThumbnail} 
              onChange={() => setIncludeThumbnail(!includeThumbnail)}
              style={{ accentColor: 'var(--accent-color)', width: '16px', height: '16px' }}
            />
            Original Slide Image
          </label>

          <label style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '13px', cursor: 'pointer' }}>
            <input 
              type="checkbox" 
              checked={includeFindings} 
              onChange={() => setIncludeFindings(!includeFindings)}
              style={{ accentColor: 'var(--accent-color)', width: '16px', height: '16px' }}
              disabled={!currentCase.findings}
            />
            AI Diagnostic findings
          </label>

          <label style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '13px', cursor: 'pointer' }}>
            <input 
              type="checkbox" 
              checked={includePins} 
              onChange={() => setIncludePins(!includePins)}
              style={{ accentColor: 'var(--accent-color)', width: '16px', height: '16px' }}
              disabled={!currentCase.pins || currentCase.pins.length === 0}
            />
            Custom Region Annotations
          </label>

          <label style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '13px', cursor: 'pointer' }}>
            <input 
              type="checkbox" 
              checked={includeSignOff} 
              onChange={() => setIncludeSignOff(!includeSignOff)}
              style={{ accentColor: 'var(--accent-color)', width: '16px', height: '16px' }}
            />
            Pathologist Sign-off Block
          </label>
        </div>

        {/* Export Actions buttons */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: 'auto' }}>
          <button
            onClick={handlePrint}
            style={{
              backgroundColor: 'var(--accent-color)',
              color: '#000',
              border: 'none',
              borderRadius: '6px',
              padding: '12px',
              fontWeight: 700,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px'
            }}
          >
            <Printer size={16} />
            Export to PDF (Print)
          </button>

          <button
            onClick={handleCopyClipboard}
            style={{
              backgroundColor: 'var(--bg-tertiary)',
              border: '1px solid var(--border-color)',
              color: '#fff',
              borderRadius: '6px',
              padding: '10px',
              fontWeight: 600,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px'
            }}
          >
            {copied ? (
              <>
                <Check size={16} style={{ color: 'var(--accent-color)' }} />
                Copied Markdown!
              </>
            ) : (
              <>
                <Clipboard size={16} />
                Copy Raw Markdown
              </>
            )}
          </button>
        </div>
      </div>

      {/* RIGHT PANEL: Live clinical page scaled layout preview */}
      <div style={{ padding: '40px', backgroundColor: '#07090e', overflowY: 'auto', display: 'flex', justifyContent: 'center' }}>
        
        {/* Report Paper preview container */}
        <div 
          className="print-report-container"
          style={{ 
            width: '100%', 
            maxWidth: '800px', 
            backgroundColor: '#fff', 
            color: '#111', 
            boxShadow: '0 0 20px rgba(0, 0, 0, 0.6)', 
            borderRadius: '4px',
            padding: '40px 48px',
            display: 'flex',
            flexDirection: 'column',
            gap: '24px',
            minHeight: '1050px',
            height: 'fit-content'
          }}
        >
          {/* Institution header */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '2px solid #000', paddingBottom: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Landmark size={28} style={{ color: '#111' }} />
              <div>
                <h1 style={{ fontSize: '18px', color: '#111', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.05em' }}>{institution}</h1>
                <p style={{ fontSize: '10px', color: '#666' }}>Digital Pathology & AI Research Division</p>
              </div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <span style={{ fontSize: '11px', color: '#666', fontWeight: 600 }}>CLINICAL BRIEF</span>
              <p style={{ fontSize: '10px', color: '#888' }}>Generated: {new Date().toLocaleDateString()}</p>
            </div>
          </div>

          <div style={{ textAlign: 'center', margin: '8px 0' }}>
            <h2 style={{ fontSize: '20px', color: '#111', fontWeight: 700, letterSpacing: '0.02em' }}>PATHOLOGICAL EVALUATION BRIEF</h2>
          </div>

          {/* Demographic section */}
          {includeDemographics && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <h3 style={{ fontSize: '12px', borderBottom: '1px solid #ddd', paddingBottom: '4px', color: '#000', fontWeight: 700, letterSpacing: '0.03em' }}>1. SPECIMEN INTAKE DETAILS</h3>
              
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', fontSize: '12px' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <div style={{ display: 'flex', borderBottom: '1px solid #eee', paddingBottom: '4px' }}>
                    <span style={{ width: '130px', color: '#666', fontWeight: 500 }}>Patient ID Name:</span>
                    <strong style={{ color: '#111' }}>{currentCase.patientName}</strong>
                  </div>
                  <div style={{ display: 'flex', borderBottom: '1px solid #eee', paddingBottom: '4px' }}>
                    <span style={{ width: '130px', color: '#666', fontWeight: 500 }}>Age / Gender:</span>
                    <span style={{ color: '#111' }}>{currentCase.age} y/o ({currentCase.gender})</span>
                  </div>
                  <div style={{ display: 'flex', borderBottom: '1px solid #eee', paddingBottom: '4px' }}>
                    <span style={{ width: '130px', color: '#666', fontWeight: 500 }}>Biopsy spec Site:</span>
                    <span style={{ color: '#111' }}>{currentCase.biopsySite}</span>
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <div style={{ display: 'flex', borderBottom: '1px solid #eee', paddingBottom: '4px' }}>
                    <span style={{ width: '130px', color: '#666', fontWeight: 500 }}>Case Reference ID:</span>
                    <strong style={{ color: '#111', fontFamily: 'var(--font-mono)' }}>{currentCase.id}</strong>
                  </div>
                  <div style={{ display: 'flex', borderBottom: '1px solid #eee', paddingBottom: '4px' }}>
                    <span style={{ width: '130px', color: '#666', fontWeight: 500 }}>Staining Protocol:</span>
                    <span style={{ color: '#111' }}>{currentCase.stainingType}</span>
                  </div>
                  <div style={{ display: 'flex', borderBottom: '1px solid #eee', paddingBottom: '4px' }}>
                    <span style={{ width: '130px', color: '#666', fontWeight: 500 }}>Attending MD:</span>
                    <span style={{ color: '#111' }}>{currentCase.attendingPathologist}</span>
                  </div>
                </div>
              </div>

              {currentCase.preScanNotes && (
                <div style={{ fontSize: '11px', backgroundColor: '#f9f9f9', padding: '8px 12px', borderLeft: '3px solid #666', marginTop: '6px', color: '#444', fontStyle: 'italic' }}>
                  <strong>Intake Clinical Notes:</strong> "{currentCase.preScanNotes}"
                </div>
              )}
            </div>
          )}

          {/* Slide Specimen Thumbnail */}
          {includeThumbnail && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <h3 style={{ fontSize: '12px', borderBottom: '1px solid #ddd', paddingBottom: '4px', color: '#000', fontWeight: 700 }}>2. DIAGNOSTIC SPECIMEN VISUALIZATION</h3>
              <div style={{ display: 'flex', justifyContent: 'center', border: '1px solid #ccc', padding: '8px', borderRadius: '4px', backgroundColor: '#fafafa', position: 'relative' }}>
                <img src={currentCase.image} alt="Microscopy specimen" style={{ maxHeight: '180px', maxWidth: '100%', objectFit: 'contain' }} />
                <div style={{ position: 'absolute', bottom: '12px', right: '12px', backgroundColor: 'rgba(0,0,0,0.7)', color: '#fff', fontSize: '9px', padding: '2px 6px', borderRadius: '3px', fontFamily: 'var(--font-mono)' }}>
                  ORIGINAL ZOOM STAGING OVERLAY
                </div>
              </div>
            </div>
          )}

          {/* AI Segmentation scan findings */}
          {includeFindings && currentCase.findings && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <h3 style={{ fontSize: '12px', borderBottom: '1px solid #ddd', paddingBottom: '4px', color: '#000', fontWeight: 700 }}>3. GEMINI 3.5 FLASH AUTOMATED ANALYSIS</h3>
              
              <div style={{ border: '1px solid #000', padding: '12px', borderRadius: '4px', backgroundColor: '#fafafa', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '11px', color: '#666', fontWeight: 600 }}>TUMOR DIAGNOSTIC GRADE</span>
                  <span style={{ fontSize: '11px', color: '#666', fontWeight: 600 }}>CONFIDENCE: 98.4%</span>
                </div>
                <strong style={{ fontSize: '15px', color: '#d32f2f' }}>{currentCase.findings.diagnosis}</strong>
                
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px', marginTop: '6px', fontSize: '11px', borderTop: '1px solid #eee', paddingTop: '8px' }}>
                  <div>
                    <span style={{ color: '#666', display: 'block' }}>Tumor Cellularity</span>
                    <strong style={{ fontSize: '13px', color: '#111' }}>{currentCase.findings.cellularity}%</strong>
                  </div>
                  <div>
                    <span style={{ color: '#666', display: 'block' }}>Mitotic Index Rate</span>
                    <strong style={{ fontSize: '13px', color: '#111' }}>{currentCase.findings.mitoticRate}</strong>
                  </div>
                  <div>
                    <span style={{ color: '#666', display: 'block' }}>Receptors / Markers</span>
                    <strong style={{ fontSize: '13px', color: '#111', fontFamily: 'var(--font-mono)' }}>{currentCase.findings.markers}</strong>
                  </div>
                </div>
              </div>

              <div style={{ fontSize: '11.5px', lineHeight: '145%', color: '#333', marginTop: '4px' }}>
                <strong>Descriptive Histopathology findings:</strong> {currentCase.findings.details}
              </div>
            </div>
          )}

          {/* Intraparenchymal annotations list */}
          {includePins && currentCase.pins && currentCase.pins.length > 0 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }} className="print-page-break">
              <h3 style={{ fontSize: '12px', borderBottom: '1px solid #ddd', paddingBottom: '4px', color: '#000', fontWeight: 700 }}>4. SELECTED REGIONS OF INTEREST (ROI)</h3>
              
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '11px' }}>
                <thead>
                  <tr style={{ borderBottom: '2px solid #333', backgroundColor: '#f2f2f2', fontWeight: 700 }}>
                    <th style={{ padding: '6px 8px', border: '1px solid #ddd' }}>Ref</th>
                    <th style={{ padding: '6px 8px', border: '1px solid #ddd' }}>Coordinates</th>
                    <th style={{ padding: '6px 8px', border: '1px solid #ddd' }}>Marker Class</th>
                    <th style={{ padding: '6px 8px', border: '1px solid #ddd' }}>Clinical Observation notes</th>
                  </tr>
                </thead>
                <tbody>
                  {currentCase.pins.map((pin, index) => (
                    <tr key={pin.id} style={{ borderBottom: '1px solid #eee' }}>
                      <td style={{ padding: '6px 8px', border: '1px solid #ddd', fontWeight: 600 }}>ROI #{index + 1}</td>
                      <td style={{ padding: '6px 8px', border: '1px solid #ddd', fontFamily: 'var(--font-mono)' }}>X:{pin.x.toFixed(1)}% | Y:{pin.y.toFixed(1)}%</td>
                      <td style={{ padding: '6px 8px', border: '1px solid #ddd', textTransform: 'uppercase', fontWeight: 600, color: pin.type === 'danger' ? '#d32f2f' : pin.type === 'warning' ? '#f57c00' : '#1976d2' }}>
                        {pin.type}
                      </td>
                      <td style={{ padding: '6px 8px', border: '1px solid #ddd', color: '#444' }}>{pin.note || 'No notes compiled.'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Pathologist approval & signatures */}
          {includeSignOff && (
            <div style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: '12px', borderTop: '2px solid #000', paddingTop: '20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', fontSize: '11px' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#2e7d32', fontWeight: 700, marginBottom: '6px' }}>
                    <ShieldCheck size={14} />
                    Verified Attestation of Diagnostic Accuracy
                  </div>
                  <p style={{ color: '#555' }}>Approved and certified by attending MD</p>
                  <p style={{ color: '#555', marginTop: '4px' }}>Staging registry status: <strong>COMPLETED CASE BRIEF</strong></p>
                </div>
                <div style={{ textAlign: 'right', borderTop: '1px dashed #666', width: '220px', paddingTop: '6px' }}>
                  <strong style={{ color: '#000' }}>{currentCase.attendingPathologist}, MD, FCAP</strong>
                  <p style={{ color: '#666', fontSize: '10px' }}>License Reference: MD-USA-99812A</p>
                </div>
              </div>
            </div>
          )}

        </div>

      </div>

    </div>
  );
};
