/**
 * MoodBadge — Small colorful pill showing the detected conversation mood.
 * Shown under bot messages when a mood is detected.
 */
import { Smile, Heart, Star, Zap, Coffee, Music2, Flame, Laugh, MessageSquare } from 'lucide-react';
import type { ComponentType } from 'react';

export type Mood =
  | 'happy' | 'sad' | 'romantic' | 'motivational'
  | 'chill'  | 'nostalgic' | 'party' | 'funny' | 'neutral';

interface MoodConfig {
  icon:  ComponentType<{ className?: string; style?: React.CSSProperties }>;
  label: string;
  color: string;
}

const MOOD_CONFIG: Record<Mood, MoodConfig> = {
  happy:        { icon: Smile,         label: 'Happy',       color: '#facc15' },
  sad:          { icon: Heart,         label: 'Sad',         color: '#fb7185' },
  romantic:     { icon: Star,          label: 'Romantic',    color: '#f472b6' },
  motivational: { icon: Zap,           label: 'Motivated',   color: 'var(--accent-light)' },
  chill:        { icon: Coffee,        label: 'Chill',       color: '#67e8f9' },
  nostalgic:    { icon: Music2,        label: 'Nostalgic',   color: '#a78bfa' },
  party:        { icon: Flame,         label: 'Party',       color: 'var(--accent)' },
  funny:        { icon: Laugh,         label: 'Funny',       color: '#34d399' },
  neutral:      { icon: MessageSquare, label: 'Neutral',     color: '#94a3b8' },
};

interface MoodBadgeProps {
  mood: Mood;
}

export default function MoodBadge({ mood }: MoodBadgeProps) {
  const cfg = MOOD_CONFIG[mood];
  if (!cfg) return null;

  const Icon = cfg.icon;

  return (
    <span
      className="inline-flex items-center gap-1 text-[10px] font-medium rounded-full px-2 py-0.5 leading-none"
      style={{
        background: `${cfg.color}18`,
        border:     `1px solid ${cfg.color}35`,
        color:      cfg.color,
      }}
    >
      <Icon className="w-3 h-3" style={{ color: cfg.color }} />
      {cfg.label}
    </span>
  );
}
