import { toHijri, addDays, atNoon, hijriMonthDays, hijriOffset } from '../utils/hijri';
import { timesFor } from './prayer';

// Where we are in Ramadan, the reader's fasts, and the sehri and iftar reminders.
const DAY = 86400000;

// phase: 'before' (days until it starts), 'during' (which day) or 'eid' (the first days of Shawwal)
export function ramadanInfo(now = new Date(), offset = hijriOffset()) {
  const noon = atNoon(now);
  const today = toHijri(noon, offset);
  if (today.month === 9) {
    const start = addDays(noon, -(today.day - 1));
    return { phase: 'during', day: today.day, year: today.year, start, length: hijriMonthDays(noon, offset).length };
  }
  if (today.month === 10 && today.day <= 3) return { phase: 'eid', day: today.day, year: today.year };
  for (let i = 1; i < 400; i++) {
    const date = addDays(noon, i);
    const h = toHijri(date, offset);
    if (h.month === 9 && h.day === 1) return { phase: 'before', daysUntil: i, start: date, year: h.year };
  }
  return { phase: 'before', daysUntil: null, start: null, year: today.year };
}

// Sehri ends at Fajr and iftar is at Maghrib, with the reader's own adjustments
export function fastingTimes(settings, date = new Date()) {
  if (!settings.place) return null;
  const times = timesFor(settings, date);
  return { sehri: times.fajr, iftar: times.maghrib };
}

// The next thing to count down to: sehri ends, then iftar, then tomorrow's sehri
export function nextFastingEvent(settings, now = new Date()) {
  for (const offset of [0, 1]) {
    const t = fastingTimes(settings, new Date(now.getTime() + offset * DAY));
    if (!t) return null;
    if (t.sehri > now) return { kind: 'sehri', time: t.sehri };
    if (t.iftar > now) return { kind: 'iftar', time: t.iftar };
  }
  return null;
}

// Night number (of the lunar month) that the coming or current night belongs to
export function tonightNumber(settings, now = new Date(), offset = hijriOffset()) {
  const day = toHijri(atNoon(now), offset).day;
  const t = fastingTimes(settings, now);
  // before Fajr it is still last evening's night
  return t && now < t.sehri ? day : day + 1;
}

// --- the reader's fasts, kept per Hijri year: d = {day: 'f' | 'm'}, t = {night: 1}
const KEY = 'nq_ramadan';
const listeners = new Set();
let cache = null;

export function getRamadan() {
  if (cache) return cache;
  try { cache = JSON.parse(localStorage.getItem(KEY)) || {}; } catch { cache = {}; }
  return cache;
}
export const subscribeRamadan = (listener) => { listeners.add(listener); return () => listeners.delete(listener); };

function save(next) {
  cache = next;
  localStorage.setItem(KEY, JSON.stringify(next));
  listeners.forEach((listener) => listener());
}

export const yearOf = (state, year) => state[year] || { d: {}, t: {} };

// state of a day: undefined -> 'f' (fasted) -> 'm' (missed) -> undefined
export function cycleDay(year, day) {
  const state = getRamadan();
  const cur = yearOf(state, year);
  const order = [undefined, 'f', 'm'];
  const next = order[(order.indexOf(cur.d[day]) + 1) % 3];
  const d = { ...cur.d };
  if (next) d[day] = next; else delete d[day];
  save({ ...state, [year]: { ...cur, d } });
}
export function setDay(year, day, value) {
  const state = getRamadan();
  const cur = yearOf(state, year);
  const d = { ...cur.d };
  if (value) d[day] = value; else delete d[day];
  save({ ...state, [year]: { ...cur, d } });
}
export function toggleTaraweeh(year, night) {
  const state = getRamadan();
  const cur = yearOf(state, year);
  const t = { ...cur.t };
  if (t[night]) delete t[night]; else t[night] = 1;
  save({ ...state, [year]: { ...cur, t } });
}
export function counts(year) {
  const { d, t } = yearOf(getRamadan(), year);
  const values = Object.values(d);
  return { fasted: values.filter((v) => v === 'f').length, missed: values.filter((v) => v === 'm').length, taraweeh: Object.keys(t).length };
}

// --- sehri and iftar reminders (per device, like the other reminders)
const ALERTS = 'nq_ramadan_alerts';
const alertListeners = new Set();
let alertCache = null;
export function getRamadanAlerts() {
  if (alertCache) return alertCache;
  try { alertCache = { enabled: false, ...JSON.parse(localStorage.getItem(ALERTS)) }; } catch { alertCache = { enabled: false }; }
  return alertCache;
}
export function saveRamadanAlerts(changes) {
  alertCache = { ...getRamadanAlerts(), ...changes };
  localStorage.setItem(ALERTS, JSON.stringify(alertCache));
  alertListeners.forEach((listener) => listener());
}
export const subscribeRamadanAlerts = (listener) => { alertListeners.add(listener); return () => alertListeners.delete(listener); };

const SEHRI_WARNING = 30 * 60 * 1000;
// Sehri-ends-soon and iftar alarms for the Ramadan days within the next `days` days
export function ramadanAlerts(settings, now = new Date(), days = 30, offset = hijriOffset()) {
  if (!settings.place) return [];
  const alerts = [];
  for (let i = 0; i < days; i++) {
    const date = new Date(now.getTime() + i * DAY);
    if (toHijri(atNoon(date), offset).month !== 9) continue;
    const t = fastingTimes(settings, date);
    const sehri = new Date(t.sehri.getTime() - SEHRI_WARNING);
    if (sehri > now) alerts.push({ id: 5000 + i * 2, at: sehri, kind: 'sehri' });
    if (t.iftar > now) alerts.push({ id: 5001 + i * 2, at: t.iftar, kind: 'iftar' });
  }
  return alerts.sort((a, b) => a.at - b.at);
}
