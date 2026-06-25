import { useState, useCallback, useEffect, useRef } from 'react';
import { toast } from 'sonner';
import type { Message, ToneMode } from '../types';
import { getSettings, updateSettings, sendMessage, getHistory } from '../lib/api';

export function useChat(sessionId: string, onFirstMessage?: (title: string) => void) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);
  const [tone, setToneState] = useState<ToneMode>('casual');
  const [nickname, setNicknameState] = useState('');
  const [initialized, setInitialized] = useState(false);
  const abortControllerRef = useRef<AbortController | null>(null);

  const stop = useCallback(() => {
    abortControllerRef.current?.abort();
  }, []);

  const removeMessagesFrom = useCallback((messageId: string) => {
    setMessages(prev => {
      const index = prev.findIndex(m => m.id === messageId);
      if (index === -1) return prev;
      return prev.slice(0, index);
    });
  }, []);

  const [prevSessionId, setPrevSessionId] = useState(sessionId);
  if (sessionId !== prevSessionId) {
    setPrevSessionId(sessionId);
    setMessages([]);
    setInitialized(false);
  }

  useEffect(() => {
    async function init() {
      try {
        const [settings, history] = await Promise.all([
          getSettings(sessionId),
          getHistory(sessionId),
        ]);
        setToneState(settings.tone as ToneMode);
        setNicknameState(settings.nickname ?? '');
        if (Array.isArray(history)) setMessages(history as Message[]);
      } finally {
        setInitialized(true);
      }
    }
    void init();
  }, [sessionId]);

  const send = useCallback(async (text: string, imageData?: string, fileData?: string, fileName?: string): Promise<Message | null> => {
    if (!text.trim() && !imageData && !fileData) return null;

    const userMsg: Message = {
      id: crypto.randomUUID(),
      sender: 'user',
      text,
      image: imageData,
      file: fileData ? { data: fileData, name: fileName || 'Document' } : undefined,
      timestamp: Date.now(),
    };
    let isFirstMessage = false;
    setMessages(prev => {
      isFirstMessage = prev.length === 0;
      return [...prev, userMsg];
    });
    
    if (isFirstMessage) {
      onFirstMessage?.(text);
    }
    setLoading(true);

    try {
      const controller = new AbortController();
      abortControllerRef.current = controller;
      const res = await sendMessage(sessionId, text, imageData, fileData, fileName, userMsg.id, controller.signal);
      console.log('[Chachu] API response:', res);
      const botMsg: Message = {
        id: crypto.randomUUID(),
        sender: 'bot',
        text: res.reply,
        reaction: res.reaction,
        tracks: res.song?.tracks,
        timestamp: Date.now(),
      };
      setMessages(prev => [...prev, botMsg]);
      return botMsg;
    } catch (err: any) {
      if (err.name === 'AbortError' || err.message?.includes('aborted') || err.message?.includes('AbortError')) {
        // User intentionally stopped generation
        const botMsg: Message = {
          id: crypto.randomUUID(),
          sender: 'bot',
          text: 'The user stopped the response generation.',
          timestamp: Date.now(),
          isAborted: true,
        };
        setMessages(prev => [...prev, botMsg]);
        return botMsg;
      }
      toast.error('Network Error', {
        description: err.message || 'Failed to connect to the AI core.',
      });
      // Remove the optimistic user message if the bot failed
      setMessages(prev => prev.filter(m => m.id !== userMsg.id));
      return null;
    } finally {
      setLoading(false);
      abortControllerRef.current = null;
    }
  }, [sessionId, onFirstMessage]);

  async function setTone(t: ToneMode) {
    try {
      setToneState(t);
      await updateSettings(sessionId, { tone: t });
      toast.success('Personality updated');
    } catch (err) {
      toast.error('Failed to update personality');
    }
  }

  async function setNickname(n: string) {
    try {
      setNicknameState(n);
      await updateSettings(sessionId, { nickname: n });
      toast.success('Profile updated');
    } catch (err) {
      toast.error('Failed to update profile');
    }
  }

  return { messages, loading, tone, nickname, initialized, send, stop, removeMessagesFrom, setTone, setNickname };
}
