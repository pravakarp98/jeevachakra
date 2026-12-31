'use client';

import React, { useEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react';

export const THEME_STORAGE_KEY = 'jeevachakra_theme_v1';

type ThemeMode = 'light' | 'dark';

function readActiveTheme(): ThemeMode {
  if (typeof document !== 'undefined' && document.documentElement.classList.contains('dark')) {
    return 'dark';
  }
  return 'light';
}

function applyTheme(mode: ThemeMode) {
  const isDark = mode === 'dark';
  document.documentElement.classList.toggle('dark', isDark);
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, mode);
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}

interface ThemeToggleProps {
  compact?: boolean;
  className?: string;
}

export function ThemeToggle({ compact = false, className = '' }: ThemeToggleProps) {
  const [mounted, setMounted] = useState(false);
  const [theme, setTheme] = useState<ThemeMode>('light');

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setTheme(readActiveTheme());
      setMounted(true);
    }, 0);

    const onStorage = (e: StorageEvent) => {
      if (e.key !== THEME_STORAGE_KEY) return;
      const next: ThemeMode = e.newValue === 'dark' ? 'dark' : 'light';
      document.documentElement.classList.toggle('dark', next === 'dark');
      setTheme(next);
    };

    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const onSystemChange = (e: MediaQueryListEvent) => {
      try {
        const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
        if (stored === 'light' || stored === 'dark') return;
      } catch {
        // Ignore storage read errors
      }
      const next: ThemeMode = e.matches ? 'dark' : 'light';
      document.documentElement.classList.toggle('dark', next === 'dark');
      setTheme(next);
    };

    window.addEventListener('storage', onStorage);
    media.addEventListener('change', onSystemChange);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('storage', onStorage);
      media.removeEventListener('change', onSystemChange);
    };
  }, []);

  const toggle = () => {
    const next: ThemeMode = readActiveTheme() === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    setTheme(next);
  };

  const isDark = mounted && theme === 'dark';
  const label = isDark ? 'Switch to light mode' : 'Switch to dark mode';

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={label}
      aria-pressed={isDark}
      title={label}
      className={`inline-flex items-center justify-center gap-1.5 rounded-full border border-[#e6e0d5] bg-white hover:bg-[#f5efe4] text-[#58524a] transition-colors cursor-pointer shrink-0 ${
        compact ? 'w-8 h-8' : 'px-2.5 py-1.5 text-xs font-medium'
      } ${className}`}
    >
      {mounted ? (
        isDark ? (
          <Sun className="w-3.5 h-3.5 text-[#a67f43]" />
        ) : (
          <Moon className="w-3.5 h-3.5 text-[#a67f43]" />
        )
      ) : (
        <Moon className="w-3.5 h-3.5 text-[#a67f43] opacity-70" />
      )}
      {!compact && (
        <span className="hidden lg:inline">{mounted ? (isDark ? 'Light' : 'Dark') : 'Theme'}</span>
      )}
    </button>
  );
}
