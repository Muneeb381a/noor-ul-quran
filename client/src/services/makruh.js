import { timesFor } from './prayer';

// The three times when voluntary (nafl) prayer is not allowed, from the hadith of Uqbah ibn Amir (Sahih Muslim):
// as the sun rises, when it stands at its highest (zawal), and as it sets.
// The exact lengths are not fixed by the texts; these are the usual practical figures, and they follow the user's own adjustments.
const MIN = 60000;
export const SUNRISE_MINUTES = 15;
export const ZAWAL_MINUTES = 10;
export const SUNSET_MINUTES = 20;

export const MAKRUH = [
  { id: 'sunrise', label: 'Sunrise', note: 'From sunrise until the sun has risen a little.' },
  { id: 'zawal', label: 'Zawal', note: 'When the sun is at its highest, until Dhuhr begins.' },
  { id: 'sunset', label: 'Sunset', note: 'In the last minutes before Maghrib, as the sun sets.' },
];

// The three windows for one day: [{id, start, end}] with Date objects
export function makruhWindows(settings, date = new Date()) {
  if (!settings.place) return [];
  const t = timesFor(settings, date);
  return [
    { id: 'sunrise', start: t.sunrise, end: new Date(t.sunrise.getTime() + SUNRISE_MINUTES * MIN) },
    { id: 'zawal', start: new Date(t.dhuhr.getTime() - ZAWAL_MINUTES * MIN), end: t.dhuhr },
    { id: 'sunset', start: new Date(t.maghrib.getTime() - SUNSET_MINUTES * MIN), end: t.maghrib },
  ];
}

// The window that is on now, or null
export const currentMakruh = (settings, now = new Date()) =>
  makruhWindows(settings, now).find((w) => now >= w.start && now < w.end) || null;

// The next window to start, today or tomorrow
export function nextMakruh(settings, now = new Date()) {
  for (const offset of [0, 1]) {
    const found = makruhWindows(settings, new Date(now.getTime() + offset * 86400000)).find((w) => w.start > now);
    if (found) return found;
  }
  return null;
}

// Alerts for when a window begins, for the Android reminders: [{id, at, window}]
export function makruhAlerts(settings, now = new Date(), days = 30) {
  if (!settings.place || !settings.makruhAlert) return [];
  const out = [];
  for (let day = 0; day < days; day++) {
    makruhWindows(settings, new Date(now.getTime() + day * 86400000)).forEach((w, i) => {
      if (w.start > now) out.push({ id: 7000 + day * 3 + i, at: w.start, window: w });
    });
  }
  return out;
}
