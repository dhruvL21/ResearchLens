import React, { useState, useRef, useEffect } from 'react';
import {
  Send,
  Bot,
  User,
  Trash2,
  Copy,
  Check,
  Sparkles,
  FileText,
  HelpCircle,
  ArrowRight,
  Database
} from 'lucide-react';
import { marked } from 'marked';
import { ChatMessage } from '../types';
import { askQuestion } from '../lib/api';
import { CitationBadge } from './CitationBadge';
import { AgentStepBadge } from './AgentStepBadge';
import { LoadingSpinner } from './LoadingSpinner';

interface ChatViewProps {
  initialQuestion?: string;
  hasDocuments: boolean;
  docsCount: number;
  onNavigateToUpload: () => void;
  onNavigateToReportWithQuery: (query: string) => void;
}

const SAMPLE_QUESTIONS = [
  'What are the core fundamentals and principles described?',
  'What are the key breakthroughs and real-world applications?',
  'What are the primary challenges, risks, and limitations?',
  'How does quantum superposition differ from classical bits?'
];

export const ChatView: React.FC<ChatViewProps> = ({
  initialQuestion = '',
  hasDocuments,
  docsCount,
  onNavigateToUpload,
  onNavigateToReportWithQuery
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState<string>(initialQuestion);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Auto-scroll on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  // Adjust textarea height dynamically
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 160)}px`;
    }
  }, [input]);

  const handleSend = async (questionText?: string) => {
    const textToSend = (questionText || input).trim();
    if (!textToSend || isLoading) return;

    const userMessageId = `user-${Date.now()}`;
    const userMsg: ChatMessage = {
      id: userMessageId,
      role: 'user',
      content: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      const response = await askQuestion(textToSend);
      const assistantMsg: ChatMessage = {
        id: `assistant-${Date.now()}`,
        role: 'assistant',
        content: response.answer || 'No answer generated.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        sources: response.sources || [],
        agent: response.agent || 'RAG Q&A Engine (gpt-4o-mini + FAISS)',
        steps: response.steps || []
      };
      setMessages(prev => [...prev, assistantMsg]);
    } catch (err: any) {
      const errorMsg: ChatMessage = {
        id: `error-${Date.now()}`,
        role: 'assistant',
        content: `**Error answering question**: ${err.message || 'Unknown network error. Is the backend running?'}`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        agent: 'System Error Handler'
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleClearHistory = () => {
    if (window.confirm('Clear conversation history?')) {
      setMessages([]);
    }
  };

  return (
    <div style={{
      maxWidth: '1200px',
      margin: '0 auto',
      padding: '24px 20px',
      display: 'flex',
      flexDirection: 'column',
      height: 'calc(100vh - 100px)',
      gap: '16px'
    }}>
      {/* Top Banner / Knowledge Bar */}
      <div className="glass-panel" style={{
        padding: '12px 20px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '12px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{
            width: '32px',
            height: '32px',
            borderRadius: '8px',
            background: 'rgba(99, 102, 241, 0.15)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#818cf8'
          }}>
            <Bot size={18} />
          </div>
          <div>
            <h2 style={{ fontSize: '15px', fontWeight: 700, color: '#f8fafc' }}>
              RAG Research Q&A Interface
            </h2>
            <p style={{ fontSize: '12px', color: '#94a3b8' }}>
              Grounded Question-Answering powered by FAISS Vector Retrieval & GPT-4o-mini
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            fontSize: '12px',
            padding: '4px 10px',
            borderRadius: '6px',
            background: hasDocuments ? 'rgba(16, 185, 129, 0.1)' : 'rgba(245, 158, 11, 0.1)',
            border: hasDocuments ? '1px solid rgba(16, 185, 129, 0.25)' : '1px solid rgba(245, 158, 11, 0.25)',
            color: hasDocuments ? '#6ee7b7' : '#fcd34d'
          }}>
            <Database size={13} />
            <span>{hasDocuments ? `${docsCount} document(s) in active index` : 'No documents indexed'}</span>
          </div>

          {messages.length > 0 && (
            <button
              type="button"
              onClick={handleClearHistory}
              className="btn btn-ghost btn-sm"
              title="Clear chat history"
              style={{ padding: '4px 8px' }}
            >
              <Trash2 size={14} color="#94a3b8" />
              <span style={{ fontSize: '12px' }}>Clear</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Chat Scroll Container */}
      <div className="glass-panel" style={{
        flex: 1,
        overflowY: 'auto',
        padding: '24px',
        display: 'flex',
        flexDirection: 'column',
        gap: '20px',
        background: 'rgba(15, 23, 42, 0.55)'
      }}>
        {/* Welcome Empty State */}
        {messages.length === 0 && (
          <div style={{
            margin: 'auto',
            maxWidth: '680px',
            textAlign: 'center',
            padding: '32px 16px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '16px'
          }}>
            <div style={{
              width: '64px',
              height: '64px',
              borderRadius: '20px',
              background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.25), rgba(6, 182, 212, 0.25))',
              border: '1px solid rgba(99, 102, 241, 0.4)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#818cf8',
              boxShadow: '0 0 25px rgba(99, 102, 241, 0.25)'
            }}>
              <Sparkles size={32} />
            </div>

            <div>
              <h3 style={{ fontSize: '20px', fontWeight: 700, color: '#f8fafc', marginBottom: '6px' }}>
                Ask Questions Grounded in Your Research Documents
              </h3>
              <p style={{ fontSize: '14px', color: '#94a3b8', lineHeight: 1.6 }}>
                Every answer is synthesized strictly from your uploaded knowledge base.
                Examine source citations and the multi-step retrieval pipeline for full explainability.
              </p>
            </div>

            {!hasDocuments && (
              <div style={{
                padding: '12px 18px',
                borderRadius: '10px',
                background: 'rgba(245, 158, 11, 0.1)',
                border: '1px solid rgba(245, 158, 11, 0.25)',
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                color: '#fcd34d',
                fontSize: '13px'
              }}>
                <HelpCircle size={18} />
                <span>No documents loaded yet. Upload a PDF/TXT file or load a sample document to begin asking questions!</span>
                <button
                  type="button"
                  onClick={onNavigateToUpload}
                  className="btn btn-primary btn-sm"
                  style={{ marginLeft: 'auto', whiteSpace: 'nowrap' }}
                >
                  Upload Docs →
                </button>
              </div>
            )}

            {/* Quick Prompt Suggestions */}
            <div style={{ width: '100%', marginTop: '12px' }}>
              <p style={{ fontSize: '12px', fontWeight: 600, color: '#64748b', textTransform: 'uppercase', marginBottom: '10px' }}>
                Try asking a research query:
              </p>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '10px' }}>
                {SAMPLE_QUESTIONS.map((q, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleSend(q)}
                    disabled={isLoading}
                    style={{
                      padding: '12px 14px',
                      borderRadius: '10px',
                      background: 'rgba(30, 41, 59, 0.6)',
                      border: '1px solid rgba(255, 255, 255, 0.08)',
                      color: '#cbd5e1',
                      fontSize: '13px',
                      textAlign: 'left',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '8px',
                      transition: 'all 0.2s ease'
                    }}
                    onMouseEnter={e => {
                      e.currentTarget.style.background = 'rgba(99, 102, 241, 0.18)';
                      e.currentTarget.style.borderColor = 'rgba(99, 102, 241, 0.4)';
                      e.currentTarget.style.color = '#f8fafc';
                    }}
                    onMouseLeave={e => {
                      e.currentTarget.style.background = 'rgba(30, 41, 59, 0.6)';
                      e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.08)';
                      e.currentTarget.style.color = '#cbd5e1';
                    }}
                  >
                    <span>{q}</span>
                    <ArrowRight size={14} color="#818cf8" style={{ flexShrink: 0 }} />
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Message Thread */}
        {messages.map(msg => (
          <div
            key={msg.id}
            style={{
              display: 'flex',
              gap: '14px',
              alignItems: 'flex-start',
              alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start',
              maxWidth: msg.role === 'user' ? '80%' : '90%'
            }}
          >
            {/* AI Avatar */}
            {msg.role === 'assistant' && (
              <div style={{
                width: '36px',
                height: '36px',
                borderRadius: '10px',
                background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#ffffff',
                flexShrink: 0,
                boxShadow: '0 0 12px rgba(99, 102, 241, 0.4)'
              }}>
                <Bot size={20} />
              </div>
            )}

            {/* Bubble Content */}
            <div style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '6px',
              flex: 1
            }}>
              <div style={{
                padding: '16px 18px',
                borderRadius: msg.role === 'user' ? '16px 16px 4px 16px' : '16px 16px 16px 4px',
                background: msg.role === 'user'
                  ? 'linear-gradient(135deg, #4f46e5 0%, #4338ca 100%)'
                  : 'rgba(30, 41, 59, 0.75)',
                border: msg.role === 'user'
                  ? '1px solid rgba(129, 140, 248, 0.3)'
                  : '1px solid rgba(255, 255, 255, 0.08)',
                boxShadow: '0 4px 12px rgba(0, 0, 0, 0.2)',
                color: '#f8fafc',
                fontSize: '14.5px',
                lineHeight: 1.6
              }}>
                {msg.role === 'user' ? (
                  <p style={{ whiteSpace: 'pre-wrap', margin: 0 }}>{msg.content}</p>
                ) : (
                  <div
                    className="markdown-content"
                    dangerouslySetInnerHTML={{ __html: marked.parse(msg.content) as string }}
                  />
                )}

                {/* Source Citations for Assistant */}
                {msg.role === 'assistant' && msg.sources && msg.sources.length > 0 && (
                  <div style={{
                    marginTop: '14px',
                    paddingTop: '12px',
                    borderTop: '1px solid rgba(255, 255, 255, 0.08)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '8px'
                  }}>
                    <div style={{
                      fontSize: '11px',
                      fontWeight: 700,
                      color: '#94a3b8',
                      textTransform: 'uppercase',
                      letterSpacing: '0.05em'
                    }}>
                      Source Citations ({msg.sources.length}):
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                      {msg.sources.map((src, sIdx) => (
                        <CitationBadge
                          key={sIdx}
                          source={src}
                          index={sIdx}
                        />
                      ))}
                    </div>
                  </div>
                )}

                {/* Agent Execution Trace Badge */}
                {msg.role === 'assistant' && (
                  <AgentStepBadge
                    agent={msg.agent || 'RAG Q&A Engine (gpt-4o-mini + FAISS)'}
                    steps={msg.steps || []}
                  />
                )}
              </div>

              {/* Action Bar beneath Bubble */}
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                fontSize: '11px',
                color: '#64748b',
                paddingLeft: msg.role === 'assistant' ? '4px' : '0',
                justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start'
              }}>
                <span>{msg.timestamp}</span>

                {msg.role === 'assistant' && (
                  <>
                    <span>•</span>
                    <button
                      type="button"
                      onClick={() => handleCopy(msg.id, msg.content)}
                      style={{
                        background: 'none',
                        border: 'none',
                        color: copiedId === msg.id ? '#6ee7b7' : '#94a3b8',
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px',
                        fontSize: '11px',
                        padding: 0
                      }}
                    >
                      {copiedId === msg.id ? <Check size={12} color="#10b981" /> : <Copy size={12} />}
                      <span>{copiedId === msg.id ? 'Copied' : 'Copy Answer'}</span>
                    </button>

                    <span>•</span>
                    <button
                      type="button"
                      onClick={() => {
                        // Find preceding user question
                        const prevUserMsg = [...messages].reverse().find(m => m.role === 'user');
                        onNavigateToReportWithQuery(prevUserMsg ? prevUserMsg.content : msg.content.substring(0, 80));
                      }}
                      style={{
                        background: 'none',
                        border: 'none',
                        color: '#a5b4fc',
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px',
                        fontSize: '11px',
                        padding: 0
                      }}
                    >
                      <FileText size={12} />
                      <span>Deep Report on this →</span>
                    </button>
                  </>
                )}
              </div>
            </div>

            {/* User Avatar */}
            {msg.role === 'user' && (
              <div style={{
                width: '36px',
                height: '36px',
                borderRadius: '10px',
                background: 'rgba(99, 102, 241, 0.2)',
                border: '1px solid rgba(99, 102, 241, 0.4)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#a5b4fc',
                flexShrink: 0
              }}>
                <User size={18} />
              </div>
            )}
          </div>
        ))}

        {/* Loading Spinner Bubble during AI Inference */}
        {isLoading && (
          <div style={{
            display: 'flex',
            gap: '14px',
            alignItems: 'flex-start',
            maxWidth: '85%'
          }}>
            <div style={{
              width: '36px',
              height: '36px',
              borderRadius: '10px',
              background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#ffffff',
              flexShrink: 0,
              boxShadow: '0 0 12px rgba(99, 102, 241, 0.4)'
            }}>
              <Bot size={20} />
            </div>

            <div style={{
              padding: '16px 20px',
              borderRadius: '16px 16px 16px 4px',
              background: 'rgba(30, 41, 59, 0.75)',
              border: '1px solid rgba(99, 102, 241, 0.3)',
              boxShadow: '0 0 20px rgba(99, 102, 241, 0.15)'
            }}>
              <LoadingSpinner
                variant="agent"
                message="Retrieving from FAISS & Synthesizing Answer..."
                subMessage="Executing dense vector similarity search & grounding gpt-4o-mini"
                size="sm"
              />
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Textarea & Action Bar */}
      <div className="glass-panel" style={{
        padding: '12px 16px',
        display: 'flex',
        alignItems: 'flex-end',
        gap: '12px',
        border: '1px solid rgba(99, 102, 241, 0.3)',
        background: 'rgba(15, 23, 42, 0.85)'
      }}>
        <textarea
          ref={textareaRef}
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={hasDocuments ? 'Ask any research question about your indexed documents... (Enter to send, Shift+Enter for new line)' : 'Upload documents first or ask a general query...'}
          rows={1}
          style={{
            flex: 1,
            background: 'transparent',
            border: 'none',
            outline: 'none',
            color: '#f8fafc',
            fontSize: '14.5px',
            fontFamily: 'inherit',
            resize: 'none',
            padding: '8px 0',
            lineHeight: 1.5,
            maxHeight: '160px'
          }}
        />

        <button
          type="button"
          onClick={() => handleSend()}
          disabled={!input.trim() || isLoading}
          className="btn btn-primary"
          style={{
            padding: '10px 16px',
            borderRadius: '10px',
            flexShrink: 0
          }}
        >
          {isLoading ? (
            <LoadingSpinner size="sm" />
          ) : (
            <>
              <span>Ask</span>
              <Send size={15} />
            </>
          )}
        </button>
      </div>
    </div>
  );
};
