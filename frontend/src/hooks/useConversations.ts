import { useState, useCallback, useEffect } from 'react';
import { getUserSessions, updateSettings } from '../lib/api';
import { useAuth } from '../contexts/AuthContext';

export interface Conversation {
  id: string;
  title: string;
  createdAt: number;
  pinned?: boolean;
}

const STORAGE_KEY = 'conversations';
const SESSION_KEY = 'session_id';

function load(): Conversation[] {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]');
  } catch {
    return [];
  }
}

function save(convs: Conversation[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(convs));
}

export function useConversations() {
  const { user } = useAuth();
  const [conversations, setConversations] = useState<Conversation[]>(load);
  const [activeId, setActiveId] = useState<string>(() => {
    const saved = localStorage.getItem(SESSION_KEY);
    if (saved) return saved;
    const newId = crypto.randomUUID();
    localStorage.setItem(SESSION_KEY, newId);
    return newId;
  });

  // Sync conversations when logging in/out
  useEffect(() => {
    async function syncConvs() {
      if (user) {
        try {
          const serverConvs = await getUserSessions();
          setConversations(serverConvs);
          save(serverConvs);
        } catch (err) {
          console.error('Failed to sync conversations with server', err);
        }
      } else {
        setConversations(load());
      }
    }
    void syncConvs();
  }, [user]);

  const newConversation = useCallback(() => {
    const id = crypto.randomUUID();
    const conv: Conversation = { id, title: 'New Chat', createdAt: Date.now() };
    setConversations(prev => {
      const updated = [conv, ...prev];
      save(updated);
      return updated;
    });
    localStorage.setItem(SESSION_KEY, id);
    setActiveId(id);
    return id;
  }, []);

  const switchTo = useCallback((id: string) => {
    localStorage.setItem(SESSION_KEY, id);
    setActiveId(id);
  }, []);

  const updateTitle = useCallback((id: string, title: string) => {
    setConversations(prev => {
      const exists = prev.some(c => c.id === id);
      const updated = exists
        ? prev.map(c => (c.id === id ? { ...c, title } : c))
        : [{ id, title, createdAt: Date.now() }, ...prev];
      save(updated);
      return updated;
    });

    if (user) {
      updateSettings(id, { title }).catch(err => {
        console.error('Failed to sync conversation title with server', err);
      });
    }
  }, [user]);

  const togglePin = useCallback((id: string) => {
    setConversations(prev => {
      const updated = prev.map(c => c.id === id ? { ...c, pinned: !c.pinned } : c);
      save(updated);
      return updated;
    });
  }, []);

  const deleteConversation = useCallback((id: string, currentActiveId: string) => {
    setConversations(prev => {
      const updated = prev.filter(c => c.id !== id);
      save(updated);
      return updated;
    });
    // If deleting the active one, switch to most recent remaining
    if (id === currentActiveId) {
      const remaining = load().filter(c => c.id !== id);
      const next = remaining[0]?.id ?? crypto.randomUUID();
      localStorage.setItem(SESSION_KEY, next);
      setActiveId(next);
    }
  }, []);

  return { conversations, activeId, newConversation, switchTo, updateTitle, deleteConversation, togglePin };
}

