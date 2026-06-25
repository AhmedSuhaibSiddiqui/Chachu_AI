import { useEffect } from 'react';
import GlowButton from '../ui/GlowButton';
import type { ToneMode } from '../../types';

interface Props {
  open: boolean;
  tone: ToneMode;
  nickname: string;
  muted: boolean;
  onClose: () => void;
  onToneChange: (t: ToneMode) => void;
  onNicknameChange: (n: string) => void;
  onMuteToggle: () => void;
}

const TONES: { value: ToneMode; label: string; desc: string; icon: string }[] = [
  { value: 'casual',       label: 'Casual Dost',        desc: 'Warm Hinglish vibes',    icon: '😄' },
  { value: 'ustaad',       label: 'Ustaad Mode',        desc: 'Patient mentor energy',  icon: '🧠' },
  { value: 'sarcastic',    label: 'Sarcastic Yaar',     desc: 'Witty but still helpful', icon: '😏' },
  { value: 'professional', label: 'Full Professional',  desc: 'Formal English only',    icon: '💼' },
];

export default function SettingsModal({
  open, tone, nickname, muted, onClose, onToneChange, onNicknameChange, onMuteToggle,
}: Props) {
  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    if (open) document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 modal-overlay"
      style={{ background: 'rgba(0,0,0,0.72)', backdropFilter: 'blur(6px)' }}
      onClick={onClose}
    >
      <div
        className="modal-panel w-full max-w-sm rounded-2xl overflow-hidden"
        style={{
          background: '#120a02',
          border: '1px solid rgba(16,185,129,0.18)',
          boxShadow: '0 28px 80px rgba(0,0,0,0.75), 0 0 60px rgba(16,185,129,0.06)',
        }}
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between px-5 py-4"
          style={{ borderBottom: '1px solid rgba(16,185,129,0.1)' }}
        >
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg flex items-center justify-center"
              style={{ background: 'rgba(16,185,129,0.12)', border: '1px solid rgba(16,185,129,0.25)' }}>
              <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="rgba(16,185,129,0.9)" strokeWidth="2">
                <circle cx="12" cy="12" r="3" />
                <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
              </svg>
            </div>
            <h2 className="font-display font-bold text-sm text-white">Settings</h2>
          </div>
          <button type="button" onClick={onClose} className="btn-icon w-7 h-7" aria-label="Close settings">
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="px-5 py-4 space-y-5">
          {/* Nickname */}
          <div>
            <label className="block text-[10px] font-semibold uppercase tracking-[0.12em] mb-2"
              style={{ color: 'rgba(16,185,129,0.55)' }}>
              Apna Naam
            </label>
            <input
              type="text"
              value={nickname}
              onChange={e => onNicknameChange(e.target.value)}
              placeholder="Tera naam (optional)"
              maxLength={20}
              className="input-field w-full px-3 py-2.5 text-sm"
            />
          </div>

          {/* Tone */}
          <div>
            <label className="block text-[10px] font-semibold uppercase tracking-[0.12em] mb-2"
              style={{ color: 'rgba(16,185,129,0.55)' }}>
              Tone Mode
            </label>
            <div className="space-y-1.5">
              {TONES.map(t => (
                <button type="button"
                  key={t.value}
                  onClick={() => onToneChange(t.value)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-all duration-150 ${
                    tone === t.value ? 'text-white' : 'text-white/45 hover:text-white/75'
                  }`}
                  style={{
                    background: tone === t.value ? 'rgba(16,185,129,0.12)' : 'transparent',
                    border: `1px solid ${tone === t.value ? 'rgba(16,185,129,0.35)' : 'rgba(255,255,255,0.04)'}`,
                  }}
                  onMouseEnter={e => {
                    if (tone !== t.value)
                      (e.currentTarget as HTMLElement).style.background = 'rgba(16,185,129,0.05)';
                  }}
                  onMouseLeave={e => {
                    if (tone !== t.value)
                      (e.currentTarget as HTMLElement).style.background = 'transparent';
                  }}
                >
                  <span className="text-base leading-none">{t.icon}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold">{t.label}</p>
                    <p className="text-[10px] mt-0.5" style={{ color: 'rgba(255,255,255,0.3)' }}>{t.desc}</p>
                  </div>
                  {tone === t.value && (
                    <svg className="w-3.5 h-3.5 flex-shrink-0" viewBox="0 0 24 24" fill="var(--accent)">
                      <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z" />
                    </svg>
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Sound effects */}
          <div
            className="flex items-center justify-between py-2 px-3 rounded-xl"
            style={{ background: 'rgba(16,185,129,0.04)', border: '1px solid rgba(16,185,129,0.08)' }}
          >
            <div>
              <p className="text-xs font-semibold text-white/70">Sound Effects</p>
              <p className="text-[10px] mt-0.5" style={{ color: 'rgba(255,255,255,0.28)' }}>
                SFX on bot replies
              </p>
            </div>
            <button type="button"
              onClick={onMuteToggle}
              className="relative w-11 h-6 rounded-full transition-all duration-250"
              style={{
                background: muted ? 'rgba(255,255,255,0.08)' : 'linear-gradient(135deg, var(--accent), var(--accent-dim))',
                boxShadow: muted ? 'none' : '0 2px 10px rgba(16,185,129,0.3)',
              }}
              role="switch"
              aria-checked={!muted}
              aria-label="Toggle sound effects"
            >
              <span
                className="absolute top-1 w-4 h-4 rounded-full bg-white shadow-md transition-all duration-200"
                style={{ left: muted ? '4px' : '24px' }}
              />
            </button>
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-4" style={{ borderTop: '1px solid rgba(16,185,129,0.08)' }}>
          <GlowButton onClick={onClose} fullWidth size="md">
            Ho gaya
          </GlowButton>
        </div>
      </div>
    </div>
  );
}
