/**
 * Toggle — Reusable pill toggle switch.
 * Matches Claude's clean settings toggle style.
 */
interface ToggleProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: string;
  disabled?: boolean;
}

export default function Toggle({ checked, onChange, label, disabled = false }: ToggleProps) {
  return (
    <button type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className="relative flex-shrink-0 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500/50"
      style={{
        width: 44,
        height: 24,
        borderRadius: 99,
        background: checked
          ? 'linear-gradient(135deg, var(--accent), var(--accent-dim))'
          : 'rgba(255,255,255,0.1)',
        boxShadow: checked ? '0 2px 8px rgba(16,185,129,0.35)' : 'none',
        border: 'none',
        cursor: disabled ? 'not-allowed' : 'pointer',
        opacity: disabled ? 0.4 : 1,
      }}
    >
      <span
        className="absolute top-[4px] w-4 h-4 rounded-full bg-white shadow-md"
        style={{
          left: checked ? '24px' : '4px',
          transition: 'left 0.18s cubic-bezier(0.34, 1.56, 0.64, 1)',
        }}
      />
    </button>
  );
}
