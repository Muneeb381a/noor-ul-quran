import { useEffect, useState, useSyncExternalStore } from 'react';
import { getPrayerSettings, subscribePrayer } from '../services/prayer';

export const usePrayerSettings = () => useSyncExternalStore(subscribePrayer, getPrayerSettings);

// Re-renders on an interval so countdowns and the highlighted prayer stay current
export function useNow(interval = 30000) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), interval);
    return () => clearInterval(id);
  }, [interval]);
  return now;
}
