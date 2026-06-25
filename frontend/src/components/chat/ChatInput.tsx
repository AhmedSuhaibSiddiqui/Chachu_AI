import { useState, useRef, useCallback, useEffect, type KeyboardEvent } from 'react';
import IconButton from '../ui/IconButton';
import { ListeningIcon } from '../ui/AnimatedIcons';

interface ChatInputProps {
  onSend:      (text: string, imageData?: string, fileData?: string, fileName?: string) => void;
  loading:     boolean;
  onStop?:     () => void;
  value?:      string;
  onChange?:   (val: string) => void;
  placeholder?: string;
  /** 'centered' = empty state (wider shadow), 'bottom' = active chat */
  variant?:    'centered' | 'bottom';
}

// ── Icons ─────────────────────────────────────────────────────────

function PlusIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <line x1="12" y1="5" x2="12" y2="19" />
      <line x1="5" y1="12" x2="19" y2="12" />
    </svg>
  );
}

function MicIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" />
      <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
      <line x1="12" y1="19" x2="12" y2="23" />
      <line x1="8" y1="23" x2="16" y2="23" />
    </svg>
  );
}

function WaveformIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M10 3v18" />
      <path d="M14 8v8" />
      <path d="M6 9v6" />
      <path d="M18 10v4" />
    </svg>
  );
}


// ── Component ─────────────────────────────────────────────────────

export default function ChatInput({
  onSend,
  loading,
  onStop,
  value,
  onChange,
  placeholder = 'Try: draft an email · summarize a doc · plan your week',
  variant = 'bottom',
}: ChatInputProps) {
  const isControlled = value !== undefined;
  const [uncontrolledText, setUncontrolledText] = useState('');
  const text = isControlled ? value : uncontrolledText;

  const [attachment, setAttachment] = useState<{ url?: string; file: File; type: 'image' | 'document' } | null>(null);
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef<any>(null);
  const initialTextRef = useRef('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const canSend = (text.trim().length > 0 || attachment !== null) && !loading;

  const autoResize = useCallback(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 200)}px`;
  }, []);

  useEffect(() => {
    autoResize();
  }, [text, autoResize]);

  useEffect(() => {
    let timeoutId: any;
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.onresult = (event: any) => {
        let currentTranscript = '';
        for (let i = 0; i < event.results.length; i++) {
          currentTranscript += event.results[i][0].transcript;
        }
        
        const baseText = initialTextRef.current;
        const newText = baseText ? baseText + ' ' + currentTranscript : currentTranscript;
        
        if (!isControlled) setUncontrolledText(newText);
        onChange?.(newText);
        timeoutId = setTimeout(autoResize, 0);
      };
      recognition.onend = () => setIsListening(false);
      recognitionRef.current = recognition;
      
      return () => {
        recognition.stop();
        if (timeoutId) clearTimeout(timeoutId);
      };
    }
  }, [onChange, autoResize, isControlled]);

  function handleMicClick() {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
    } else if (recognitionRef.current) {
      initialTextRef.current = text;
      recognitionRef.current.start();
      setIsListening(true);
    }
  }

  function handleTextChange(e: React.ChangeEvent<HTMLTextAreaElement>) {
    if (!isControlled) setUncontrolledText(e.target.value);
    onChange?.(e.target.value);
    autoResize();
  }

  function handleSend() {
    if (!canSend) return;
    
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
    }
    
    if (attachment) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const base64 = e.target?.result as string;
        if (attachment.type === 'image') {
          onSend(text.trim(), base64, undefined, undefined);
        } else {
          onSend(text.trim(), undefined, base64, attachment.file.name);
        }
        if (!isControlled) setUncontrolledText('');
        onChange?.('');
        setAttachment(null);
      };
      reader.readAsDataURL(attachment.file);
    } else {
      onSend(text.trim());
      if (!isControlled) setUncontrolledText('');
      onChange?.('');
    }
    
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  }

  function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) {
      if (file.type.startsWith('image/')) {
        const url = URL.createObjectURL(file);
        setAttachment({ url, file, type: 'image' });
      } else if (file.name.endsWith('.pdf') || file.name.endsWith('.docx') || file.name.endsWith('.xlsx')) {
        setAttachment({ file, type: 'document' });
      } else {
        // unsupported type
      }
    }
  }

  function handleKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }

  return (
    <div
      role="region"
      aria-label="Message input"
      style={{
        borderRadius: 24,
        background:   'var(--surface)',
        border:       '1px solid var(--border)',
        boxShadow:    variant === 'centered'
          ? '0 12px 48px rgba(0,0,0,0.4)'
          : '0 4px 16px rgba(0,0,0,0.2)',
      }}
    >
      {/* ── Attachment Preview ── */}
      {attachment && (
        <div className="relative px-6 pt-4 pb-1">
          <div className="relative inline-flex items-center">
            {attachment.type === 'image' && attachment.url ? (
              <img src={attachment.url} alt="Attached sketch" className="h-16 w-16 object-cover rounded-xl border border-[var(--border)] shadow-sm" />
            ) : (
              <div className="flex items-center gap-2 h-14 px-4 bg-black/20 rounded-xl border border-[var(--border)] shadow-sm text-[13px] text-white/80">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-white/50">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                  <polyline points="14 2 14 8 20 8"></polyline>
                  <line x1="16" y1="13" x2="8" y2="13"></line>
                  <line x1="16" y1="17" x2="8" y2="17"></line>
                  <polyline points="10 9 9 9 8 9"></polyline>
                </svg>
                <span className="truncate max-w-[150px] font-medium">{attachment.file.name}</span>
              </div>
            )}
            <button type="button" 
              aria-label="Remove attachment"
              onClick={() => {
                if (attachment.url) URL.revokeObjectURL(attachment.url);
                setAttachment(null);
                if (fileInputRef.current) fileInputRef.current.value = '';
              }}
              className="absolute -top-2 -right-2 bg-red-500 hover:bg-red-600 text-white rounded-full p-0.5 shadow-md transition-colors"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M18 6L6 18M6 6l12 12"/></svg>
            </button>
          </div>
        </div>
      )}

      <textarea
        ref={textareaRef}
        value={text}
        onChange={handleTextChange}
        onKeyDown={handleKeyDown}
        disabled={loading}
        placeholder={placeholder}
        rows={1}
        aria-label="Type your message"
        style={{
          display:      'block',
          width:        '100%',
          background:   'transparent',
          border:       'none',
          outline:      'none',
          resize:       'none',
          padding:      '18px 24px 12px',
          fontSize:     15,
          lineHeight:   1.6,
          color:        'var(--text-primary)',
          fontFamily:   "'Inter', system-ui, sans-serif",
          maxHeight:    200,
          minHeight:    32,
          overflowY:    'auto',
        }}
        className="placeholder:text-white/40"
      />

      {/* ── Bottom toolbar ────────────────────────────── */}
      <div
        style={{
          display:        'flex',
          alignItems:     'center',
          justifyContent: 'space-between',
          padding:        '8px 16px 16px 16px',
        }}
      >
        {/* Left: Attach */}
        <div>
          <input 
            type="file" 
            accept="image/*,.pdf,.docx,.xlsx" 
            aria-label="Upload files or images" 
            className="hidden" 
            ref={fileInputRef} 
            onChange={handleFileSelect}
          />
          <IconButton 
            tooltip="Attach file" 
            aria-label="Attach file" 
            disabled={loading} 
            size={36} 
            radius={12}
            onClick={() => fileInputRef.current?.click()}
          >
            <PlusIcon />
          </IconButton>
        </div>

        {/* Right: Model Selector + Voice / Send */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>


          {loading && onStop ? (
            <button type="button"
              onClick={onStop}
              aria-label="Stop generation"
              style={{
                width:          36,
                height:         36,
                borderRadius:   12,
                border:         'none',
                cursor:         'pointer',
                display:        'flex',
                alignItems:     'center',
                justifyContent: 'center',
                flexShrink:     0,
                background:     'rgba(239, 68, 68, 0.2)',
                color:          '#ef4444',
                transition:     'transform 0.15s ease',
              }}
              onMouseDown={e => e.currentTarget.style.transform = 'scale(0.92)'}
              onMouseUp={e => e.currentTarget.style.transform = 'scale(1)'}
              onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                <rect x="6" y="6" width="12" height="12" rx="2" />
              </svg>
            </button>
          ) : (
            <>
              {(!canSend || isListening) && (
                <IconButton 
                  tooltip={isListening ? "Stop listening" : "Voice input"} 
                  aria-label="Voice input" 
                  onClick={handleMicClick}
                  disabled={!recognitionRef.current} 
                  size={36} 
                  radius={12}
                  style={isListening ? { background: 'var(--surface-raised)' } : undefined}
                >
                  {isListening ? <ListeningIcon className="w-8 h-8" /> : <MicIcon />}
                </IconButton>
              )}
              {(!canSend && !isListening) && (
                <IconButton tooltip="Voice conversation" aria-label="Voice conversation" disabled size={36} radius={12}>
                  <WaveformIcon />
                </IconButton>
              )}
              {(canSend && !isListening) && (
                <button type="button"
                  onClick={handleSend}
                  aria-label="Send message"
                  style={{
                    width:          36,
                    height:         36,
                    borderRadius:   12,
                    border:         'none',
                    cursor:         'pointer',
                    display:        'flex',
                    alignItems:     'center',
                    justifyContent: 'center',
                    flexShrink:     0,
                    background:     'var(--accent)',
                    color:          '#ffffff',
                    transition:     'transform 0.15s ease, background 0.15s ease',
                  }}
                  onMouseDown={e => e.currentTarget.style.transform = 'scale(0.92)'}
                  onMouseUp={e => e.currentTarget.style.transform = 'scale(1)'}
                  onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="12" y1="19" x2="12" y2="5" />
                    <polyline points="5 12 12 5 19 12" />
                  </svg>
                </button>
              )}
            </>
          )}

        </div>
      </div>
    </div>
  );
}
