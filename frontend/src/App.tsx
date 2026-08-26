import React, { useState, useEffect, useCallback } from 'react';
import { Header } from './components/Header';
import { UploadView } from './components/UploadView';
import { ChatView } from './components/ChatView';
import { ReportView } from './components/ReportView';
import { fetchHealth, fetchDocuments } from './lib/api';
import { DocumentItem, SystemStatus } from './types';
import { Sparkles, Layers, Cpu, Code2 } from 'lucide-react';

export const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'upload' | 'chat' | 'report'>('upload');
  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [status, setStatus] = useState<SystemStatus>({
    online: false,
    name: 'ResearchLens',
    description: 'AI Research Assistant',
    status: 'checking...',
    indexedDocsCount: 0
  });

  // Cross-tab query / topic passing
  const [chatQuery, setChatQuery] = useState<string>('');
  const [reportTopic, setReportTopic] = useState<string>('');

  const loadHealthAndDocs = useCallback(async () => {
    try {
      const [healthData, docsData] = await Promise.allSettled([
        fetchHealth(),
        fetchDocuments()
      ]);

      if (healthData.status === 'fulfilled') {
        setStatus(healthData.value);
      }

      if (docsData.status === 'fulfilled') {
        setDocuments(docsData.value.documents || []);
      }
    } catch (e) {
      console.error('Failed to sync system status:', e);
    }
  }, []);

  // Poll status on mount and periodically
  useEffect(() => {
    loadHealthAndDocs();
    const interval = setInterval(loadHealthAndDocs, 8000);
    return () => clearInterval(interval);
  }, [loadHealthAndDocs]);

  // Handlers for seamless cross-tab navigation
  const handleNavigateToChatWithQuery = (query: string) => {
    setChatQuery(query);
    setActiveTab('chat');
  };

  const handleNavigateToReportWithQuery = (query: string) => {
    setReportTopic(query);
    setActiveTab('report');
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Top Fixed Header */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        status={status}
        docsCount={documents.length}
      />

      {/* Main Content Area */}
      <main style={{ flex: 1, position: 'relative', zIndex: 1 }}>
        {activeTab === 'upload' && (
          <UploadView
            documents={documents}
            refreshDocuments={loadHealthAndDocs}
            onNavigateToChat={() => setActiveTab('chat')}
            onNavigateToReport={() => setActiveTab('report')}
          />
        )}

        {activeTab === 'chat' && (
          <ChatView
            initialQuestion={chatQuery}
            hasDocuments={documents.length > 0}
            docsCount={documents.length}
            onNavigateToUpload={() => setActiveTab('upload')}
            onNavigateToReportWithQuery={handleNavigateToReportWithQuery}
          />
        )}

        {activeTab === 'report' && (
          <ReportView
            initialTopic={reportTopic}
            hasDocuments={documents.length > 0}
            docsCount={documents.length}
            onNavigateToUpload={() => setActiveTab('upload')}
            onNavigateToChatWithQuery={handleNavigateToChatWithQuery}
          />
        )}
      </main>

      {/* Footer */}
      <footer style={{
        marginTop: 'auto',
        borderTop: '1px solid rgba(255, 255, 255, 0.06)',
        background: 'rgba(9, 13, 22, 0.95)',
        padding: '16px 24px',
        fontSize: '12px',
        color: '#64748b'
      }}>
        <div style={{
          maxWidth: '1440px',
          margin: '0 auto',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '12px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ color: '#94a3b8', fontWeight: 600 }}>ResearchLens</span>
            <span>—</span>
            <span>Autonomous Multi-Agent AI Research Assistant & RAG Engine</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
              <Layers size={13} color="#818cf8" />
              <span>FAISS Vector Database</span>
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
              <Cpu size={13} color="#06b6d4" />
              <span>LangGraph Multi-Agent Architecture</span>
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
              <Sparkles size={13} color="#a855f7" />
              <span>OpenAI gpt-4o-mini</span>
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
};
