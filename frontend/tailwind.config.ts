import type { Config } from 'tailwindcss'

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['"Plus Jakarta Sans"', 'Inter', 'sans-serif'],
        mono: ['"JetBrains Mono"', '"Fira Code"', 'monospace'],
      },
      colors: {
        accent: {
          DEFAULT: 'var(--accent)',
          light: 'var(--accent-light)',
          warm: 'var(--accent-dim)',
          dim: 'var(--accent-dim)',
          deep: 'var(--accent-deep)',
          glow: 'var(--accent-glow)',
        },
        surface: {
          DEFAULT: '#080603',
          raised: '#120c04',
          overlay: '#1c1208',
          card: '#100a03',
          border: 'var(--border-accent)',
          'border-strong': 'var(--border-accent)',
        },
        muted: {
          DEFAULT: 'var(--accent-deep)',
          light: 'var(--accent-dim)',
        },
      },
      backgroundImage: {
        'gradient-brand': 'linear-gradient(135deg, var(--accent) 0%, var(--accent-light) 100%)',
        'gradient-message': 'linear-gradient(135deg, var(--accent-dim) 0%, var(--accent-deep) 100%)',
        'gradient-glow': 'radial-gradient(ellipse at center, var(--accent-glow) 0%, transparent 70%)',
        'gradient-amber': 'linear-gradient(135deg, var(--accent-light) 0%, var(--accent) 100%)',
        'gradient-subtle': 'linear-gradient(135deg, var(--accent-glow) 0%, transparent 100%)',
      },
      boxShadow: {
        glow: '0 0 20px var(--border-accent), 0 0 60px var(--accent-glow)',
        'glow-sm': '0 0 10px var(--border-accent)',
        'glow-lg': '0 0 40px var(--border-accent), 0 0 100px var(--accent-glow)',
        'glow-amber': '0 0 16px var(--border-accent)',
        'glow-btn': '0 4px 20px var(--border-accent), inset 0 1px 0 rgba(255,255,255,0.12)',
        card: '0 4px 24px rgba(0,0,0,0.7), 0 1px 4px rgba(0,0,0,0.5)',
        'inner-top': 'inset 0 1px 0 var(--border-accent)',
      },
      animation: {
        'fade-in': 'fadeIn 0.25s ease-out',
        'slide-up': 'slideUp 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
        'scale-in': 'scaleIn 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
        'pulse-dot': 'pulseDot 1.4s ease-in-out infinite',
        'glow-pulse': 'glowPulse 4s ease-in-out infinite',
        'marquee': 'marquee 30s linear infinite',
        'marquee-reverse': 'marqueeReverse 36s linear infinite',
        'float': 'float 10s ease-in-out infinite',
        'float-slow': 'floatSlow 15s ease-in-out infinite',
        'float-alt': 'float 8s ease-in-out infinite',
        'grid-glow': 'gridGlow 6s ease-in-out infinite',
        'shimmer': 'shimmer 1.5s infinite linear',
      },
      keyframes: {
        shimmer: {
          '100%': { transform: 'translateX(100%)' },
        },
        fadeIn: {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
        slideUp: {
          from: { opacity: '0', transform: 'translateY(12px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        scaleIn: {
          from: { opacity: '0', transform: 'scale(0.93)' },
          to: { opacity: '1', transform: 'scale(1)' },
        },
        pulseDot: {
          '0%, 80%, 100%': { transform: 'scale(0.45)', opacity: '0.25' },
          '40%': { transform: 'scale(1)', opacity: '1' },
        },
        glowPulse: {
          '0%, 100%': { opacity: '0.35' },
          '50%': { opacity: '0.8' },
        },
        marquee: {
          from: { transform: 'translateX(0)' },
          to: { transform: 'translateX(-50%)' },
        },
        marqueeReverse: {
          from: { transform: 'translateX(-50%)' },
          to: { transform: 'translateX(0)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-22px)' },
        },
        floatSlow: {
          '0%, 100%': { transform: 'translateY(0px) translateX(0px)' },
          '33%': { transform: 'translateY(-18px) translateX(12px)' },
          '66%': { transform: 'translateY(-10px) translateX(-8px)' },
        },
        gridGlow: {
          '0%, 100%': { opacity: '0.25' },
          '50%': { opacity: '0.55' },
        },
      },
    },
  },
  plugins: [],
} satisfies Config
