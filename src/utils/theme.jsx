import { createContext, useContext, useState, useEffect, useCallback } from 'react';

const ThemeContext = createContext(null);
const THEME_KEY = 'servo_theme';

function getSystemTheme() {
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function getStoredTheme() {
  try {
    return localStorage.getItem(THEME_KEY) || 'system';
  } catch {
    return 'system';
  }
}

export function ThemeProvider({ children }) {
  const [mode, setMode] = useState(getStoredTheme); // 'light' | 'dark' | 'system'
  const [resolved, setResolved] = useState(() => {
    const stored = getStoredTheme();
    return stored === 'system' ? getSystemTheme() : stored;
  });

  // Apply theme to document
  useEffect(() => {
    const apply = (theme) => {
      document.documentElement.setAttribute('data-theme', theme);
      setResolved(theme);
    };

    if (mode === 'system') {
      apply(getSystemTheme());
      const mq = window.matchMedia('(prefers-color-scheme: dark)');
      const handler = (e) => apply(e.matches ? 'dark' : 'light');
      mq.addEventListener('change', handler);
      return () => mq.removeEventListener('change', handler);
    } else {
      apply(mode);
    }
  }, [mode]);

  // Persist to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(THEME_KEY, mode);
    } catch {}
  }, [mode]);

  const setTheme = useCallback((newMode) => {
    setMode(newMode);
  }, []);

  return (
    <ThemeContext.Provider value={{ mode, resolved, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider');
  return ctx;
}
