import React, { useState, useRef } from 'react';
import {
  UploadCloud,
  FileText,
  FileCode,
  CheckCircle2,
  Trash2,
  Sparkles,
  BookOpen,
  Layers,
  Cpu,
  RefreshCw,
  AlertCircle
} from 'lucide-react';
import { DocumentItem } from '../types';
import { uploadDocument, loadSampleDocument, clearDocuments } from '../lib/api';
import { LoadingSpinner } from './LoadingSpinner';

interface UploadViewProps {
  documents: DocumentItem[];
  refreshDocuments: () => Promise<void>;
  onNavigateToChat: () => void;
  onNavigateToReport: () => void;
}

export const UploadView: React.FC<UploadViewProps> = ({
  documents,
  refreshDocuments,
  onNavigateToChat,
  onNavigateToReport
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      await processFileUpload(files[0]);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      await processFileUpload(files[0]);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const processFileUpload = async (file: File) => {
    setErrorMessage(null);
    setSuccessMessage(null);
    setIsUploading(true);
    setUploadProgress(`Reading "${file.name}" & extracting text...`);

    const ext = file.name.substring(file.name.lastIndexOf('.')).toLowerCase();
    if (!['.pdf', '.txt'].includes(ext)) {
      setErrorMessage('Invalid file format. Please upload a PDF or TXT document.');
      setIsUploading(false);
      return;
    }

    try {
      setUploadProgress('Generating OpenAI vector embeddings & chunking...');
      const res = await uploadDocument(file);
      setSuccessMessage(`Document "${res.filename}" indexed into ${res.chunks} vector chunks.`);
      await refreshDocuments();
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to upload and index document.');
    } finally {
      setIsUploading(false);
      setUploadProgress('');
    }
  };

  const handleLoadSample = async (topic: 'quantum' | 'healthcare') => {
    setErrorMessage(null);
    setSuccessMessage(null);
    setIsUploading(true);
    const topicName = topic === 'quantum' ? 'Quantum Computing Fundamentals' : 'AI Healthcare & Clinical Diagnostics';
    setUploadProgress(`Loading and indexing sample: "${topicName}"...`);

    try {
      const res = await loadSampleDocument(topic);
      setSuccessMessage(`Sample research paper "${res.filename}" indexed successfully (${res.chunks} chunks).`);
      await refreshDocuments();
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to load sample document.');
    } finally {
      setIsUploading(false);
      setUploadProgress('');
    }
  };

  const handleClear = async () => {
    if (!window.confirm('Are you sure you want to clear all indexed documents from the vector store?')) return;
    try {
      setIsUploading(true);
      setUploadProgress('Resetting FAISS index and clearing documents...');
      await clearDocuments();
      setSuccessMessage('Vector store reset and documents cleared.');
      await refreshDocuments();
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to clear documents.');
    } finally {
      setIsUploading(false);
      setUploadProgress('');
    }
  };

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  return (
    <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '32px 20px', display: 'flex', flexDirection: 'column', gap: '28px' }}>
      
      {/* Top Banner & Quick Stats */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
        gap: '16px'
      }}>
        {/* Stat 1 */}
        <div className="glass-panel" style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{
            width: '48px',
            height: '48px',
            borderRadius: '12px',
            background: 'rgba(99, 102, 241, 0.15)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#818cf8'
          }}>
            <BookOpen size={24} />
          </div>
          <div>
            <div style={{ fontSize: '12px', color: '#94a3b8', textTransform: 'uppercase', fontWeight: 600 }}>
              Knowledge Base
            </div>
            <div style={{ fontSize: '24px', fontWeight: 700, color: '#f8fafc' }}>
              {documents.length} {documents.length === 1 ? 'Document' : 'Documents'}
            </div>
          </div>
        </div>

        {/* Stat 2 */}
        <div className="glass-panel" style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{
            width: '48px',
            height: '48px',
            borderRadius: '12px',
            background: 'rgba(6, 182, 212, 0.15)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#06b6d4'
          }}>
            <Layers size={24} />
          </div>
          <div>
            <div style={{ fontSize: '12px', color: '#94a3b8', textTransform: 'uppercase', fontWeight: 600 }}>
              Vector Store
            </div>
            <div style={{ fontSize: '24px', fontWeight: 700, color: '#f8fafc' }}>
              FAISS Index
            </div>
          </div>
        </div>

        {/* Stat 3 */}
        <div className="glass-panel" style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{
            width: '48px',
            height: '48px',
            borderRadius: '12px',
            background: 'rgba(139, 92, 246, 0.15)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#a855f7'
          }}>
            <Cpu size={24} />
          </div>
          <div>
            <div style={{ fontSize: '12px', color: '#94a3b8', textTransform: 'uppercase', fontWeight: 600 }}>
              Embeddings & LLM
            </div>
            <div style={{ fontSize: '14px', fontWeight: 600, color: '#f8fafc', marginTop: '2px' }}>
              text-embedding-3-small
            </div>
            <div style={{ fontSize: '11px', color: '#818cf8' }}>
              gpt-4o-mini
            </div>
          </div>
        </div>
      </div>

      {/* Main Drag-and-Drop Area & Actions */}
      <div className="glass-panel" style={{ padding: '32px' }}>
        <div style={{ marginBottom: '24px' }}>
          <h2 style={{ fontSize: '20px', marginBottom: '6px' }}>
            Upload Research Papers & Documents
          </h2>
          <p style={{ color: '#94a3b8', fontSize: '14px' }}>
            Upload scientific papers, PDFs, or research notes to automatically chunk and embed them for multi-agent synthesis and retrieval.
          </p>
        </div>

        {/* Dropzone */}
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          style={{
            border: `2px dashed ${isDragging ? '#6366f1' : 'rgba(255, 255, 255, 0.15)'}`,
            borderRadius: '16px',
            padding: '48px 24px',
            textAlign: 'center',
            background: isDragging ? 'rgba(99, 102, 241, 0.08)' : 'rgba(15, 23, 42, 0.5)',
            cursor: 'pointer',
            transition: 'all 0.25s ease',
            position: 'relative'
          }}
        >
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept=".pdf,.txt"
            style={{ display: 'none' }}
          />

          {isUploading ? (
            <LoadingSpinner
              variant="agent"
              message={uploadProgress || 'Indexing Document...'}
              subMessage="Chunking text into 800-char segments and creating vector representations"
            />
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '14px' }}>
              <div style={{
                width: '64px',
                height: '64px',
                borderRadius: '50%',
                background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.2), rgba(6, 182, 212, 0.2))',
                border: '1px solid rgba(99, 102, 241, 0.3)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#818cf8',
                boxShadow: '0 0 20px rgba(99, 102, 241, 0.2)'
              }}>
                <UploadCloud size={32} />
              </div>

              <div>
                <p style={{ fontSize: '16px', fontWeight: 600, color: '#f8fafc', marginBottom: '4px' }}>
                  Click to browse or drag and drop your research document
                </p>
                <p style={{ fontSize: '13px', color: '#94a3b8' }}>
                  Supported formats: <strong style={{ color: '#cbd5e1' }}>PDF, TXT</strong> (Up to 50MB)
                </p>
              </div>

              <button
                type="button"
                className="btn btn-primary btn-sm"
                style={{ marginTop: '8px' }}
                onClick={(e) => {
                  e.stopPropagation();
                  fileInputRef.current?.click();
                }}
              >
                Browse Files
              </button>
            </div>
          )}
        </div>

        {/* Feedback Alerts */}
        {errorMessage && (
          <div style={{
            marginTop: '16px',
            padding: '12px 16px',
            borderRadius: '10px',
            background: 'rgba(244, 63, 94, 0.12)',
            border: '1px solid rgba(244, 63, 94, 0.3)',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            color: '#fda4af',
            fontSize: '13.5px'
          }}>
            <AlertCircle size={18} style={{ flexShrink: 0 }} />
            <span>{errorMessage}</span>
          </div>
        )}

        {successMessage && (
          <div style={{
            marginTop: '16px',
            padding: '12px 16px',
            borderRadius: '10px',
            background: 'rgba(16, 185, 129, 0.12)',
            border: '1px solid rgba(16, 185, 129, 0.3)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            color: '#6ee7b7',
            fontSize: '13.5px',
            flexWrap: 'wrap',
            gap: '12px'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <CheckCircle2 size={18} style={{ flexShrink: 0 }} />
              <span>{successMessage}</span>
            </div>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                type="button"
                onClick={onNavigateToChat}
                className="btn btn-secondary btn-sm"
              >
                Ask Questions →
              </button>
              <button
                type="button"
                onClick={onNavigateToReport}
                className="btn btn-primary btn-sm"
              >
                Generate Report →
              </button>
            </div>
          </div>
        )}

        {/* 1-Click Sample Loaders */}
        <div style={{
          marginTop: '28px',
          padding: '18px',
          borderRadius: '12px',
          background: 'rgba(30, 41, 59, 0.4)',
          border: '1px solid rgba(255, 255, 255, 0.05)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
            <Sparkles size={16} color="#818cf8" />
            <span style={{ fontSize: '13.5px', fontWeight: 600, color: '#f1f5f9' }}>
              Don't have a paper on hand? Load instant pre-formatted research samples:
            </span>
          </div>

          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
            <button
              type="button"
              disabled={isUploading}
              onClick={() => handleLoadSample('quantum')}
              className="btn btn-secondary btn-sm"
              style={{ flex: 1, minWidth: '220px', justifyContent: 'flex-start' }}
            >
              <FileText size={15} color="#06b6d4" />
              <span>🔬 Quantum Computing & Qubits</span>
            </button>

            <button
              type="button"
              disabled={isUploading}
              onClick={() => handleLoadSample('healthcare')}
              className="btn btn-secondary btn-sm"
              style={{ flex: 1, minWidth: '220px', justifyContent: 'flex-start' }}
            >
              <FileText size={15} color="#10b981" />
              <span>🏥 AI & NLP in Healthcare Diagnostics</span>
            </button>
          </div>
        </div>
      </div>

      {/* Active Knowledge Base Repository List */}
      <div className="glass-panel" style={{ padding: '28px' }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: '18px',
          flexWrap: 'wrap',
          gap: '12px'
        }}>
          <div>
            <h3 style={{ fontSize: '18px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <BookOpen size={18} color="#818cf8" />
              Indexed Documents in Knowledge Base
            </h3>
            <p style={{ color: '#94a3b8', fontSize: '13px' }}>
              Documents currently queried by RAG and the Multi-Agent Research graph.
            </p>
          </div>

          <div style={{ display: 'flex', gap: '8px' }}>
            <button
              type="button"
              onClick={refreshDocuments}
              className="btn btn-secondary btn-sm"
              title="Refresh list"
            >
              <RefreshCw size={14} />
              <span>Refresh</span>
            </button>

            {documents.length > 0 && (
              <button
                type="button"
                onClick={handleClear}
                disabled={isUploading}
                className="btn btn-danger btn-sm"
              >
                <Trash2 size={14} />
                <span>Reset Store</span>
              </button>
            )}
          </div>
        </div>

        {documents.length === 0 ? (
          <div style={{
            padding: '36px',
            textAlign: 'center',
            background: 'rgba(15, 23, 42, 0.4)',
            borderRadius: '12px',
            border: '1px dashed rgba(255, 255, 255, 0.08)'
          }}>
            <p style={{ color: '#94a3b8', fontSize: '14px' }}>
              No documents currently indexed. Upload a file above or click a sample to start!
            </p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {documents.map((doc, idx) => (
              <div
                key={idx}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '14px 18px',
                  borderRadius: '10px',
                  background: 'rgba(30, 41, 59, 0.5)',
                  border: '1px solid rgba(255, 255, 255, 0.05)',
                  flexWrap: 'wrap',
                  gap: '12px',
                  transition: 'background 0.2s ease'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div style={{
                    width: '36px',
                    height: '36px',
                    borderRadius: '8px',
                    background: doc.extension === '.pdf' ? 'rgba(244, 63, 94, 0.15)' : 'rgba(6, 182, 212, 0.15)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}>
                    {doc.extension === '.pdf' ? (
                      <FileCode size={20} color="#f43f5e" />
                    ) : (
                      <FileText size={20} color="#06b6d4" />
                    )}
                  </div>

                  <div>
                    <div style={{ fontWeight: 600, color: '#f8fafc', fontSize: '14px' }}>
                      {doc.filename}
                    </div>
                    <div style={{ fontSize: '12px', color: '#94a3b8', display: 'flex', gap: '12px', marginTop: '2px' }}>
                      <span>Size: {formatBytes(doc.size_bytes)}</span>
                      <span>•</span>
                      <span>Format: {doc.extension.toUpperCase().replace('.', '')}</span>
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <span className="badge badge-emerald">
                    <CheckCircle2 size={12} />
                    FAISS Indexed
                  </span>

                  <button
                    type="button"
                    onClick={onNavigateToChat}
                    className="btn btn-secondary btn-sm"
                  >
                    Query Doc
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
};
