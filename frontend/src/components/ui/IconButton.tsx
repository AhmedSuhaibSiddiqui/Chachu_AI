/**
 * IconButton — Reusable icon button with consistent hover/active states.
 * Used throughout the app wherever a borderless icon button is needed.
 */
import type { ButtonHTMLAttributes, ReactNode } from 'react';

interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Icon content (SVG element or any ReactNode) */
  children: ReactNode;
  /** Button size in px. Defaults to 32. */
  size?: number;
  /** Border radius. Defaults to 8. */
  radius?: number;
  /** Use orange accent color on hover instead of white. */
  accent?: boolean;
  /** Optional tooltip (title attribute) */
  tooltip?: string;
}

export default function IconButton({
  children,
  size = 32,
  radius = 8,
  accent = false,
  tooltip,
  className = '',
  style,
  ...rest
}: IconButtonProps) {
  return (
    <button type="button"
      title={tooltip}
      className={`
        inline-flex items-center justify-center flex-shrink-0
        transition-colors duration-150 cursor-pointer
        disabled:opacity-30 disabled:cursor-not-allowed
        ${accent
          ? 'text-orange-400/60 hover:text-orange-400 hover:bg-orange-500/10'
          : 'text-white/35 hover:text-white/80 hover:bg-white/6'
        }
        ${className}
      `}
      style={{
        width: size,
        height: size,
        borderRadius: radius,
        background: 'transparent',
        border: 'none',
        padding: 0,
        ...style,
      }}
      {...rest}
    >
      {children}
    </button>
  );
}
