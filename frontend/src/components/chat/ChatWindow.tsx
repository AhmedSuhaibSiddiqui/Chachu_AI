import { useEffect, useRef, useState } from 'react';
import { useSfx } from '../../hooks/useSfx';
import MessageBubble from './MessageBubble';
import SkeletonMessage from './SkeletonMessage';
import ChatInput from './ChatInput';
import EmptyState from './EmptyState';
import ChaiFocusWidget from './ChaiFocusWidget';
import { truncateHistory } from '../../lib/api';
import { toast } from 'sonner';
import { ThinkingIcon } from '../ui/AnimatedIcons';
import type { Message, ToneMode } from '../../types';
import EditPromptModal from './EditPromptModal';
import { AnimatePresence } from 'framer-motion';

interface Props {
  sessionId: string;
  messages: Message[];
  loading: boolean;
  tone: ToneMode;
  nickname: string;
  initialized: boolean;
  send: (text: string, imageData?: string, fileData?: string, fileName?: string) => Promise<Message | null>;
  stop: () => void;
  removeMessagesFrom: (messageId: string) => void;
  sidebarOpen: boolean;
  muted: boolean;
  onToggleSidebar: () => void;
}

export default function ChatWindow({
  sessionId,
  messages,
  loading,
  tone,
  nickname,
  initialized,
  send,
  stop,
  removeMessagesFrom,
  sidebarOpen,
  muted,
  onToggleSidebar,
}: Props) {
  const { play } = useSfx(muted);
  const bottomRef = useRef<HTMLDivElement>(null);
  const [inputText, setInputText] = useState('');

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const [editingMessage, setEditingMessage] = useState<{ id: string; text: string } | null>(null);

  async function handleSend(text: string, imageData?: string, fileData?: string, fileName?: string) {
    const msg: Message | null = await send(text, imageData, fileData, fileName);
    if (msg?.reaction) play(msg.reaction);
  }

  function handleEdit(messageId: string, text: string) {
    setEditingMessage({ id: messageId, text });
  }

  async function handleAcceptEdit(newText: string) {
    if (!editingMessage) return;
    const { id } = editingMessage;
    setEditingMessage(null);
    try {
      await truncateHistory(sessionId, id);
      removeMessagesFrom(id);
      await handleSend(newText);
    } catch (err: any) {
      toast.error('Failed to edit prompt', { description: err.message });
    }
  }

  const isEmpty = initialized && messages.length === 0 && !loading;
  const isInitialLoading = !initialized;

  const [loadingStep, setLoadingStep] = useState(0);

  const [prevLoading, setPrevLoading] = useState(loading);
  if (loading !== prevLoading) {
    setPrevLoading(loading);
    if (!loading) {
      setLoadingStep(0);
    }
  }

  useEffect(() => {
    if (!loading) return;
    
    const timer = setInterval(() => {
      setLoadingStep(prev => {
        if (prev >= 3) {
          clearInterval(timer);
          return prev;
        }
        return prev + 1;
      });
    }, 1800);

    return () => clearInterval(timer);
  }, [loading]);

  const getThinkingText = () => {
    let steps: string[] = [];
    switch (tone) {
      case 'professional': 
        steps = [
          'Initializing neural pathways...',
          'Optimizing code structure...',
          'Applying UI UX Pro Max standards...',
          'Finalizing response...'
        ];
        break;
      case 'sarcastic': 
        steps = [
          'Sigh... reading your prompt...',
          'Wondering why I have to do everything...',
          'Brewing some premium sarcasm...',
          'Finalizing response...'
        ];
        break;
      case 'ustaad': 
        steps = [
          'Puttar, let me think about this...',
          'Consulting my years of tajurba...',
          'Brewing a hot cup of chai...',
          'Finalizing response...'
        ];
        break;
      case 'casual':
      default:
        steps = [
          'Chachu is thinking of something cool...',
          'Adding some neon cyberpunk vibes...',
          'Sprinkling that UI UX Pro Max magic...',
          'Finalizing response...'
        ];
        break;
    }
    return steps[Math.min(loadingStep, steps.length - 1)];
  };

  return (
    <div className="relative flex flex-col h-full w-full" style={{ background: 'var(--bg)' }}>

      {/* ── Top Header Bar ── */}
      <header 
        className="flex-shrink-0 flex items-center justify-between px-6 py-3.5 border-b border-white/5 backdrop-blur-md relative z-30"
        style={{ background: 'rgba(24, 24, 26, 0.4)' }}
      >
        <div className="flex items-center gap-3">
          {/* Sidebar Toggle (Always reachable if sidebar closed) */}
          {!sidebarOpen && (
            <button type="button"
              onClick={onToggleSidebar}
              className="btn-icon w-8 h-8 rounded-lg border border-white/5 bg-white/[0.02] hover:bg-white/[0.05]"
              aria-label="Open sidebar"
              title="Open sidebar"
            >
              <svg className="w-4 h-4 text-[#C4C7C5]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          )}
          
          <div className="flex flex-col">
            <h1 className="text-[14px] font-black uppercase tracking-wider text-white">Chachu AI</h1>
            <span className="text-[10px] text-accent font-semibold uppercase tracking-widest drop-shadow-[0_0_6px_var(--accent)]">
              {tone === 'casual' && 'Casual Dost'}
              {tone === 'ustaad' && 'Ustaad Mode'}
              {tone === 'sarcastic' && 'Sarcastic Yaar'}
              {tone === 'professional' && 'Professional'}
            </span>
          </div>
        </div>

        {/* Chai & Focus Widget */}
        <ChaiFocusWidget />
      </header>

      {/* ── Empty state: centered logo + input ── */}
      {isEmpty && (
        <EmptyState
          nickname={nickname}
          tone={tone}
          onSend={(text, imageData, fileData, fileName) => void handleSend(text, imageData, fileData, fileName)}
          loading={loading}
          onStop={stop}
          value={inputText}
          onChange={setInputText}
        />
      )}

      {/* ── Initial loading skeleton ── */}
      {isInitialLoading && (
        <div className="flex-1 overflow-y-auto px-4 py-6 space-y-2 max-w-[896px] w-full mx-auto">
          <SkeletonMessage />
          <SkeletonMessage />
          <SkeletonMessage />
        </div>
      )}

      {/* ── Active chat ── */}
      {!isEmpty && initialized && (
        <>
          {/* Scrollable messages */}
          <main id="chat-scroll-container" className="flex-1 overflow-y-auto">
            <div className="max-w-[896px] w-full mx-auto px-4 py-6 space-y-1">
              {messages.map((m, i) => {
                const latestMusicIndex = messages.reduce((latest, msg, idx) => (msg.tracks && msg.tracks.length > 0) ? idx : latest, -1);
                return (
                  <MessageBubble 
                    key={m.id} 
                    message={m} 
                    isLatest={i === messages.length - 1} 
                    showMusicEmbed={i === latestMusicIndex}
                    onSend={handleSend} 
                    loading={loading} 
                    onEdit={handleEdit}
                  />
                );
              })}

              {/* Thinking indicator */}
              {loading && (
                <div className="flex justify-start mb-3 msg-enter">
                  <div className="flex items-center gap-2 max-w-[82%] w-full">
                    <div className="w-14 h-14 -ml-3 opacity-90 drop-shadow-lg flex-shrink-0">
                      <ThinkingIcon />
                    </div>
                    <span className="text-[13px] font-medium text-[#10B981]/80 tracking-wide animate-pulse">
                      {getThinkingText()}
                    </span>
                  </div>
                </div>
              )}

              <div ref={bottomRef} />
            </div>
          </main>

          {/* Pinned bottom input */}
          <div
            className="flex-shrink-0 px-4 pb-4 pt-2"
            style={{ borderTop: '1px solid var(--border)' }}
          >
            <div className="max-w-[896px] w-full mx-auto">
              <ChatInput
                onSend={(text, imageData, fileData, fileName) => void handleSend(text, imageData, fileData, fileName)}
                loading={loading}
                onStop={stop}
                value={inputText}
                onChange={setInputText}
                variant="bottom"
              />
            </div>
          </div>
        </>
      )}

      <AnimatePresence>
        {editingMessage && (
          <EditPromptModal
            initialText={editingMessage.text}
            onSave={handleAcceptEdit}
            onCancel={() => setEditingMessage(null)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
