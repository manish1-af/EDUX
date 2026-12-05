import { Palette, Moon, Sun } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { THEME_PRESETS, useTheme } from '../theme';

interface ThemeSwitcherPillProps {
  compact?: boolean;
}

export function ThemeSwitcherPill({ compact = false }: ThemeSwitcherPillProps) {
  const { isDark, toggleTheme, preset, setPreset } = useTheme();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [open]);

  const activeMeta = THEME_PRESETS.find((item) => item.id === preset) || THEME_PRESETS[0];

  return (
    <div ref={containerRef} className="theme-switcher-group">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label="Choose theme palette"
        aria-expanded={open}
        className="clay-pill theme-palette-btn transition hover:scale-[1.02]"
        style={{ color: 'var(--theme-text-primary)' }}
      >
        <span
          className="h-3 w-3 shrink-0 rounded-full ring-2 ring-white/80"
          style={{ background: activeMeta.swatch }}
        />
        {!compact && <span className="hidden sm:inline">{activeMeta.label}</span>}
        <Palette className="h-3.5 w-3.5 shrink-0 opacity-75" />
      </button>

      <button
        type="button"
        onClick={toggleTheme}
        aria-label={`Switch to ${isDark ? 'light' : 'dark'} mode`}
        className="clay-pill theme-mode-btn transition hover:scale-[1.03]"
        style={{ color: 'var(--theme-text-primary)' }}
      >
        {isDark ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4" style={{ color: 'var(--brand-primary)' }} />}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.96 }}
            transition={{ duration: 0.18 }}
            className="clay-card theme-dropdown-menu"
          >
            <p className="theme-dropdown-title">
              Official Themes
            </p>
            <div className="theme-dropdown-list">
              {THEME_PRESETS.map((item) => {
                const isSelected = item.id === preset;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setPreset(item.id);
                      setOpen(false);
                    }}
                    className={`theme-dropdown-item ${isSelected ? 'theme-dropdown-item--active' : ''}`}
                    style={{ color: 'var(--theme-text-primary)' }}
                  >
                    <span
                      className="theme-dropdown-swatch"
                      style={{ background: `linear-gradient(135deg, ${item.swatch}, ${item.accent})` }}
                    />
                    <span className="flex-1 truncate">{item.label}</span>
                    {isSelected && (
                      <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: item.swatch }} />
                    )}
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
