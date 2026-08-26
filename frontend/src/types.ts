export interface DocumentItem {
  filename: string;
  extension: string;
  size_bytes: number;
  modified_at: string;
  chunks?: number;
}

export interface DocumentListResponse {
  count: number;
  is_indexed: boolean;
  documents: DocumentItem[];
}

export interface AgentStep {
  step: number;
  node?: string;
  name: string;
  agent: string;
  status: 'pending' | 'in_progress' | 'completed' | 'warning' | 'error';
  description: string;
}

export interface AskResponse {
  answer: string;
  sources: string[];
  agent?: string;
  steps?: AgentStep[];
}

export interface ReportResponse {
  report: string;
  sources: string[];
  agent?: string;
  steps?: AgentStep[];
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  sources?: string[];
  agent?: string;
  steps?: AgentStep[];
  isLoading?: boolean;
}

export interface GeneratedReport {
  id: string;
  topic: string;
  content: string;
  sources: string[];
  agent?: string;
  steps?: AgentStep[];
  createdAt: string;
}

export interface SystemStatus {
  online: boolean;
  name: string;
  description: string;
  status: string;
  indexedDocsCount: number;
}
