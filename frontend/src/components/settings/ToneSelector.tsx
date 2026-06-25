import type { ToneMode } from '../../types';

const TONES: { value: ToneMode; label: string }[] = [
  { value: 'casual',       label: 'Casual Dost' },
  { value: 'ustaad',       label: 'Ustaad Mode' },
  { value: 'sarcastic',    label: 'Sarcastic Yaar' },
  { value: 'professional', label: 'Professional' },
];

interface Props { value: ToneMode; onChange: (t: ToneMode) => void; }

export default function ToneSelector({ value, onChange }: Props) {
  return (
    <select
      value={value}
      onChange={e => onChange(e.target.value as ToneMode)}
      aria-label="Select tone mode"
      className="input-field text-xs h-8 px-3 cursor-pointer"
    >
      {TONES.map(t => (
        <option key={t.value} value={t.value}>{t.label}</option>
      ))}
    </select>
  );
}
