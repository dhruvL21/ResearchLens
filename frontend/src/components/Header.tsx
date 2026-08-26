import React from 'react';
import {
  BrainCircuit,
  Database,
  Layers,
  MessageSquare,
  FileText,
  UploadCloud,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { SystemStatus } from '../types';

interface HeaderProps {
  activeTab: 'upload' | 'chat' | 'report';
  setActiveTab: (tab: 'upload' | 'chat' | 'report') => void;
  status: SystemStatus;
  docsCount: number;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  status,
  docsCount
}) => {
  return (
    <header style={{
      position: 'sticky',
      top: 0,
      zIndex: 50,
      background: 'rgba(9, 13, 22, 0.85)',
      backdropFilter: 'blur(16px)',
      borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
      padding: '12px 24px'
    }}>
      <div style={{
        maxWidth: '1440px',
        margin: '0 auto',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '16px'
      }}>
        {/* Brand */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{
            position: 'relative',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '40px',
            height: '40px',
            borderRadius: '12px',
            background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 50%, #06b6d4 100%)',
            boxShadow: '0 0 16px rgba(99, 102, 241, 0.4)'
          }}>
            <BrainCircuit size={22} color="#ffffff" />
          </div>

          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <h1 style={{
                fontSize: '20px',
                fontWeight: 800,
                letterSpacing: '-0.02em',
                background: 'linear-gradient(135deg, #ffffff 0%, #cbd5e1 50%, #818cf8 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent'
              }}>
                ResearchLens
              </h1>
              <span className="badge badge-indigo" style={{ fontSize: '10px', padding: '1px 6px' }}>
                v1.0 • RAG + LangGraph
              </span>
            </div>
            <p style={{ fontSize: '11.5px', color: '#94a3b8' }}>
              Multi-Agent AI Research Assistant & Vector Knowledge Base
            </p>
          </div>
        </div>

        {/* Tab Navigation */}
        <nav style={{
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
          background: 'rgba(15, 23, 42, 0.8)',
          padding: '4px',
          borderRadius: '12px',
          border: '1px solid rgba(255, 255, 255, 0.08)'
        }}>
          <button
            type="button"
            onClick={() => setActiveTab('upload')}
            className={`btn btn-sm ${activeTab === 'upload' ? 'btn-primary' : 'btn-ghost'}`}
            style={{ borderRadius: '8px' }}
          >
            <UploadCloud size={15} />
            <span>Documents & Knowledge</span>
            {docsCount > 0 && (
              <span style={{
                background: activeTab === 'upload' ? 'rgba(255,255,255,0.25)' : 'rgba(99, 102, 241, 0.25)',
                color: '#ffffff',
                fontSize: '11px',
                fontWeight: 700,
                padding: '0 6px',
                borderRadius: '9999px'
              }}>
                {docsCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('chat')}
            className={`btn btn-sm ${activeTab === 'chat' ? 'btn-primary' : 'btn-ghost'}`}
            style={{ borderRadius: '8px' }}
          >
            <MessageSquare size={15} />
            <span>Research Chat (RAG)</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('report')}
            className={`btn btn-sm ${activeTab === 'report' ? 'btn-primary' : 'btn-ghost'}`}
            style={{ borderRadius: '8px' }}
          >
            <FileText size={15} />
            <span>Deep Research Report</span>
            <span style={{
              fontSize: '9px',
              padding: '1px 5px',
              borderRadius: '4px',
              background: 'rgba(6, 182, 212, 0.25)',
              color: '#67e8f9',
              fontWeight: 700,
              textTransform: 'uppercase'
            }}>
              4 Agents
            </span>
          </button>
        </nav>

        {/* System Health Indicators */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          {/* Documents status */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            padding: '4px 10px',
            borderRadius: '8px',
            background: 'rgba(30, 41, 59, 0.5)',
            border: '1px solid rgba(255, 255, 255, 0.06)',
            fontSize: '12px'
          }}>
            <Database size={13} style={{ color: docsCount > 0 ? '#10b981' : '#f59e0b' }} />
            <span style={{ color: '#94a3b8' }}>FAISS Store:</span>
            <strong style={{ color: '#f8fafc' }}>
              {docsCount} {docsCount === 1 ? 'doc' : 'docs'}
            </strong>
          </div>

          {/* Backend Health */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            padding: '4px 10px',
            borderRadius: '8px',
            background: status.online ? 'rgba(16, 185, 129, 0.1)' : 'rgba(244, 63, 94, 0.1)',
            border: status.online ? '1px solid rgba(16, 185, 129, 0.3)' : '1px solid rgba(244, 63, 94, 0.3)',
            fontSize: '12px'
          }}>
            {status.online ? (
              <>
                <CheckCircle2 size={13} color="#10b981" />
                <span style={{ color: '#6ee7b7', fontWeight: 600 }}>API Ready</span>
              </>
            ) : (
              <>
                <AlertCircle size={13} color="#f43f5e" />
                <span style={{ color: '#fda4af', fontWeight: 600 }}>API Offline</span>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
