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
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#131c19' : '#ffffff');
  }, [theme]);

  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    localStorage.setItem('nq_theme', next);
    setChoice(next);
  };

  return <ThemeContext.Provider value={{ theme, toggleTheme }}>{children}</ThemeContext.Provider>;
}

export const useTheme = () => useContext(ThemeContext);
