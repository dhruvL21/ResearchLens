import {
  AskResponse,
  DocumentListResponse,
  ReportResponse,
  SystemStatus
} from '../types';

const BASE_URL = '';

export async function fetchHealth(): Promise<SystemStatus> {
  try {
    const res = await fetch(`${BASE_URL}/health`);
    if (!res.ok) throw new Error(`Health check failed: ${res.status}`);
    
    // Also fetch root details
    const rootRes = await fetch(`${BASE_URL}/`);
    const rootData = rootRes.ok ? await rootRes.json() : {};

    // Get documents count
    const docsRes = await fetch(`${BASE_URL}/upload/documents`);
    const docsData: DocumentListResponse = docsRes.ok ? await docsRes.json() : { count: 0, is_indexed: false, documents: [] };

    return {
      online: true,
      name: rootData.name || 'ResearchLens',
      description: rootData.description || 'AI Research Assistant',
      status: 'operational',
      indexedDocsCount: docsData.count || 0
    };
  } catch {
    return {
      online: false,
      name: 'ResearchLens',
      description: 'AI Research Assistant (Offline)',
      status: 'disconnected',
      indexedDocsCount: 0
    };
  }
}

export async function fetchDocuments(): Promise<DocumentListResponse> {
  const res = await fetch(`${BASE_URL}/upload/documents`);
  if (!res.ok) {
    throw new Error(`Failed to list documents (${res.status})`);
  }
  return res.json();
}

export async function uploadDocument(file: File): Promise<{ message: string; filename: string; chunks: number }> {
  const formData = new FormData();
  formData.append('file', file);

  const res = await fetch(`${BASE_URL}/upload`, {
    method: 'POST',
    body: formData
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.detail || `Upload failed with status ${res.status}`);
  }
  return data;
}

export async function loadSampleDocument(topic: 'quantum' | 'healthcare' = 'quantum'): Promise<{ message: string; filename: string; chunks: number }> {
  const res = await fetch(`${BASE_URL}/upload/sample`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ topic })
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.detail || 'Failed to load sample document');
  }
  return data;
}

export async function clearDocuments(): Promise<{ message: string; deleted_count: number }> {
  const res = await fetch(`${BASE_URL}/upload/clear`, {
    method: 'DELETE'
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.detail || 'Failed to clear documents');
  }
  return data;
}

export async function askQuestion(question: string): Promise<AskResponse> {
  const res = await fetch(`${BASE_URL}/ask`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ question })
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.detail || `Question answering failed (${res.status})`);
  }
  return data;
}

export async function generateResearchReport(question: string): Promise<ReportResponse> {
  const res = await fetch(`${BASE_URL}/report`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ question })
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.detail || `Report generation failed (${res.status})`);
  }
  return data;
}
