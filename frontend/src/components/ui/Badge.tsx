import type { ReactNode } from 'react';

type BadgeVariant = 'orange' | 'amber' | 'surface';

interface BadgeProps {
  children: ReactNode;
  variant?: BadgeVariant;
  dot?: boolean;
  className?: string;
}

const VARIANT_CLASS: Record<BadgeVariant, string> = {
  orange:  'badge badge-orange',
  amber:   'badge badge-amber',
  surface: 'badge badge-surface',
};

export default function Badge({ children, variant = 'surface', dot, className = '' }: BadgeProps) {
  return (
    <span className={`${VARIANT_CLASS[variant]} ${className}`}>
      {dot && (
        <span
          className="w-1.5 h-1.5 rounded-full flex-shrink-0"
          style={{
            background: variant === 'orange' ? 'var(--accent)' : variant === 'amber' ? '#f59e0b' : 'rgba(255,255,255,0.4)',
          }}
        />
      )}
      {children}
    </span>
  );
}
