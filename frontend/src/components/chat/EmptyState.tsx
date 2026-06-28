import ChatInput from './ChatInput';

interface QuickPrompt {
  label:  string;
  prompt: string;
  icon:   React.ReactNode;
}

// ── Icons ─────────────────────────────────────────────────────────

function PenIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 20h9" />
      <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
    </svg>
  );
}



function CodeIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="16 18 22 12 16 6" />
      <polyline points="8 6 2 12 8 18" />
    </svg>
  );
}

function CoffeeIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M18 8h1a4 4 0 0 1 0 8h-1" />
      <path d="M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z" />
      <line x1="6" y1="1" x2="6" y2="4" />
      <line x1="10" y1="1" x2="10" y2="4" />
      <line x1="14" y1="1" x2="14" y2="4" />
    </svg>
  );
}

function MusicIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 18V5l12-2v13" />
      <circle cx="6" cy="18" r="3" />
      <circle cx="18" cy="16" r="3" />
    </svg>
  );
}

function ChefIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 12h18M3 12a9 9 0 0 0 18 0M7 8h10M12 2v3" />
    </svg>
  );
}

function FilmIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="2" width="20" height="20" rx="2" ry="2" />
      <line x1="7" y1="2" x2="7" y2="22" />
      <line x1="17" y1="2" x2="17" y2="22" />
      <line x1="2" y1="12" x2="22" y2="12" />
    </svg>
  );
}

function PaletteIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 22C17.52 22 22 17.52 22 12C22 6.48 17.52 2 12 2C6.48 2 2 6.48 2 12C2 17.52 6.48 22 12 22Z" />
      <circle cx="7.5" cy="10.5" r="1.5" fill="currentColor" />
      <circle cx="11.5" cy="7.5" r="1.5" fill="currentColor" />
      <circle cx="16.5" cy="9.5" r="1.5" fill="currentColor" />
      <circle cx="15.5" cy="14.5" r="1.5" fill="currentColor" />
    </svg>
  );
}

function SparklesIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 3v3M12 18v3M4.22 4.22l2.12 2.12M17.66 17.66l2.12 2.12M3 12h3M18 12h3M4.22 19.78l2.12-2.12M17.66 6.34l2.12-2.12" />
    </svg>
  );
}

import { IdleIcon } from '../ui/AnimatedIcons';
import type { ToneMode } from '../../types';
import { motion, Variants } from 'framer-motion';

// ── Main Component ────────────────────────────────────────────────

const QUICK_PROMPTS: QuickPrompt[] = [
  { label: 'Write Email',     prompt: 'Help me draft a professional email to my project team.', icon: <PenIcon /> },
  { label: 'Study Quiz',      prompt: 'Mujhse general knowledge ka ek MCQ Quiz lo explanations ke sath!', icon: <SparklesIcon /> },
  { label: 'Desi Recipe',     prompt: 'Chachu, Chicken Biryani banane ki recipe batayein.', icon: <ChefIcon /> },
  { label: 'Python Script',   prompt: 'Help me write a Python script to search text in files.', icon: <CodeIcon /> },
  { label: 'Vibey Music',     prompt: 'Chachu, koi relaxed lofi song recommendation do.', icon: <MusicIcon /> },
  { label: 'Video Guide',     prompt: 'Premiere Pro mein smooth zoom-in transition bananay ka tarika batayein.', icon: <FilmIcon /> },
  { label: 'UI/UX Design',    prompt: 'B2B SaaS application dashboard ke liye UI layout options suggestions do.', icon: <PaletteIcon /> },
  { label: 'Focus Tips',      prompt: 'Chai & Focus ke Pomodoro timer ke liye suggestions share karein.', icon: <CoffeeIcon /> },
];

interface EmptyStateProps {
  nickname: string;
  tone?:    ToneMode;
  onSend:   (text: string, imageData?: string, fileData?: string, fileName?: string) => void;
  loading:  boolean;
  onStop?:  () => void;
  value?:   string;
  onChange?: (val: string) => void;
}

export default function EmptyState({ nickname, onSend, loading, onStop, value, onChange }: EmptyStateProps) {
  
  const getGreeting = () => {
    const hour = new Date().getHours();
    const nameStr = nickname ? `, ${nickname}` : '';
    
    if (hour >= 5 && hour < 12) {
      return `Good morning${nameStr}`;
    } else if (hour >= 12 && hour < 17) {
      return `Good afternoon${nameStr}`;
    } else if (hour >= 17 && hour < 22) {
      return `Good evening${nameStr}`;
    } else {
      return `Welcome back nightowl${nickname ? ` ${nickname}` : ''}`;
    }
  };

  const containerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: { 
      opacity: 1,
      transition: { staggerChildren: 0.15, delayChildren: 0.1 }
    }
  };

  const itemVariants: Variants = {
    hidden: { y: 20, opacity: 0 },
    visible: { y: 0, opacity: 1, transition: { type: 'spring', stiffness: 300, damping: 24 } }
  };

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="flex flex-col items-center justify-center h-full px-6"
      style={{ paddingBottom: '8vh' }}
    >
      {/* ── Hero section ─────────────────────────────────── */}
      <motion.div variants={itemVariants} className="flex items-center justify-center gap-4 mb-10 text-center">
        <div className="w-16 h-16 opacity-90 drop-shadow-lg flex-shrink-0">
          <IdleIcon />
        </div>
        <h1
          style={{
            fontSize:      40,
            fontWeight:    400,
            letterSpacing: '-0.03em',
            color:         'var(--text-primary)',
            margin:        0,
            fontFamily:    "'Inter', system-ui, sans-serif",
          }}
        >
          {getGreeting()}
        </h1>
      </motion.div>

      {/* ── Input card ───────────────────────────────────── */}
      <motion.div variants={itemVariants} className="w-full max-w-2xl mx-auto drop-shadow-2xl">
        <ChatInput
          onSend={(text, imageData, fileData, fileName) => onSend(text, imageData, fileData, fileName)}
          loading={loading}
          onStop={onStop}
          value={value}
          onChange={onChange}
          variant="centered"
        />
      </motion.div>

      {/* ── Quick action chips ────────────────────────────── */}
      <motion.div
        variants={itemVariants}
        style={{
          display:        'flex',
          flexWrap:       'wrap',
          gap:            12,
          justifyContent: 'center',
          marginTop:      20,
          maxWidth:       720,
        }}
      >
        {QUICK_PROMPTS.map(q => (
          <button type="button"
            key={q.label}
            onClick={() => !loading && onSend(q.prompt)}
            disabled={loading}
            style={{
              display:       'inline-flex',
              alignItems:    'center',
              gap:           8,
              padding:       '8px 16px',
              borderRadius:  8,
              fontSize:      13,
              fontWeight:    500,
              cursor:        loading ? 'not-allowed' : 'pointer',
              background:    'rgba(255,255,255,0.03)',
              border:        '1px solid rgba(255,255,255,0.06)',
              color:         'var(--text-primary)',
              transition:    'background 0.15s ease, border-color 0.15s ease',
              fontFamily:    "'Inter', system-ui, sans-serif",
            }}
            onMouseEnter={e => {
              const el = e.currentTarget;
              el.style.background   = 'rgba(255,255,255,0.08)';
              el.style.borderColor  = 'rgba(255,255,255,0.12)';
            }}
            onMouseLeave={e => {
              const el = e.currentTarget;
              el.style.background   = 'rgba(255,255,255,0.03)';
              el.style.borderColor  = 'rgba(255,255,255,0.06)';
            }}
          >
            <span style={{ color: 'var(--text-muted)' }}>{q.icon}</span>
            {q.label}
          </button>
        ))}
      </motion.div>
    </motion.div>
  );
}
