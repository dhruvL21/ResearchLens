import React, { useState } from 'react';
import { AgentStep } from '../types';
import {
  ChevronDown,
  ChevronUp,
  Cpu,
  Search,
  Brain,
  FileCheck2,
  FileEdit,
  CheckCircle2,
  Sparkles
} from 'lucide-react';

interface AgentStepBadgeProps {
  agent?: string;
  steps?: AgentStep[];
  isExpandedDefault?: boolean;
}

export const AgentStepBadge: React.FC<AgentStepBadgeProps> = ({
  agent = 'Research Assistant',
  steps = [],
  isExpandedDefault = false
}) => {
  const [isExpanded, setIsExpanded] = useState(isExpandedDefault);

  const getStepIcon = (nodeName?: string, stepIdx: number = 0) => {
    const key = (nodeName || '').toLowerCase();
    if (key.includes('retriev') || stepIdx === 0) {
      return <Search size={14} style={{ color: '#06b6d4' }} />;
    }
    if (key.includes('analy') || stepIdx === 1) {
      return <Brain size={14} style={{ color: '#a855f7' }} />;
    }
    if (key.includes('draft') || stepIdx === 2) {
      return <FileEdit size={14} style={{ color: '#3b82f6' }} />;
    }
    if (key.includes('review') || stepIdx === 3) {
      return <FileCheck2 size={14} style={{ color: '#10b981' }} />;
    }
    return <Sparkles size={14} style={{ color: '#6366f1' }} />;
  };

  return (
    <div style={{
      marginTop: '10px',
      borderRadius: '10px',
      background: 'rgba(15, 23, 42, 0.65)',
      border: '1px solid rgba(255, 255, 255, 0.08)',
      overflow: 'hidden',
      transition: 'all 0.2s ease'
    }}>
      {/* Header bar / Toggle */}
      <button
        type="button"
        onClick={() => setIsExpanded(!isExpanded)}
        style={{
          width: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '8px 12px',
          background: 'transparent',
          border: 'none',
          cursor: 'pointer',
          color: '#cbd5e1',
          fontSize: '12px',
          fontFamily: 'inherit',
          outline: 'none',
          transition: 'background 0.15s ease'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '20px',
            height: '20px',
            borderRadius: '50%',
            background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.3), rgba(139, 92, 246, 0.3))',
            color: '#a5b4fc'
          }}>
            <Cpu size={12} />
          </div>

          <span style={{ fontWeight: 600, color: '#f1f5f9' }}>
            {agent}
          </span>

          {steps.length > 0 && (
            <span style={{
              fontSize: '11px',
              padding: '1px 6px',
              borderRadius: '9999px',
              background: 'rgba(99, 102, 241, 0.2)',
              color: '#a5b4fc',
              fontWeight: 600
            }}>
              {steps.length} {steps.length === 1 ? 'step' : 'agent stages'}
            </span>
          )}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#94a3b8' }}>
          <span style={{ fontSize: '11px' }}>
            {isExpanded ? 'Hide pipeline trace' : 'View agent execution'}
          </span>
          {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
        </div>
      </button>

      {/* Expanded Pipeline Stages */}
      {isExpanded && steps.length > 0 && (
        <div style={{
          padding: '8px 12px 12px 12px',
          borderTop: '1px solid rgba(255, 255, 255, 0.05)',
          background: 'rgba(0, 0, 0, 0.2)',
          display: 'flex',
          flexDirection: 'column',
          gap: '8px'
        }}>
          {steps.map((step, idx) => (
            <div
              key={idx}
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: '10px',
                padding: '8px 10px',
                borderRadius: '8px',
                background: 'rgba(30, 41, 59, 0.5)',
                border: '1px solid rgba(255, 255, 255, 0.04)',
                fontSize: '12px'
              }}
            >
              {/* Step indicator */}
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: '24px',
                height: '24px',
                borderRadius: '6px',
                background: 'rgba(15, 23, 42, 0.8)',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                flexShrink: 0,
                marginTop: '1px'
              }}>
                {getStepIcon(step.node || step.name, idx)}
              </div>

              {/* Step Details */}
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: '2px'
                }}>
                  <span style={{ fontWeight: 600, color: '#f8fafc' }}>
                    {step.step ? `Step ${step.step}: ` : ''}{step.name}
                  </span>
                  <span style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px',
                    fontSize: '10px',
                    color: '#6ee7b7',
                    fontWeight: 600,
                    textTransform: 'uppercase'
                  }}>
                    <CheckCircle2 size={11} color="#10b981" />
                    {step.agent || 'Completed'}
                  </span>
                </div>
                <p style={{ color: '#94a3b8', fontSize: '11.5px', lineHeight: 1.4 }}>
                  {step.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
