import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

export type Theme = 'light' | 'dark';
export type ThemePreset = 'emerald-scholar' | 'royal-indigo' | 'warm-terracotta' | 'sapphire-crest';

export interface ThemePresetMeta {
  id: ThemePreset;
  label: string;
  swatch: string;
  accent: string;
}

export const THEME_PRESETS: ThemePresetMeta[] = [
  { id: 'emerald-scholar', label: 'Emerald Mint', swatch: '#114b38', accent: '#05b67a' },
  { id: 'royal-indigo', label: 'Royal Indigo', swatch: '#3730a3', accent: '#6366f1' },
  { id: 'warm-terracotta', label: 'Crimson Crest', swatch: '#9f1d0e', accent: '#d97706' },
  { id: 'sapphire-crest', label: 'Sapphire Sky', swatch: '#1d4ed8', accent: '#0284c7' },
];

type ThemeContextValue = {
  theme: Theme;
  isDark: boolean;
  preset: ThemePreset;
  toggleTheme: () => void;
  setTheme: (theme: Theme) => void;
  setPreset: (preset: ThemePreset) => void;
};

const THEME_STORAGE_KEY = 'edutech-theme';
const PRESET_STORAGE_KEY = 'edutech-theme-preset-v2';
const ENABLE_THEME_TOGGLE = true;

const ThemeContext = createContext<ThemeContextValue | null>(null);

function getInitialTheme(): Theme {
  if (!ENABLE_THEME_TOGGLE || typeof window === 'undefined') {
    return 'light';
  }
  const storedTheme = window.localStorage.getItem(THEME_STORAGE_KEY);
  if (storedTheme === 'light' || storedTheme === 'dark') {
    return storedTheme;
  }
  return 'light';
}

function getInitialPreset(): ThemePreset {
  if (typeof window === 'undefined') {
    return 'emerald-scholar';
  }
  const stored = window.localStorage.getItem(PRESET_STORAGE_KEY) as ThemePreset | null;
  if (stored && THEME_PRESETS.some((item) => item.id === stored)) {
    return stored;
  }
  return 'emerald-scholar';
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>(() => getInitialTheme());
  const [preset, setPresetState] = useState<ThemePreset>(() => getInitialPreset());

  const resolvedTheme: Theme = ENABLE_THEME_TOGGLE ? theme : 'light';

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('theme-dark', resolvedTheme === 'dark');
    root.setAttribute('data-theme', resolvedTheme);
    root.setAttribute('data-theme-preset', preset);
    window.localStorage.setItem(THEME_STORAGE_KEY, resolvedTheme);
    window.localStorage.setItem(PRESET_STORAGE_KEY, preset);
  }, [resolvedTheme, preset]);

  const applyTheme = (nextTheme: Theme) => {
    setTheme(ENABLE_THEME_TOGGLE ? nextTheme : 'light');
  };

  const applyPreset = (nextPreset: ThemePreset) => {
    if (THEME_PRESETS.some((item) => item.id === nextPreset)) {
      setPresetState(nextPreset);
    }
  };

  const value = useMemo<ThemeContextValue>(() => ({
    theme: resolvedTheme,
    isDark: resolvedTheme === 'dark',
    preset,
    toggleTheme: () => setTheme((current) => (ENABLE_THEME_TOGGLE ? (current === 'dark' ? 'light' : 'dark') : 'light')),
    setTheme: applyTheme,
    setPreset: applyPreset,
  }), [resolvedTheme, preset]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const context = useContext(ThemeContext);

  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }

  return context;
}
