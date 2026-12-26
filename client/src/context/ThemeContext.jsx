/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useEffect, useState, useSyncExternalStore } from 'react';
import { setSystemBars } from '../services/platform';

const ThemeContext = createContext(null);
const query = '(prefers-color-scheme: dark)';
const subscribe = (callback) => {
  const media = window.matchMedia(query);
  media.addEventListener('change', callback);
  return () => media.removeEventListener('change', callback);
};

export function ThemeProvider({ children }) {
  // null = follow the device
  const [choice, setChoice] = useState(() => localStorage.getItem('nq_theme'));
  const systemDark = useSyncExternalStore(subscribe, () => window.matchMedia(query).matches);
  const theme = choice || (systemDark ? 'dark' : 'light');

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    setSystemBars(theme);
  }, [theme]);

  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    localStorage.setItem('nq_theme', next);
    setChoice(next);
  };

  // 'light' | 'dark' | null (follow the device)
  const setTheme = (next) => {
    if (next) localStorage.setItem('nq_theme', next); else localStorage.removeItem('nq_theme');
    setChoice(next);
  };

  return <ThemeContext.Provider value={{ theme, choice, toggleTheme, setTheme }}>{children}</ThemeContext.Provider>;
}

export const useTheme = () => useContext(ThemeContext);
