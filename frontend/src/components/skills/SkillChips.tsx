import type { SkillDomain, ToneMode } from '../../types';

const CHIP_PROMPTS: Record<ToneMode, Record<SkillDomain, string>> = {
  casual: {
    cooking: 'Chachu mujhe ek easy pasta recipe batao',
    coding:  'Chachu Python mein loop kaise likhte hain?',
    video:   'Chachu beginner ke liye video editing tips do',
    design:  'Chachu logo design ke liye kya tips hain?',
    study:   'Chachu padhai mein focus kaise karo?',
    finance: 'Chachu budget kaise banate hain?',
    general: 'Chachu mujhe ek happy song recommend karo',
  },
  ustaad: {
    cooking: 'Chachu mujhe step-by-step pasta recipe samjhao',
    coding:  'Chachu Python loops ka concept clearly explain karo',
    video:   'Chachu video editing ke fundamental concepts batao',
    design:  'Chachu logo design ke principles detail mein samjhao',
    study:   'Chachu effective study techniques batao',
    finance: 'Chachu personal finance ke basic principles samjhao',
    general: 'Chachu mujhe ek motivational song recommend karo',
  },
  sarcastic: {
    cooking: 'Pasta kaise banate hain, Chachu sahib?',
    coding:  'Chachu, Python loop bhi nahi aata mujhe',
    video:   'Chachu, video editing ka toh pata hi nahi mujhe',
    design:  'Logo design mein koi madad karoge ya nahi?',
    study:   'Padhai mein mann nahi lagta, kuch karo Chachu',
    finance: 'Paise kharch toh ho rahe hain, savings kaise karein Chachu?',
    general: 'Chachu koi acha sa gaana suggest karo',
  },
  professional: {
    cooking: 'Can you share a simple pasta recipe?',
    coding:  'How do I write a loop in Python?',
    video:   'What are some beginner video editing tips?',
    design:  'What are the key principles of logo design?',
    study:   'How can I improve my focus while studying?',
    finance: 'How do I create a personal budget?',
    general: 'Can you recommend a good song for me?',
  },
};


const CHIPS: { domain: SkillDomain; label: string; icon: string }[] = [
  { domain: 'cooking', label: 'Cooking', icon: '🍳' },
  { domain: 'coding',  label: 'Coding',  icon: '💻' },
  { domain: 'video',   label: 'Video',   icon: '🎬' },
  { domain: 'design',  label: 'Design',  icon: '🎨' },
  { domain: 'study',   label: 'Study',   icon: '📚' },
  { domain: 'finance', label: 'Finance', icon: '💵' },
  { domain: 'general', label: 'Gaana',   icon: '🎵' },
];


interface Props {
  onSelect: (prompt: string) => void;
  tone: ToneMode;
}

export default function SkillChips({ onSelect, tone }: Props) {
  return (
    <div
      className="relative z-10 flex items-center gap-2 px-4 py-2.5 overflow-x-auto no-scrollbar"
      style={{ borderBottom: '1px solid rgba(16,185,129,0.06)' }}
    >
      {CHIPS.map(c => (
        <button type="button"
          key={c.domain}
          onClick={() => onSelect(CHIP_PROMPTS[tone][c.domain])}
          className="skill-chip"
          aria-label={`${c.label}: ${CHIP_PROMPTS[tone][c.domain]}`}
        >
          <span aria-hidden="true">{c.icon}</span>
          <span>{c.label}</span>
        </button>
      ))}
    </div>
  );
}
