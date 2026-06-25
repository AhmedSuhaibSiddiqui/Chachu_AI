export interface ThemePreset {
  id: string;
  name: string;
  color: string;
  colors: {
    accent: string;
    accentLight: string;
    accentDim: string;
    accentDeep: string;
    accentGlow: string;
    borderAccent: string;
  };
}

export const THEMES: ThemePreset[] = [
  {
    id: 'emerald',
    name: 'Emerald (Default)',
    color: '#10B981',
    colors: {
      accent: '#10B981',
      accentLight: '#34D399',
      accentDim: '#059669',
      accentDeep: '#047857',
      accentGlow: 'rgba(16, 185, 129, 0.1)',
      borderAccent: 'rgba(16, 185, 129, 0.3)',
    }
  },
  {
    id: 'pink',
    name: 'Neon Pink (Rizz Mode)',
    color: '#FF007F',
    colors: {
      accent: '#FF007F',
      accentLight: '#FF66B2',
      accentDim: '#CC0066',
      accentDeep: '#99004C',
      accentGlow: 'rgba(255, 0, 127, 0.1)',
      borderAccent: 'rgba(255, 0, 127, 0.3)',
    }
  },
  {
    id: 'green',
    name: 'Toxic Green (Coding Mode)',
    color: '#39FF14',
    colors: {
      accent: '#39FF14',
      accentLight: '#7FFF00',
      accentDim: '#2EBE0E',
      accentDeep: '#1E800A',
      accentGlow: 'rgba(57, 255, 20, 0.1)',
      borderAccent: 'rgba(57, 255, 20, 0.3)',
    }
  },
  {
    id: 'amber',
    name: 'Synthwave Amber',
    color: '#FFBF00',
    colors: {
      accent: '#FFBF00',
      accentLight: '#FFD700',
      accentDim: '#D49B00',
      accentDeep: '#A37700',
      accentGlow: 'rgba(255, 191, 0, 0.1)',
      borderAccent: 'rgba(255, 191, 0, 0.3)',
    }
  },
  {
    id: 'blue',
    name: 'Deep Space Blue',
    color: '#00E5FF',
    colors: {
      accent: '#00E5FF',
      accentLight: '#66F2FF',
      accentDim: '#00B8CC',
      accentDeep: '#008A99',
      accentGlow: 'rgba(0, 229, 255, 0.1)',
      borderAccent: 'rgba(0, 229, 255, 0.3)',
    }
  }
];

export function applyTheme(themeId: string) {
  const preset = THEMES.find(t => t.id === themeId) || THEMES[0];
  const root = document.documentElement;
  root.style.setProperty('--accent', preset.colors.accent);
  root.style.setProperty('--accent-light', preset.colors.accentLight);
  root.style.setProperty('--accent-dim', preset.colors.accentDim);
  root.style.setProperty('--accent-deep', preset.colors.accentDeep);
  root.style.setProperty('--accent-glow', preset.colors.accentGlow);
  root.style.setProperty('--border-accent', preset.colors.borderAccent);
  localStorage.setItem('active_theme', themeId);
}
