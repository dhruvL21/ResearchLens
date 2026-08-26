import React, { useState, useEffect } from 'react';
import {
  FileText,
  Sparkles,
  Download,
  Copy,
  Check,
  Search,
  Brain,
  FileEdit,
  FileCheck2,
  Clock,
  ArrowRight,
  Database,
  Layers,
  MessageSquare,
  Bookmark
} from 'lucide-react';
import { marked } from 'marked';
import { GeneratedReport, AgentStep } from '../types';
import { generateResearchReport } from '../lib/api';
import { CitationBadge } from './CitationBadge';
import { AgentStepBadge } from './AgentStepBadge';
import { LoadingSpinner } from './LoadingSpinner';

interface ReportViewProps {
  initialTopic?: string;
  hasDocuments: boolean;
  docsCount: number;
  onNavigateToUpload: () => void;
  onNavigateToChatWithQuery: (query: string) => void;
}

const SUGGESTED_REPORT_TOPICS = [
  'Principles, quantum supremacy, and applications of quantum computing',
  'Impact of Convolutional Neural Networks and NLP in healthcare and medical diagnosis',
  'Comprehensive comparison between NISQ era quantum devices and fault-tolerant quantum error correction',
  'Clinical explainability and algorithmic bias in AI-driven healthcare systems'
];

const PIPELINE_NODES = [
  {
    key: 'retrieve',
    name: '1. Document Retrieval',
    agent: 'Retriever Agent',
    desc: 'Dense FAISS vector retrieval of high-relevance evidence chunks',
    icon: Search,
    color: '#06b6d4'
  },
  {
    key: 'analyze',
    name: '2. Evidence Analysis',
    agent: 'Research Analyst Agent',
    desc: 'Extracts core themes, empirical findings, and data points',
    icon: Brain,
    color: '#a855f7'
  },
  {
    key: 'draft',
    name: '3. Report Drafting',
    agent: 'Technical Drafter Agent',
    desc: 'Structures executive summary, findings, and strategic recommendations',
    icon: FileEdit,
    color: '#3b82f6'
  },
  {
    key: 'review',
    name: '4. Quality & Fact Review',
    agent: 'Quality Reviewer Agent',
    desc: 'Verifies evidence fidelity, eliminates hallucinations, and polishes markdown',
    icon: FileCheck2,
    color: '#10b981'
  }
];

export const ReportView: React.FC<ReportViewProps> = ({
  initialTopic = '',
  hasDocuments,
  docsCount,
  onNavigateToUpload,
  onNavigateToChatWithQuery
}) => {
  const [topic, setTopic] = useState<string>(initialTopic);
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [activeStage, setActiveStage] = useState<number>(0);
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);
  const [reports, setReports] = useState<GeneratedReport[]>([]);
  const [currentReportId, setCurrentReportId] = useState<string | null>(null);
  const [copied, setCopied] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Sync initialTopic when passed
  useEffect(() => {
    if (initialTopic) {
      setTopic(initialTopic);
    }
  }, [initialTopic]);

  // Elapsed timer during generation
  useEffect(() => {
    let interval: any;
    if (isGenerating) {
      setElapsedSeconds(0);
      setActiveStage(0);
      interval = setInterval(() => {
        setElapsedSeconds(s => s + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isGenerating]);

  // Simulate progressive stages visually while waiting for the LangGraph response
  useEffect(() => {
    if (!isGenerating) return;
    const stage1Timer = setTimeout(() => setActiveStage(1), 2500);
    const stage2Timer = setTimeout(() => setActiveStage(2), 6500);
    const stage3Timer = setTimeout(() => setActiveStage(3), 11000);

    return () => {
      clearTimeout(stage1Timer);
      clearTimeout(stage2Timer);
      clearTimeout(stage3Timer);
    };
  }, [isGenerating]);

  const handleGenerate = async (topicOverride?: string) => {
    const promptText = (topicOverride || topic).trim();
    if (!promptText || isGenerating) return;

    setErrorMessage(null);
    setIsGenerating(true);

    try {
      const result = await generateResearchReport(promptText);

      const newReport: GeneratedReport = {
        id: `report-${Date.now()}`,
        topic: promptText,
        content: result.report || 'No report content generated.',
        sources: result.sources || [],
        agent: result.agent || 'Multi-Agent Research Pipeline (LangGraph)',
        steps: result.steps || [],
        createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setReports(prev => [newReport, ...prev]);
      setCurrentReportId(newReport.id);
    } catch (err: any) {
      setErrorMessage(err.message || 'Report generation failed. Please check backend logs.');
    } finally {
      setIsGenerating(false);
    }
  };

  const currentReport = reports.find(r => r.id === currentReportId) || reports[0];

  const handleCopyMarkdown = () => {
    if (!currentReport) return;
    navigator.clipboard.writeText(currentReport.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    if (!currentReport) return;
    const blob = new Blob([currentReport.content], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    const safeName = currentReport.topic.toLowerCase().replace(/[^a-z0-9]+/g, '_').slice(0, 40);
    link.download = `research_report_${safeName}.md`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div style={{ maxWidth: '1360px', margin: '0 auto', padding: '28px 20px', display: 'flex', flexDirection: 'column', gap: '24px' }}>
      
      {/* Top Banner & Control Area */}
      <div className="glass-panel" style={{ padding: '28px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px', marginBottom: '20px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '4px' }}>
              <div style={{
                width: '36px',
                height: '36px',
                borderRadius: '10px',
                background: 'linear-gradient(135deg, #06b6d4, #6366f1)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#ffffff',
                boxShadow: '0 0 16px rgba(6, 182, 212, 0.4)'
              }}>
                <FileText size={20} />
              </div>
              <h2 style={{ fontSize: '20px', fontWeight: 800, color: '#f8fafc' }}>
                Autonomous Deep Research Report Generator
              </h2>
              <span className="badge badge-cyan">
                LangGraph 4-Agent Pipeline
              </span>
            </div>
            <p style={{ color: '#94a3b8', fontSize: '13.5px' }}>
              Coordinates specialized AI agents (Retriever → Analyst → Drafter → Reviewer) to synthesize comprehensive research dossiers with executive summaries and citations.
            </p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              fontSize: '12px',
              padding: '6px 12px',
              borderRadius: '8px',
              background: hasDocuments ? 'rgba(16, 185, 129, 0.1)' : 'rgba(245, 158, 11, 0.1)',
              border: hasDocuments ? '1px solid rgba(16, 185, 129, 0.25)' : '1px solid rgba(245, 158, 11, 0.25)',
              color: hasDocuments ? '#6ee7b7' : '#fcd34d'
            }}>
              <Database size={14} />
              <span>{hasDocuments ? `${docsCount} document(s) indexed` : 'No documents indexed'}</span>
            </div>

            {!hasDocuments && (
              <button
                type="button"
                onClick={onNavigateToUpload}
                className="btn btn-primary btn-sm"
              >
                Upload Docs →
              </button>
            )}
          </div>
        </div>

        {/* Input & Launch Button */}
        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
          <div style={{ flex: 1, minWidth: '300px', position: 'relative' }}>
            <input
              type="text"
              value={topic}
              onChange={e => setTopic(e.target.value)}
              onKeyDown={e => {
                if (e.key === 'Enter' && !isGenerating) {
                  e.preventDefault();
                  handleGenerate();
                }
              }}
              placeholder="Enter a research topic, hypothesis, or synthesis question..."
              disabled={isGenerating}
              style={{
                width: '100%',
                padding: '14px 18px',
                borderRadius: '12px',
                background: 'rgba(15, 23, 42, 0.8)',
                border: '1px solid rgba(99, 102, 241, 0.35)',
                color: '#f8fafc',
                fontSize: '14.5px',
                outline: 'none',
                transition: 'border-color 0.2s ease',
                boxShadow: '0 4px 12px rgba(0, 0, 0, 0.2)'
              }}
            />
          </div>

          <button
            type="button"
            onClick={() => handleGenerate()}
            disabled={!topic.trim() || isGenerating}
            className="btn btn-primary"
            style={{
              padding: '14px 24px',
              borderRadius: '12px',
              fontSize: '15px',
              boxShadow: '0 0 20px rgba(99, 102, 241, 0.4)'
            }}
          >
            {isGenerating ? (
              <LoadingSpinner size="sm" />
            ) : (
              <>
                <Sparkles size={16} />
                <span>Run Agent Pipeline</span>
              </>
            )}
          </button>
        </div>

        {/* Suggested Queries */}
        <div style={{ marginTop: '16px' }}>
          <div style={{ fontSize: '11.5px', fontWeight: 600, color: '#64748b', textTransform: 'uppercase', marginBottom: '8px' }}>
            Suggested Research Topics:
          </div>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {SUGGESTED_REPORT_TOPICS.map((sTopic, sIdx) => (
              <button
                key={sIdx}
                type="button"
                disabled={isGenerating}
                onClick={() => {
                  setTopic(sTopic);
                  handleGenerate(sTopic);
                }}
                className="btn btn-secondary btn-sm"
                style={{
                  fontSize: '12px',
                  padding: '6px 12px',
                  borderRadius: '8px',
                  background: 'rgba(30, 41, 59, 0.6)',
                  color: '#cbd5e1',
                  textAlign: 'left'
                }}
              >
                <ArrowRight size={12} color="#818cf8" />
                <span>{sTopic}</span>
              </button>
            ))}
          </div>
        </div>

        {errorMessage && (
          <div style={{
            marginTop: '16px',
            padding: '12px 16px',
            borderRadius: '10px',
            background: 'rgba(244, 63, 94, 0.12)',
            border: '1px solid rgba(244, 63, 94, 0.3)',
            color: '#fda4af',
            fontSize: '13.5px'
          }}>
            {errorMessage}
          </div>
        )}
      </div>

      {/* Multi-Agent Live Execution Progress Indicator */}
      {isGenerating && (
        <div className="glass-panel" style={{
          padding: '24px',
          background: 'rgba(15, 23, 42, 0.9)',
          border: '1px solid rgba(99, 102, 241, 0.4)',
          boxShadow: '0 0 30px rgba(99, 102, 241, 0.2)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '18px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{
                position: 'relative',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: '32px',
                height: '32px'
              }}>
                <LoadingSpinner size="md" />
              </div>
              <div>
                <h3 style={{ fontSize: '16px', color: '#f8fafc' }}>
                  Multi-Agent LangGraph Pipeline in Progress...
                </h3>
                <p style={{ fontSize: '12px', color: '#94a3b8' }}>
                  Elapsed time: {elapsedSeconds}s • Executing stateful graph nodes
                </p>
              </div>
            </div>

            <div className="badge badge-indigo" style={{ padding: '6px 12px', fontSize: '12px' }}>
              <Clock size={13} />
              Active Node: {PIPELINE_NODES[Math.min(activeStage, 3)].agent}
            </div>
          </div>

          {/* 4 Agent Nodes Tracker */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '12px'
          }}>
            {PIPELINE_NODES.map((node, idx) => {
              const IconComp = node.icon;
              const isPast = idx < activeStage;
              const isCurrent = idx === activeStage;

              return (
                <div
                  key={node.key}
                  style={{
                    padding: '14px',
                    borderRadius: '10px',
                    background: isCurrent
                      ? 'rgba(99, 102, 241, 0.15)'
                      : isPast
                      ? 'rgba(16, 185, 129, 0.08)'
                      : 'rgba(30, 41, 59, 0.4)',
                    border: isCurrent
                      ? '1px solid rgba(99, 102, 241, 0.5)'
                      : isPast
                      ? '1px solid rgba(16, 185, 129, 0.3)'
                      : '1px solid rgba(255, 255, 255, 0.05)',
                    transition: 'all 0.3s ease'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                    <div style={{
                      width: '24px',
                      height: '24px',
                      borderRadius: '6px',
                      background: isCurrent
                        ? 'linear-gradient(135deg, #6366f1, #8b5cf6)'
                        : isPast
                        ? 'rgba(16, 185, 129, 0.2)'
                        : 'rgba(255, 255, 255, 0.05)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: isCurrent ? '#ffffff' : isPast ? '#6ee7b7' : '#94a3b8'
                    }}>
                      {isPast ? <Check size={14} /> : <IconComp size={14} />}
                    </div>
                    <span style={{ fontSize: '13px', fontWeight: 600, color: isCurrent ? '#f8fafc' : isPast ? '#6ee7b7' : '#94a3b8' }}>
                      {node.name}
                    </span>
                  </div>
                  <div style={{ fontSize: '11px', color: isCurrent ? '#c7d2fe' : '#64748b', lineHeight: 1.4 }}>
                    {node.desc}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Main Reports Area */}
      {currentReport ? (
        <div style={{ display: 'grid', gridTemplateColumns: reports.length > 1 ? '260px 1fr' : '1fr', gap: '20px', alignItems: 'start' }}>
          
          {/* Reports History Drawer if multiple */}
          {reports.length > 1 && (
            <div className="glass-panel" style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <div style={{ fontSize: '12px', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', marginBottom: '4px' }}>
                Generated Reports ({reports.length})
              </div>
              {reports.map((rep) => (
                <button
                  key={rep.id}
                  type="button"
                  onClick={() => setCurrentReportId(rep.id)}
                  style={{
                    padding: '10px 12px',
                    borderRadius: '8px',
                    background: rep.id === currentReport.id ? 'rgba(99, 102, 241, 0.25)' : 'rgba(30, 41, 59, 0.5)',
                    border: rep.id === currentReport.id ? '1px solid rgba(99, 102, 241, 0.5)' : '1px solid rgba(255, 255, 255, 0.05)',
                    color: rep.id === currentReport.id ? '#ffffff' : '#94a3b8',
                    textAlign: 'left',
                    cursor: 'pointer',
                    fontSize: '12.5px',
                    lineHeight: 1.3,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '4px',
                    transition: 'all 0.15s ease'
                  }}
                >
                  <strong style={{ color: rep.id === currentReport.id ? '#a5b4fc' : '#e2e8f0', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {rep.topic}
                  </strong>
                  <span style={{ fontSize: '10.5px', color: '#64748b' }}>
                    {rep.createdAt} • {rep.sources.length} sources
                  </span>
                </button>
              ))}
            </div>
          )}

          {/* Current Report Presentation Card */}
          <div className="glass-panel" style={{ padding: '36px', display: 'flex', flexDirection: 'column', gap: '24px' }}>
            
            {/* Header & Export Toolbar */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              paddingBottom: '20px',
              borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
              flexWrap: 'wrap',
              gap: '16px'
            }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                  <span className="badge badge-indigo">Synthesized Dossier</span>
                  <span style={{ fontSize: '12px', color: '#94a3b8' }}>Generated at {currentReport.createdAt}</span>
                </div>
                <h1 style={{ fontSize: '24px', fontWeight: 800, color: '#f8fafc' }}>
                  {currentReport.topic}
                </h1>
              </div>

              {/* Action Buttons */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <button
                  type="button"
                  onClick={handleCopyMarkdown}
                  className="btn btn-secondary btn-sm"
                  title="Copy formatted markdown"
                >
                  {copied ? <Check size={14} color="#10b981" /> : <Copy size={14} />}
                  <span>{copied ? 'Copied Markdown' : 'Copy Markdown'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleDownload}
                  className="btn btn-secondary btn-sm"
                  title="Download .md file"
                >
                  <Download size={14} />
                  <span>Download .md</span>
                </button>

                <button
                  type="button"
                  onClick={() => onNavigateToChatWithQuery(currentReport.topic)}
                  className="btn btn-primary btn-sm"
                  title="Ask follow-up questions in Chat"
                >
                  <MessageSquare size={14} />
                  <span>Ask in Chat →</span>
                </button>
              </div>
            </div>

            {/* Source Citations Pill Grid */}
            {currentReport.sources && currentReport.sources.length > 0 && (
              <div style={{
                padding: '16px 20px',
                borderRadius: '12px',
                background: 'rgba(30, 41, 59, 0.45)',
                border: '1px solid rgba(255, 255, 255, 0.06)'
              }}>
                <div style={{
                  fontSize: '11px',
                  fontWeight: 700,
                  color: '#94a3b8',
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                  marginBottom: '10px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px'
                }}>
                  <Bookmark size={13} color="#818cf8" />
                  <span>Retrieved Knowledge Sources ({currentReport.sources.length}):</span>
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                  {currentReport.sources.map((src, idx) => (
                    <CitationBadge
                      key={idx}
                      source={src}
                      index={idx}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Rendered Markdown Body */}
            <div
              className="markdown-content"
              style={{
                fontSize: '15px',
                lineHeight: 1.8,
                background: 'rgba(15, 23, 42, 0.4)',
                padding: '24px',
                borderRadius: '12px',
                border: '1px solid rgba(255, 255, 255, 0.04)'
              }}
              dangerouslySetInnerHTML={{ __html: marked.parse(currentReport.content) as string }}
            />

            {/* Agent Pipeline Step Trace */}
            <div style={{ marginTop: '8px' }}>
              <div style={{ fontSize: '12px', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', marginBottom: '8px' }}>
                Multi-Agent Workflow Execution Log:
              </div>
              <AgentStepBadge
                agent={currentReport.agent || 'Multi-Agent Research Pipeline (LangGraph)'}
                steps={currentReport.steps || []}
                isExpandedDefault={true}
              />
            </div>

          </div>

        </div>
      ) : (
        /* Empty State */
        !isGenerating && (
          <div className="glass-panel" style={{
            padding: '48px 24px',
            textAlign: 'center',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '16px'
          }}>
            <div style={{
              width: '64px',
              height: '64px',
              borderRadius: '20px',
              background: 'rgba(6, 182, 212, 0.15)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#06b6d4'
            }}>
              <FileText size={32} />
            </div>
            <div>
              <h3 style={{ fontSize: '18px', fontWeight: 700, color: '#f8fafc', marginBottom: '4px' }}>
                No Research Report Generated Yet
              </h3>
              <p style={{ color: '#94a3b8', fontSize: '13.5px', maxWidth: '520px', margin: '0 auto' }}>
                Enter a research topic above or click one of the suggested topics to trigger the autonomous 4-agent LangGraph workflow.
              </p>
            </div>
          </div>
        )
      )}

    </div>
  );
};
