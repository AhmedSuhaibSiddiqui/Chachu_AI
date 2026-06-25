import { useState, useEffect } from 'react';
import type { ToneMode } from '../../types';
import { useAuth } from '../../contexts/AuthContext';
import { THEMES, applyTheme } from '../../utils/theme';

// ── Section components ──────────────────────────────────────────

interface ProfileSectionProps {
  displayName: string;
  bio: string;
  onChangeName: (n: string) => void;
  onChangeBio: (b: string) => void;
}

function ProfileSection({ displayName, bio, onChangeName, onChangeBio }: ProfileSectionProps) {
  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-[15px] font-semibold mb-1" style={{ color: 'var(--text-primary)' }}>
          Profile
        </h3>
        <p className="text-[13px]" style={{ color: 'var(--text-muted)' }}>
          Personalize how Chachu addresses you.
        </p>
      </div>

      <div
        className="rounded-xl overflow-hidden"
        style={{ border: '1px solid var(--border)' }}
      >
        <div className="px-4 py-3" style={{ borderBottom: '1px solid var(--border)' }}>
          <label className="block text-[12px] font-medium mb-2" style={{ color: 'var(--text-muted)' }}>
            Display Name
          </label>
          <input
            type="text"
            value={displayName}
            onChange={e => onChangeName(e.target.value)}
            placeholder="Enter your name (optional)"
            maxLength={30}
            className="w-full bg-transparent text-[14px] outline-none"
            style={{ color: 'var(--text-primary)' }}
          />
        </div>
        <div className="px-4 py-3" style={{ borderBottom: '1px solid var(--border)' }}>
          <label className="block text-[12px] font-medium mb-2" style={{ color: 'var(--text-muted)' }}>
            Bio / About Me
          </label>
          <textarea
            value={bio}
            onChange={e => onChangeBio(e.target.value)}
            placeholder="Tell Chachu a little bit about yourself..."
            maxLength={150}
            rows={2}
            className="w-full bg-transparent text-[14px] outline-none resize-none"
            style={{ color: 'var(--text-primary)' }}
          />
        </div>
        <div className="px-4 py-2.5" style={{ background: 'rgba(255,255,255,0.02)' }}>
          <p className="text-[12px]" style={{ color: 'var(--text-muted)' }}>
            These details are global and sync across all your chats.
          </p>
        </div>
      </div>
    </div>
  );
}

// ── Tone Section ─────────────────────────────────────────────────

const TONES: { value: ToneMode; label: string; desc: string; emoji: string }[] = [
  { value: 'casual',       label: 'Casual Dost',       desc: 'Warm Hinglish vibes — like a best friend',         emoji: '😄' },
  { value: 'ustaad',       label: 'Ustaad Mode',       desc: 'Patient mentor — explains clearly with examples',   emoji: '🧠' },
  { value: 'sarcastic',    label: 'Sarcastic Yaar',    desc: 'Witty and teasing, but always genuinely helpful',   emoji: '😏' },
  { value: 'professional', label: 'Professional',      desc: 'Formal English only — concise and direct',          emoji: '💼' },
];

interface AppearanceSectionProps {
  tone: ToneMode;
  onToneChange: (t: ToneMode) => void;
  muted: boolean;
  onMuteToggle: () => void;
}

function AppearanceSection({ tone, onToneChange, muted, onMuteToggle }: AppearanceSectionProps) {
  const [activeTheme, setActiveTheme] = useState(() => localStorage.getItem('active_theme') || 'emerald');

  const handleThemeChange = (id: string) => {
    setActiveTheme(id);
    applyTheme(id);
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-[15px] font-semibold mb-1" style={{ color: 'var(--text-primary)' }}>
          Appearance & Personality
        </h3>
        <p className="text-[13px]" style={{ color: 'var(--text-muted)' }}>
          Choose how Chachu responds and sounds.
        </p>
      </div>

      {/* Tone selector */}
      <div>
        <p className="text-[13px] font-medium mb-2" style={{ color: 'var(--text-muted)' }}>
          Response Style
        </p>
        <div
          className="rounded-xl overflow-hidden"
          style={{ border: '1px solid var(--border)' }}
        >
          {TONES.map((t, i) => (
            <button type="button"
              key={t.value}
              onClick={() => onToneChange(t.value)}
              className="w-full flex items-center gap-3 px-4 py-3 text-left transition-colors duration-100"
              style={{
                borderBottom: i < TONES.length - 1 ? '1px solid var(--border)' : 'none',
                background: tone === t.value ? 'rgba(16, 185, 129, 0.08)' : 'transparent',
                color: tone === t.value ? 'var(--accent)' : 'var(--text-secondary)',
              }}
              onMouseEnter={e => {
                if (tone !== t.value)
                  (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.04)';
              }}
              onMouseLeave={e => {
                if (tone !== t.value)
                  (e.currentTarget as HTMLElement).style.background = 'transparent';
              }}
            >
              <span className="text-[18px] leading-none flex-shrink-0">{t.emoji}</span>
              <div className="flex-1 min-w-0">
                <p className="text-[13.5px] font-medium">{t.label}</p>
                <p className="text-[12px] mt-0.5 truncate" style={{ color: 'var(--text-muted)' }}>
                  {t.desc}
                </p>
              </div>
              {tone === t.value && (
                <svg className="w-4 h-4 flex-shrink-0" viewBox="0 0 24 24" fill="var(--accent)">
                  <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z" />
                </svg>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Theme Presets */}
      <div>
        <p className="text-[13px] font-medium mb-2" style={{ color: 'var(--text-muted)' }}>
          HUD Color Preset
        </p>
        <div 
          className="flex flex-wrap gap-2.5 p-3 rounded-xl"
          style={{ border: '1px solid var(--border)', background: 'rgba(0,0,0,0.15)' }}
        >
          {THEMES.map(theme => {
            const isSelected = activeTheme === theme.id;
            return (
              <button type="button"
                key={theme.id}
                onClick={() => handleThemeChange(theme.id)}
                className={`flex items-center gap-2.5 px-3.5 py-2 rounded-xl text-[12.5px] font-semibold border transition-all duration-200 ${
                  isSelected 
                    ? 'bg-white/[0.08] text-white' 
                    : 'bg-white/[0.02] text-white/60 hover:text-white/80 hover:bg-white/[0.04]'
                }`}
                style={{
                  borderColor: isSelected ? theme.color : 'var(--border)',
                  boxShadow: isSelected ? `0 0 10px ${theme.color}33` : 'none',
                }}
              >
                <span 
                  className="w-3.5 h-3.5 rounded-full flex-shrink-0" 
                  style={{ 
                    backgroundColor: theme.color,
                    boxShadow: `0 0 6px ${theme.color}`
                  }}
                />
                {theme.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* Sound toggle */}
      <div>
        <p className="text-[13px] font-medium mb-2" style={{ color: 'var(--text-muted)' }}>
          Audio
        </p>
        <div
          className="rounded-xl flex items-center justify-between px-4 py-3"
          style={{ border: '1px solid var(--border)' }}
        >
          <div>
            <p className="text-[13.5px] font-medium" style={{ color: 'var(--text-primary)' }}>
              Sound Effects
            </p>
            <p className="text-[12px] mt-0.5" style={{ color: 'var(--text-muted)' }}>
              Play audio on bot replies
            </p>
          </div>
          <button type="button"
            onClick={onMuteToggle}
            className="relative w-11 h-6 rounded-full flex-shrink-0 transition-all duration-200"
            style={{
              background: muted
                ? 'rgba(255,255,255,0.1)'
                : 'var(--accent)',
            }}
            role="switch"
            aria-checked={!muted}
            aria-label="Toggle sound effects"
          >
            <span
              className="absolute top-1 w-4 h-4 rounded-full bg-white shadow transition-all duration-200"
              style={{ left: muted ? '4px' : '24px' }}
            />
          </button>
        </div>
      </div>
    </div>
  );
}

// ── About Section ─────────────────────────────────────────────────

function AboutSection() {
  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-[15px] font-semibold mb-1" style={{ color: 'var(--text-primary)' }}>
          About
        </h3>
        <p className="text-[13px]" style={{ color: 'var(--text-muted)' }}>
          Chachu AI — your all-rounder companion.
        </p>
      </div>

      <div
        className="rounded-xl overflow-hidden"
        style={{ border: '1px solid var(--border)' }}
      >
        {[
          { label: 'Version',  value: '1.0.0' },
          { label: 'Model',    value: 'Ollama (local)' },
          { label: 'Language', value: 'Urdu/English' },
          { label: 'Built by', value: 'Ahmed Chachu' },
        ].map((row, i, arr) => (
          <div
            key={row.label}
            className="flex items-center justify-between px-4 py-3"
            style={{
              borderBottom: i < arr.length - 1 ? '1px solid var(--border)' : 'none',
            }}
          >
            <span className="text-[13px]" style={{ color: 'var(--text-muted)' }}>{row.label}</span>
            <span className="text-[13px] font-medium" style={{ color: 'var(--text-primary)' }}>{row.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Main SettingsPanel ────────────────────────────────────────────

type Section = 'profile' | 'appearance' | 'about';

const SECTIONS: { id: Section; label: string; icon: React.ReactNode }[] = [
  {
    id: 'profile',
    label: 'Profile',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="w-4 h-4">
        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
        <circle cx="12" cy="7" r="4" />
      </svg>
    ),
  },
  {
    id: 'appearance',
    label: 'Appearance',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="w-4 h-4">
        <circle cx="12" cy="12" r="3" />
        <path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" />
      </svg>
    ),
  },
  {
    id: 'about',
    label: 'About',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="w-4 h-4">
        <circle cx="12" cy="12" r="10" />
        <path d="M12 16v-4M12 8h.01" />
      </svg>
    ),
  },
];

interface Props {
  open: boolean;
  tone: ToneMode;
  muted: boolean;
  onClose: () => void;
  onToneChange: (t: ToneMode) => void;
  onMuteToggle: () => void;
}

export default function SettingsPanel({
  open,
  tone,
  muted,
  onClose,
  onToneChange,
  onMuteToggle,
}: Props) {
  const { user, updatePreferences } = useAuth();
  const [activeSection, setActiveSection] = useState<Section>('profile');
  const [localDisplayName, setLocalDisplayName] = useState(user?.preferences?.display_name || '');
  const [localBio, setLocalBio] = useState(user?.preferences?.bio || '');
  const [isSaving, setIsSaving] = useState(false);

  const [prevOpen, setPrevOpen] = useState(open);
  const [prevUser, setPrevUser] = useState(user);

  if (open !== prevOpen || user !== prevUser) {
    setPrevOpen(open);
    setPrevUser(user);
    if (open) {
      setLocalDisplayName(user?.preferences?.display_name || '');
      setLocalBio(user?.preferences?.bio || '');
      setActiveSection('profile');
    }
  }

  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if (e.key === 'Escape' && !isSaving) onClose();
    }
    if (open) {
      document.addEventListener('keydown', handleKey);
    }
    return () => document.removeEventListener('keydown', handleKey);
  }, [open, onClose, isSaving]);

  const handleDone = async () => {
    setIsSaving(true);
    try {
      if (user) {
        await updatePreferences({ 
          display_name: localDisplayName,
          bio: localBio
        });
      }
      onClose();
    } catch (e) {
      console.error(e);
    } finally {
      setIsSaving(false);
    }
  };

  if (!open) return null;

  return (
    // Backdrop
    <div
      className="fixed inset-0 z-50 flex items-center justify-center"
      style={{ background: 'rgba(0,0,0,0.7)' }}
      onClick={onClose}
    >
      {/* Panel */}
      <div
        className="relative flex overflow-hidden rounded-2xl shadow-2xl w-full"
        style={{
          maxWidth: '740px',
          height: '520px',
          background: 'var(--sidebar-bg)',
          border: '1px solid var(--border)',
        }}
        onClick={e => e.stopPropagation()}
      >
        {/* ── Left nav ──────────────────────────────── */}
        <div
          className="flex flex-col flex-shrink-0"
          style={{
            width: '200px',
            borderRight: '1px solid var(--border)',
            padding: '20px 8px',
            gap: '2px',
          }}
        >
          <p
            className="text-[13px] font-medium px-3 mb-2"
            style={{ color: 'var(--text-muted)' }}
          >
            Settings
          </p>

          {SECTIONS.map(s => (
            <button type="button"
              key={s.id}
              className={`settings-nav-item ${activeSection === s.id ? 'active' : ''}`}
              onClick={() => setActiveSection(s.id)}
            >
              <span className="opacity-60">{s.icon}</span>
              {s.label}
            </button>
          ))}
        </div>

        {/* ── Right content ──────────────────────────── */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Content area */}
          <div className="flex-1 overflow-y-auto p-7">
            {activeSection === 'profile' && (
              <ProfileSection 
                displayName={localDisplayName} 
                bio={localBio} 
                onChangeName={setLocalDisplayName} 
                onChangeBio={setLocalBio} 
              />
            )}
            {activeSection === 'appearance' && (
              <AppearanceSection
                tone={tone}
                onToneChange={onToneChange}
                muted={muted}
                onMuteToggle={onMuteToggle}
              />
            )}
            {activeSection === 'about' && <AboutSection />}
          </div>

          {/* Footer with close */}
          <div
            className="flex items-center justify-end px-7 py-4"
            style={{ borderTop: '1px solid var(--border)' }}
          >
            <button type="button"
              onClick={handleDone}
              disabled={isSaving}
              className="btn-primary min-w-[80px]"
            >
              {isSaving ? (
                <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                  <circle cx="12" cy="12" r="10" className="opacity-25" />
                  <path d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" className="opacity-75" />
                </svg>
              ) : 'Done'}
            </button>
          </div>
        </div>

        {/* Close button (top-right) */}
        <button type="button"
          onClick={onClose}
          className="absolute top-4 right-4 btn-icon w-7 h-7 rounded-lg"
          aria-label="Close settings"
        >
          <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M18 6L6 18M6 6l12 12" />
          </svg>
        </button>
      </div>
    </div>
  );
}
