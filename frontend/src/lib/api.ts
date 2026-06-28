/// <reference types="vite/client" />
import type { ChatResponse, Settings, ToneMode, Conversation } from '../types';
import type { DostiStats } from '../utils/dosti';

const BASE = (import.meta.env.VITE_API_BASE_URL as string | undefined) ?? 'http://localhost:8000';
const API  = `${BASE}/api/v1`;

// Helper to get request headers with auth token injected if available
function getHeaders(extraHeaders: Record<string, string> = {}): Record<string, string> {
  const headers: Record<string, string> = { ...extraHeaders };
  const token = localStorage.getItem('token');
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
}

// ── Session ────────────────────────────────────────────────────────────────────

const SESSION_KEY = 'session_id';

export function getSessionId(): string {
  let id = localStorage.getItem(SESSION_KEY);
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem(SESSION_KEY, id);
  }
  return id;
}

// ── Settings ───────────────────────────────────────────────────────────────────

export async function getSettings(sessionId: string): Promise<Settings> {
  const res = await fetch(`${API}/settings/${sessionId}`, {
    headers: getHeaders()
  });
  if (!res.ok) throw new Error(`getSettings failed: ${res.status}`);
  return res.json() as Promise<Settings>;
}

export async function updateGlobalPreferences(patch: Record<string, any>): Promise<any> {
  const res = await fetch(`${API}/auth/me/preferences`, {
    method: 'PUT',
    headers: getHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify(patch),
  });
  if (!res.ok) throw new Error(`updateGlobalPreferences failed: ${res.status}`);
  return res.json();
}

export async function updateSettings(
  sessionId: string,
  patch: Partial<{ tone: ToneMode; nickname: string; title: string }>,
): Promise<void> {
  const res = await fetch(`${API}/settings/${sessionId}`, {
    method:  'PUT',
    headers: getHeaders({ 'Content-Type': 'application/json' }),
    body:    JSON.stringify(patch),
  });
  if (!res.ok) throw new Error(`updateSettings failed: ${res.status}`);
}

// ── Chat ───────────────────────────────────────────────────────────────────────

export async function sendMessage(
  sessionId: string, 
  message: string, 
  imageData?: string, 
  fileData?: string,
  fileName?: string,
  messageId?: string,
  abortSignal?: AbortSignal
): Promise<ChatResponse> {
  const prefsRaw = localStorage.getItem('user_preferences');
  const preferences = prefsRaw ? JSON.parse(prefsRaw) : {};

  const res = await fetch(`${API}/chat`, {
    method:  'POST',
    headers: getHeaders({ 'Content-Type': 'application/json' }),
    signal:  abortSignal,
    body:    JSON.stringify({ 
      session_id: sessionId, 
      message, 
      preferences, 
      image_data: imageData,
      file_data: fileData,
      file_name: fileName,
      message_id: messageId
    }),
  });
  if (!res.ok) {
    const detail = await res.text().catch(() => res.statusText);
    throw new Error(`Chat request failed (${res.status}): ${detail}`);
  }
  const data = await res.json() as ChatResponse;
  
  if (data.new_preferences) {
    const merged = { ...preferences, ...data.new_preferences };
    localStorage.setItem('user_preferences', JSON.stringify(merged));
  }
  
  return data;
}

// ── History ────────────────────────────────────────────────────────────────────

export async function getHistory(sessionId: string): Promise<unknown[]> {
  const res = await fetch(`${API}/messages/${sessionId}`, {
    headers: getHeaders()
  });
  if (!res.ok) return [];   // graceful — empty history on error
  return res.json() as Promise<unknown[]>;
}

export async function truncateHistory(sessionId: string, messageId: string): Promise<void> {
  const res = await fetch(`${API}/messages/${sessionId}/truncate/${messageId}`, {
    method: 'DELETE',
    headers: getHeaders()
  });
  if (!res.ok) {
    const detail = await res.text().catch(() => res.statusText);
    throw new Error(`Truncate history failed (${res.status}): ${detail}`);
  }
}

// Fetch list of conversations for current logged in user from backend
export async function getUserSessions(): Promise<Conversation[]> {
  const res = await fetch(`${API}/auth/sessions`, {
    headers: getHeaders()
  });
  if (!res.ok) return [];
  const rawSessions = await res.json() as Array<{ id: string; tone: string; nickname: string; title?: string; created_at: number }>;
  return rawSessions.map(s => ({
    id: s.id,
    title: s.title || (s.nickname ? `${s.nickname}'s Chat (${s.tone})` : `Chat (${s.tone})`),
    createdAt: s.created_at
  }));
}

export async function fetchGlobalDosti(sessionIds: string[]): Promise<DostiStats> {
  const res = await fetch(`${API}/dosti/global`, {
    method: 'POST',
    headers: getHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify({ session_ids: sessionIds })
  });
  if (!res.ok) {
    throw new Error(`fetchGlobalDosti failed: ${res.status}`);
  }
  return res.json() as Promise<DostiStats>;
}
