import { useState } from 'react';

interface Props { value: string; onChange: (n: string) => void; }

export default function NicknameInput({ value, onChange }: Props) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);

  function commit() {
    onChange(draft.trim());
    setEditing(false);
  }

  if (!editing) {
    return (
      <button type="button"
        onClick={() => { setDraft(value); setEditing(true); }}
        aria-label={value ? `Nickname: ${value}. Click to edit` : 'Add a nickname'}
        className="btn-icon h-8 px-2 rounded-lg flex items-center gap-1.5 text-xs"
        style={{ width: 'auto' }}
      >
        {value ? (
          <>
            <span
              className="w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold flex-shrink-0"
              style={{
                background: 'linear-gradient(135deg, rgba(16,185,129,0.35), rgba(5,150,105,0.2))',
                color: 'var(--accent-light)',
                border: '1px solid rgba(16,185,129,0.3)',
              }}
            >
              {value[0].toUpperCase()}
            </span>
            <span className="text-white/45 max-w-[72px] truncate">{value}</span>
          </>
        ) : (
          <span className="text-white/25 text-xs">+ naam</span>
        )}
      </button>
    );
  }

  return (
    <input
      autoFocus
      value={draft}
      onChange={e => setDraft(e.target.value)}
      onBlur={commit}
      onKeyDown={e => e.key === 'Enter' && commit()}
      maxLength={20}
      placeholder="Tera naam?"
      className="input-field text-xs h-8 px-3 w-28"
    />
  );
}
