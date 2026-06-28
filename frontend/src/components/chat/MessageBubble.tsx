/**
 * MessageBubble — Single chat message (user or bot).
 *
 * User messages:
 *   - Right-aligned
 *   - Orange gradient background, white text
 *   - No avatar
 *
 * Bot messages:
 *   - Left-aligned with star avatar
 *   - Full markdown via MarkdownRenderer
 *   - Mood badge + reaction pill + timestamp below
 */
import { useEffect, useReducer, memo } from 'react';
import { toast } from 'sonner';
import { TypingIcon, IdleIcon } from '../ui/AnimatedIcons';
import type { Message } from '../../types';
import MarkdownRenderer from '../markdown/MarkdownRenderer';
import MusicEmbed from './MusicEmbed';
import { exportToWord } from '../../utils/wordExport';

// ── Reaction config removed for cleaner UI ──

// ── Bot avatar ───────────────────────────────────────────────────

function BotAvatar({ isTyping }: { isTyping?: boolean }) {
  if (isTyping) {
    return (
      <div className="w-6 h-6 rounded-md flex-shrink-0 relative" style={{ marginTop: 6 }}>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 mt-1 w-[50px] h-[50px] drop-shadow-sm pointer-events-none">
          <TypingIcon />
        </div>
      </div>
    );
  }
  return (
    <div className="w-6 h-6 rounded-md flex-shrink-0 relative" style={{ marginTop: 6 }}>
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 mt-1 w-[50px] h-[50px] drop-shadow-sm pointer-events-none">
        <IdleIcon />
      </div>
    </div>
  );
}

// ── Timestamp ────────────────────────────────────────────────────

function Timestamp({ ts }: { ts: number | string | undefined }) {
  if (!ts) return null;
  const date = new Date(ts);
  if (isNaN(date.getTime())) return null;

  return (
    <span
      style={{ fontSize: 10, color: 'rgba(255,255,255,0.2)', whiteSpace: 'nowrap' }}
    >
      {date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
    </span>
  );
}

// ── MessageBubble ────────────────────────────────────────────────

interface MessageBubbleProps {
  message: Message;
  isLatest?: boolean;
  showMusicEmbed?: boolean;
  onSend?: (text: string) => void;
  loading?: boolean;
  onEdit?: (messageId: string, text: string) => void;
}

const MessageBubble = memo(function MessageBubble({ message, isLatest, showMusicEmbed, onSend, loading, onEdit }: MessageBubbleProps) {
  const isBot    = message.sender === 'bot';
  const hasSong  = isBot && message.tracks && message.tracks.length > 0;

  // ── Streaming effect (Typewriter) ─────────────────────────────
  const isNew = Date.now() - message.timestamp < 3000;
  
  const [state, dispatch] = useReducer(
    (prev: { displayedText: string; isTyping: boolean }, action: Partial<{ displayedText: string; isTyping: boolean }>) => ({ ...prev, ...action }),
    { displayedText: isBot && isNew ? '' : message.text, isTyping: !!(isBot && isNew) }
  );
  
  const { displayedText, isTyping } = state;

  useEffect(() => {
    let timeoutId: ReturnType<typeof setTimeout>;
    let active = true;

    if (isBot && isNew) {
      let currentText = '';
      dispatch({ displayedText: '', isTyping: true });
      
      let index = 0;
      const typeNextChunk = () => {
        if (!active) return;
        if (index < message.text.length) {
          // Calculate chunk size to finish within ~2-3 seconds max
          const chunkSize = Math.max(1, Math.ceil(message.text.length / 60));
          currentText += message.text.slice(index, index + chunkSize);
          
          dispatch({ displayedText: currentText });
          index += chunkSize;
          
          // Variable organic typing speed (20ms to 50ms)
          timeoutId = setTimeout(typeNextChunk, Math.random() * 30 + 20);
        } else {
          // Leave cursor blinking briefly at the end
          timeoutId = setTimeout(() => {
            if (active) dispatch({ isTyping: false });
          }, 800);
        }
      };
      
      typeNextChunk();
    } else {
      dispatch({ displayedText: message.text, isTyping: false });
    }

    return () => {
      active = false;
      clearTimeout(timeoutId);
    };
  }, [message.text, isBot, isNew]);

  // ── Copy to Clipboard ─────────────────────────────────────────
  const handleCopy = () => {
    navigator.clipboard.writeText(message.text)
      .then(() => toast.success('Copied to clipboard'))
      .catch(() => toast.error('Failed to copy text'));
  };

  // ── User message ──────────────────────────────────────────────
  if (!isBot) {
    return (
      <div className="flex justify-end mb-2 msg-enter group">
        <div className="flex flex-col items-end gap-1 max-w-[80%] md:max-w-[70%]">
          <div
            className="px-4 py-3 rounded-2xl rounded-tr-sm text-[14.5px] leading-relaxed shadow-sm"
            style={{
              background: 'var(--surface)',
              color:      'var(--text-primary)',
              border:     '1px solid var(--border)',
              wordBreak:  'break-word',
            }}
          >
            <p style={{ margin: 0, whiteSpace: 'pre-wrap' }}>{message.text}</p>
            {message.image && (
              <div className="mt-3 overflow-hidden rounded-xl border border-white/10 shadow-lg">
                <img src={message.image} alt="Attached sketch" className="w-full max-w-[300px] object-cover" />
              </div>
            )}
            {message.file && (
              <div className="mt-3 flex items-center gap-2 h-12 px-4 bg-black/20 rounded-xl border border-[var(--border)] shadow-sm text-[13px] text-white/80 w-max">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-white/50">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                  <polyline points="14 2 14 8 20 8"></polyline>
                  <line x1="16" y1="13" x2="8" y2="13"></line>
                  <line x1="16" y1="17" x2="8" y2="17"></line>
                  <polyline points="10 9 9 9 8 9"></polyline>
                </svg>
                <span className="truncate max-w-[200px] font-medium">{message.file.name}</span>
              </div>
            )}
          </div>
          <div className="flex items-center gap-2">
            {!loading && onEdit && (
              <button type="button"
                onClick={() => onEdit(message.id, message.text)}
                className="opacity-0 group-hover:opacity-100 transition-opacity p-0.5 rounded hover:bg-white/10"
                aria-label="Edit prompt"
                title="Edit"
              >
                <svg className="w-3.5 h-3.5 text-white/40 hover:text-white/80 transition-colors" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"></path>
                </svg>
              </button>
            )}
            <Timestamp ts={message.timestamp} />
          </div>
        </div>
      </div>
    );
  }

  // ── Bot message ───────────────────────────────────────────────
  if (message.isAborted) {
    return (
      <div className="flex justify-start mb-6 msg-enter group">
        <div className="flex items-center gap-3 w-full">
          <div className="w-12 h-12 -ml-2 flex-shrink-0 relative flex items-center justify-center text-[#E4E4E7]">
            <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" className="w-full h-full drop-shadow-md">
              <defs>
                <filter height="140%" id="emerald-glow" width="140%" x="-20%" y="-20%">
                  <feGaussianBlur result="blur" stdDeviation="1.5"></feGaussianBlur>
                  <feComposite in="SourceGraphic" in2="blur" operator="over"></feComposite>
                </filter>
                <filter height="200%" id="tear-glow" width="200%" x="-50%" y="-50%">
                  <feGaussianBlur result="blur" stdDeviation="0.8"></feGaussianBlur>
                  <feComposite in="SourceGraphic" in2="blur" operator="over"></feComposite>
                </filter>
              </defs>
              <g transform="translate(50, 50)">
                <g>
                  <animateTransform attributeName="transform" dur="5s" repeatCount="indefinite" type="translate" values="0,0; 0,1.5; 0,0"></animateTransform>
                  <path d="M-15 -20 C-25 -20, -30 -10, -30 0 C-30 20, -20 35, 0 35 C20 35, 30 20, 30 0 C30 -10, 25 -20, 15 -20 Z" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="2.5"></path>
                  <g fill="currentColor">
                    <g transform="translate(-10, -2)">
                      <circle cx="0" cy="0" opacity="0.9" r="5"></circle>
                      <circle cx="-1.5" cy="-1.5" fill="white" r="1.5"></circle>
                      <circle cx="1.5" cy="1.5" fill="white" opacity="0.6" r="0.8"></circle>
                      <animateTransform attributeName="transform" dur="5s" repeatCount="indefinite" type="translate" values="-10,-2; -10,-1; -10,-2"></animateTransform>
                    </g>
                    <g transform="translate(10, -2)">
                      <circle cx="0" cy="0" opacity="0.9" r="5"></circle>
                      <circle cx="-1.5" cy="-1.5" fill="white" r="1.5"></circle>
                      <circle cx="1.5" cy="1.5" fill="white" opacity="0.6" r="0.8"></circle>
                      <animateTransform attributeName="transform" dur="5s" repeatCount="indefinite" type="translate" values="10,-2; 10,-1; 10,-2"></animateTransform>
                    </g>
                  </g>
                  <g opacity="0" transform="translate(13, 1)">
                    <path d="M0,0 Q2,2 0,4 Q-2,2 0,0 Z" fill="var(--accent)" filter="url(#tear-glow)">
                      <animate attributeName="d" dur="3s" repeatCount="indefinite" values="M0,0 Q1,1 0,2 Q-1,1 0,0 Z; M0,0 Q2.5,2.5 0,5 Q-2.5,2.5 0,0 Z; M0,0 Q1,1 0,2 Q-1,1 0,0 Z"></animate>
                    </path>
                    <animate attributeName="transform" begin="0.5s;tearCycle.end+3s" dur="2s" fill="freeze" id="tearCycle" type="translate" values="13,1; 13,12"></animate>
                    <animate attributeName="opacity" begin="0.5s;tearCycle.end+3s" dur="2s" fill="freeze" keyTimes="0; 0.1; 0.8; 1" values="0; 1; 1; 0"></animate>
                  </g>
                  <path d="M25 15 Q28 5, 18 1" fill="none" opacity="0" stroke="currentColor" strokeDasharray="30" strokeDashoffset="30" strokeLinecap="round" strokeWidth="2">
                    <animate attributeName="stroke-dashoffset" begin="tearCycle.end-0.3s" dur="0.8s" fill="freeze" values="30; 0; 30"></animate>
                    <animate attributeName="opacity" begin="tearCycle.end-0.3s" dur="0.8s" fill="freeze" keyTimes="0; 0.1; 0.9; 1" values="0; 1; 1; 0"></animate>
                  </path>
                  <path d="M-4 15 Q0 12, 4 15" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="2">
                    <animate attributeName="d" dur="0.2s" repeatCount="indefinite" values="M-4 15 Q0 12, 4 15; M-4.5 15.2 Q0 11.8, 4.5 15.2; M-4 15 Q0 12, 4 15"></animate>
                  </path>
                  <path d="M0 -35 L3 -30 L0 -25 L-3 -30 Z" fill="var(--accent)" filter="url(#emerald-glow)">
                    <animate attributeName="opacity" dur="4s" repeatCount="indefinite" values="0.2;0.5;0.2"></animate>
                    <animateTransform additive="sum" attributeName="transform" dur="4s" repeatCount="indefinite" type="scale" values="0.8;0.95;0.8"></animateTransform>
                  </path>
                </g>
              </g>
            </svg>
          </div>
          <div className="flex flex-col gap-1" style={{ minWidth: 0 }}>
            <div className="text-[14.5px] italic text-red-400/80 translate-y-[4px]">
              The user stopped the response generation.
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex justify-start mb-6 msg-enter group">
      <div className="flex items-start gap-3 w-full">
        <BotAvatar isTyping={isTyping} />

        <div className="flex flex-col gap-1" style={{ minWidth: 0 }}>
          {/* Message bubble */}
          <div
            className="pt-0.5 pb-2 text-[15px] leading-[1.7] w-full max-w-none"
            style={{
              background: 'transparent',
              color:      'var(--text-primary)',
              wordBreak:  'break-word',
            }}
          >
            <MarkdownRenderer 
              content={displayedText + (isTyping ? ' ▍' : '')} 
              onSend={onSend}
              loading={loading}
            />
          </div>

          {/* Music embed (outside bubble) */}
          {hasSong && showMusicEmbed && <MusicEmbed tracks={message.tracks!} isLatest={isLatest} />}

          {/* Meta row: time */}
          <div className="flex items-center gap-2 flex-wrap px-0.5">
            <Timestamp ts={message.timestamp} />
            
            {/* Copy button */}
            <div className="ml-auto flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
              <button type="button"
                onClick={() => exportToWord(message.text, "Chachu_AI_Document")}
                className="p-1 rounded hover:bg-white/10 text-white/40 hover:text-[var(--accent)] transition-colors"
                aria-label="Export to Word"
                title="Export to Word"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                  <polyline points="14 2 14 8 20 8"></polyline>
                  <line x1="16" y1="13" x2="8" y2="13"></line>
                  <line x1="16" y1="17" x2="8" y2="17"></line>
                  <polyline points="10 9 9 9 8 9"></polyline>
                </svg>
              </button>
              
              <button type="button"
                onClick={handleCopy}
                className="p-1 rounded hover:bg-white/10 text-white/40 hover:text-white/80 transition-colors"
                aria-label="Copy message"
                title="Copy"
              >
                <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
                  <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}, (prev, next) => {
  return prev.message.id === next.message.id &&
         prev.message.text === next.message.text &&
         prev.loading === next.loading;
});

export default MessageBubble;

