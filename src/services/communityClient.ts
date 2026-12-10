import { buildApiUrl } from './apiClient';
import type { IncidentReport } from '../types';

export interface CommunityActivity {
  id: string;
  kind: 'comment' | 'update';
  author: string;
  body: string;
  createdAt: string;
}

export interface CommunityDetails {
  activity: CommunityActivity[];
  media: string[];
  canUpdate: boolean;
}

function communityKey() {
  const existing = localStorage.getItem('vigila.community-key');
  if (existing) return existing;
  const key = Array.from(crypto.getRandomValues(new Uint8Array(32)), byte => byte.toString(16).padStart(2, '0')).join('');
  localStorage.setItem('vigila.community-key', key);
  return key;
}

async function request<T>(path: string, body?: object, signal?: AbortSignal): Promise<T> {
  const response = await fetch(buildApiUrl('/api/community' + path), {
    method: body ? 'POST' : 'GET',
    headers: {
      Authorization: 'Bearer ' + communityKey(),
      ...(body ? { 'Content-Type': 'application/json' } : {})
    },
    body: body ? JSON.stringify(body) : undefined,
    signal: signal ?? AbortSignal.timeout(30_000)
  });
  if (!response.ok) {
    const error = await response.json().catch(() => null);
    throw new Error(error?.error || 'Red no está disponible en este momento. Intenta nuevamente.');
  }
  return response.status === 204 ? undefined as T : response.json();
}

export function getCommunityDetails(id: string, signal?: AbortSignal) {
  return request<CommunityDetails>('/' + encodeURIComponent(id), undefined, signal);
}

export function communityMediaUrl(id: string, index: number) {
  return buildApiUrl('/api/community/' + encodeURIComponent(id) + '/media/' + index);
}

export function sendCommunityActivity(id: string, kind: 'comment' | 'update' | 'flag', body: string) {
  return request<void>('/' + encodeURIComponent(id) + '/activity', { kind, body });
}

export function publishIncident(report: object) {
  return request<{ incident: IncidentReport }>('', report);
}

export function encodeAttachment(file: File): Promise<{ type: string; data: string }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve({ type: file.type, data: String(reader.result).split(',')[1] });
    reader.onerror = () => reject(new Error('No se pudo leer el archivo adjunto.'));
    reader.readAsDataURL(file);
  });
}
