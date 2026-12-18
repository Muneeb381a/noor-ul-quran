import { upcomingEvents, hijriOffset, addDays, atNoon } from '../utils/hijri';

// Reminders for Islamic events: a week before, the day before and on the day, at 9 in the morning
const KEY = 'nq_event_reminders';
const listeners = new Set();
let cache = null;

export function getEventSettings() {
  if (cache) return cache;
  try { cache = { enabled: false, ...JSON.parse(localStorage.getItem(KEY)) }; } catch { cache = { enabled: false }; }
  return cache;
}
export function saveEventSettings(changes) {
  cache = { ...getEventSettings(), ...changes };
  localStorage.setItem(KEY, JSON.stringify(cache));
  listeners.forEach((listener) => listener());
}
export const subscribeEvents = (listener) => { listeners.add(listener); return () => listeners.delete(listener); };

// 'seven' | 'tomorrow' | 'today' with the moment each one fires
const STEPS = [['seven', -7], ['tomorrow', -1], ['today', 0]];

export function eventAlerts(now = new Date()) {
  const alerts = [];
  upcomingEvents(hijriOffset()).sort((a, b) => a.inDays - b.inDays).slice(0, 8).forEach((event, i) => {
    STEPS.forEach(([kind, shift], k) => {
      const at = addDays(atNoon(event.date), shift);
      at.setHours(9, 0, 0, 0);
      if (at > now) alerts.push({ id: 4000 + i * 3 + k, at, kind, label: event.label });
    });
  });
  return alerts.sort((a, b) => a.at - b.at);
}

// The text of a reminder or of the ticker: kind is 'seven', 'tomorrow', 'today' or a number of days
export function eventText(t, label, days) {
  const event = t(label);
  if (days === 0 || days === 'today') return t('{{event}} is today', { event });
  if (days === 1 || days === 'tomorrow') return t('{{event}} is tomorrow', { event });
  return t('{{event}} · {{n}} days left', { event, n: days === 'seven' ? 7 : days });
}
