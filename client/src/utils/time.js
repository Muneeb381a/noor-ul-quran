import { locale } from './dateHelpers';

export const formatTime = (date, tz) => date.toLocaleTimeString(locale(), { hour: 'numeric', minute: '2-digit', timeZone: tz });

export function timeLeft(date, now) {
  const minutes = Math.max(0, Math.ceil((date - now) / 60000));
  return { h: Math.floor(minutes / 60), m: minutes % 60 };
}
