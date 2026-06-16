import React from 'react';
import { Layers, Users, CheckCircle, Clock, ArrowRight, Cpu, Database, Sparkles, FileText } from 'lucide-react';
import type { PathologyCase } from '../types';

interface DashboardProps {
  cases: PathologyCase[];
  onNavigate: (tab: string, caseId?: string) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ cases, onNavigate }) => {
  // Compute analytics numbers
  const totalCases = cases.length;
  const completedScans = cases.filter(c => c.status === 'Completed').length;
  const pendingReviews = cases.filter(c => c.status === 'Pending Review' || c.status === 'Analyzing').length;
  
  // Staining stats
  const stains = cases.reduce((acc, c) => {
    acc[c.stainingType] = (acc[c.stainingType] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  return (
    <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '24px', overflowY: 'auto', flex: 1 }}>
      
      {/* Top Banner */}
      <div className="glassmorphism" style={{ padding: '24px', borderRadius: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.1) 0%, rgba(17, 24, 39, 0.7) 100%)' }}>
        <div>
          <h2 style={{ fontSize: '22px', marginBottom: '6px', color: '#fff', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Sparkles style={{ color: 'var(--accent-color)' }} size={24} />
            Pathology Research Workbench
          </h2>
          <p style={{ color: 'var(--text-secondary)' }}>Welcome to the automated digital pathology analysis terminal. Upload microscopy slides and generate structured research logs with Gemini AI.</p>
        </div>
        <button 
          onClick={() => onNavigate('analyzer')}
          style={{ 
            backgroundColor: 'var(--accent-color)', 
            color: '#fff', 
            border: 'none', 
            borderRadius: '6px', 
            padding: '10px 16px', 
            fontWeight: 600, 
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            transition: 'background-color 0.2s'
          }}
          onMouseOver={(e) => e.currentTarget.style.backgroundColor = 'var(--accent-hover)'}
          onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'var(--accent-color)'}
        >
          New Slide Scan
          <ArrowRight size={16} />
        </button>
      </div>

      {/* Stats Cards Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px' }}>
        
        {/* Total Patients */}
        <div className="glassmorphism" style={{ padding: '20px', borderRadius: '10px', display: 'flex', gap: '16px', alignItems: 'center' }}>
          <div style={{ backgroundColor: 'rgba(59, 130, 246, 0.15)', color: 'var(--info-color)', padding: '12px', borderRadius: '8px' }}>
            <Users size={24} />
          </div>
          <div>
            <div style={{ fontSize: '12px', color: 'var(--text-secondary)', fontWeight: 500 }}>Total Patients</div>
            <div style={{ fontSize: '24px', fontWeight: 700, color: '#fff', marginTop: '4px' }}>{totalCases}</div>
          </div>
        </div>

        {/* AI Scans Done */}
        <div className="glassmorphism" style={{ padding: '20px', borderRadius: '10px', display: 'flex', gap: '16px', alignItems: 'center' }}>
          <div style={{ backgroundColor: 'rgba(16, 185, 129, 0.15)', color: 'var(--accent-color)', padding: '12px', borderRadius: '8px' }}>
            <CheckCircle size={24} />
          </div>
          <div>
            <div style={{ fontSize: '12px', color: 'var(--text-secondary)', fontWeight: 500 }}>Completed AI Scans</div>
            <div style={{ fontSize: '24px', fontWeight: 700, color: '#fff', marginTop: '4px' }}>{completedScans}</div>
          </div>
        </div>

        {/* Pending Review */}
        <div className="glassmorphism" style={{ padding: '20px', borderRadius: '10px', display: 'flex', gap: '16px', alignItems: 'center' }}>
          <div style={{ backgroundColor: 'rgba(245, 158, 11, 0.15)', color: 'var(--warning-color)', padding: '12px', borderRadius: '8px' }}>
            <Clock size={24} />
          </div>
          <div>
            <div style={{ fontSize: '12px', color: 'var(--text-secondary)', fontWeight: 500 }}>Pending Review</div>
            <div style={{ fontSize: '24px', fontWeight: 700, color: '#fff', marginTop: '4px' }}>{pendingReviews}</div>
          </div>
        </div>

        {/* Active Stains */}
        <div className="glassmorphism" style={{ padding: '20px', borderRadius: '10px', display: 'flex', gap: '16px', alignItems: 'center' }}>
          <div style={{ backgroundColor: 'rgba(139, 92, 246, 0.15)', color: '#a78bfa', padding: '12px', borderRadius: '8px' }}>
            <Layers size={24} />
          </div>
          <div>
            <div style={{ fontSize: '12px', color: 'var(--text-secondary)', fontWeight: 500 }}>Active Stains</div>
            <div style={{ fontSize: '24px', fontWeight: 700, color: '#fff', marginTop: '4px' }}>{Object.keys(stains).length} Types</div>
          </div>
        </div>

      </div>

      {/* Main Grid Content */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '20px', alignItems: 'start' }}>
        
        {/* Recent Cases */}
        <div className="glassmorphism" style={{ padding: '20px', borderRadius: '10px', display: 'flex', flexDirection: 'column', gap: '16px', overflow: 'hidden' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ fontSize: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <FileText size={18} style={{ color: 'var(--accent-color)' }} />
              Recent Pathology Cases
            </h3>
            <button 
              onClick={() => onNavigate('metadata')}
              style={{ background: 'none', border: 'none', color: 'var(--accent-color)', cursor: 'pointer', fontSize: '12px', display: 'flex', alignItems: 'center', gap: '4px' }}
            >
              Manage All
              <ArrowRight size={12} />
            </button>
          </div>
          
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-secondary)', fontSize: '12px' }}>
                  <th style={{ padding: '10px 8px' }}>Case ID</th>
                  <th style={{ padding: '10px 8px' }}>Patient</th>
                  <th style={{ padding: '10px 8px' }}>Biopsy Site</th>
                  <th style={{ padding: '10px 8px' }}>Staining</th>
                  <th style={{ padding: '10px 8px' }}>Status</th>
                  <th style={{ padding: '10px 8px', textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {cases.slice(0, 5).map(c => (
                  <tr key={c.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)', fontSize: '13px', transition: 'background-color 0.15s' }} className="case-row-hover">
                    <td style={{ padding: '12px 8px', fontFamily: 'var(--font-mono)', fontWeight: 500, color: 'var(--accent-color)' }}>{c.id}</td>
                    <td style={{ padding: '12px 8px', fontWeight: 500 }}>{c.patientName}</td>
                    <td style={{ padding: '12px 8px', color: 'var(--text-secondary)' }}>{c.biopsySite}</td>
                    <td style={{ padding: '12px 8px', color: 'var(--text-muted)' }}>{c.stainingType}</td>
                    <td style={{ padding: '12px 8px' }}>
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
                    <td style={{ padding: '12px 8px', textAlign: 'right' }}>
                      <button 
                        onClick={() => onNavigate('analyzer', c.id)}
                        style={{ 
                          backgroundColor: 'rgba(255,255,255,0.05)', 
                          color: '#fff', 
                          border: 'none', 
                          borderRadius: '4px', 
                          padding: '4px 8px', 
                          cursor: 'pointer',
                          fontSize: '12px'
                        }}
                      >
                        View Slide
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Diagnostics & Hardware */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          
          {/* AI Status */}
          <div className="glassmorphism" style={{ padding: '20px', borderRadius: '10px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <h3 style={{ fontSize: '15px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Cpu size={18} style={{ color: 'var(--accent-color)' }} />
              Workbench Diagnostics
            </h3>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.03)', paddingBottom: '8px' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Gemini AI API Model</span>
                <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 600, color: 'var(--accent-color)' }}>gemini-3.5-flash</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.03)', paddingBottom: '8px' }}>
                <span style={{ color: 'var(--text-secondary)' }}>API Status</span>
                <span style={{ fontWeight: 600, color: '#10b981', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <span style={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: '#10b981', display: 'inline-block' }}></span>
                  Connected
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.03)', paddingBottom: '8px' }}>
                <span style={{ color: 'var(--text-secondary)' }}>CUDA GPU Core Staging</span>
                <span style={{ fontWeight: 600, color: 'var(--accent-color)' }}>Active (RTX 4090)</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-secondary)' }}>RAM Allocation</span>
                <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-secondary)' }}>2.4 GB / 32.0 GB</span>
              </div>
            </div>
          </div>

          {/* Database Info */}
          <div className="glassmorphism" style={{ padding: '20px', borderRadius: '10px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <h3 style={{ fontSize: '15px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Database size={18} style={{ color: 'var(--accent-color)' }} />
              Local Storage DB
            </h3>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Status</span>
                <span style={{ color: '#10b981', fontWeight: 600 }}>Operational</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Records Cached</span>
                <span style={{ color: '#fff', fontWeight: 600 }}>{totalCases} cases</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Slide Cache Size</span>
                <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-secondary)' }}>8.4 MB</span>
              </div>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};
