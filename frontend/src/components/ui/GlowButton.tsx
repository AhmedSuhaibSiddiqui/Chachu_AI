import type { ReactNode } from 'react';

interface GlowButtonProps {
  children: ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  fullWidth?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  type?: 'button' | 'submit';
  ariaLabel?: string;
}

const SIZE = {
  sm:  'px-4 py-2 text-xs rounded-lg gap-1.5',
  md:  'px-5 py-2.5 text-sm rounded-xl gap-2',
  lg:  'px-7 py-3 text-base rounded-xl gap-2.5',
};

export default function GlowButton({
  children,
  onClick,
  disabled,
  fullWidth,
  size = 'md',
  className = '',
  type = 'button',
  ariaLabel,
}: GlowButtonProps) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      aria-label={ariaLabel}
      className={`btn-primary font-semibold ${SIZE[size]} ${fullWidth ? 'w-full' : ''} ${className}`}
    >
      {children}
    </button>
  );
}
