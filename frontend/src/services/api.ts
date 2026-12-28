import type { DashboardOverview, DocumentDetail, DocumentSummary } from '../types/financial';
import {
  deleteLocalDocument,
  getLocalDocumentDetail,
  getLocalOverview,
  seedLocalSamples,
  uploadLocalDocument,
} from './localStore';

const API_BASE = '/api/v1';

async function isBackendReachable(): Promise<boolean> {
  if (
    typeof window !== 'undefined' &&
    (window.location.protocol === 'capacitor:' || window.location.hostname.endsWith('github.io'))
  ) {
    return false;
  }
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 1200);
    const res = await fetch('/health', { signal: controller.signal });
    clearTimeout(timer);
    return res.ok;
  } catch {
    return false;
  }
}

async function handleResponse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    let detail = `Request failed (${res.status})`;
    try {
      const data = await res.json();
      if (data?.detail) detail = data.detail;
    } catch {
      // ignore non-json error body
    }
    throw new Error(detail);
  }
  return res.json() as Promise<T>;
}

export async function fetchDashboardOverview(): Promise<DashboardOverview> {
  if (!(await isBackendReachable())) {
    return getLocalOverview();
  }
  const res = await fetch(`${API_BASE}/dashboard/overview`);
  return handleResponse<DashboardOverview>(res);
}

export async function fetchDocuments(): Promise<DocumentSummary[]> {
  if (!(await isBackendReachable())) {
    const ov = await getLocalOverview();
    return ov.documents;
  }
  const res = await fetch(`${API_BASE}/documents`);
  return handleResponse<DocumentSummary[]>(res);
}

export async function fetchDocumentDetail(documentId: number): Promise<DocumentDetail> {
  if (!(await isBackendReachable())) {
    return getLocalDocumentDetail(documentId);
  }
  const res = await fetch(`${API_BASE}/documents/${documentId}`);
  return handleResponse<DocumentDetail>(res);
}

export async function uploadDocument(formData: FormData): Promise<DocumentDetail> {
  if (!(await isBackendReachable())) {
    return uploadLocalDocument(formData);
  }
  const res = await fetch(`${API_BASE}/documents/upload`, {
    method: 'POST',
    body: formData,
  });
  return handleResponse<DocumentDetail>(res);
}

export async function loadSampleDocuments(): Promise<DocumentSummary[]> {
  if (!(await isBackendReachable())) {
    return seedLocalSamples();
  }
  const res = await fetch(`${API_BASE}/documents/load-samples`, {
    method: 'POST',
  });
  return handleResponse<DocumentSummary[]>(res);
}

export async function deleteDocument(documentId: number): Promise<void> {
  if (!(await isBackendReachable())) {
    await deleteLocalDocument(documentId);
    return;
  }
  const res = await fetch(`${API_BASE}/documents/${documentId}`, {
    method: 'DELETE',
  });
  await handleResponse<{ deleted: boolean }>(res);
}

export function getDownloadUrl(documentId: number): string {
  return `${API_BASE}/documents/${documentId}/download`;
}
