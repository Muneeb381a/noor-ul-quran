import { Geolocation } from '@capacitor/geolocation';
import { isNative } from './platform';
import { Coordinates, CalculationMethod, PrayerTimes, Madhab, HighLatitudeRule, Qibla } from 'adhan';

// Times are calculated on the device, so the location is never sent anywhere
const KEY = 'nq_prayer';
// azan: prayers that play the azan instead of a plain notification
// adjust: minutes added to a calculated time; jamaat: 'HH:MM' set by the user; mute: prayers without a reminder
const DEFAULTS = { place: null, method: 'Karachi', asr: 'hanafi', notify: false, fajrAyah: true, adjust: {}, jamaat: {}, mute: {}, azan: {} };

export const METHODS = {
  Karachi: 'University of Islamic Sciences, Karachi',
  MuslimWorldLeague: 'Muslim World League',
  UmmAlQura: 'Umm al-Qura, Makkah',
  Egyptian: 'Egyptian General Authority',
  Dubai: 'Dubai',
  NorthAmerica: 'ISNA (North America)',
  MoonsightingCommittee: 'Moonsighting Committee',
  Turkey: 'Diyanet (Turkey)',
};

export const PRAYERS = [
  { id: 'fajr', label: 'Fajr' },
  { id: 'sunrise', label: 'Sunrise', notPrayer: true },
  { id: 'dhuhr', label: 'Dhuhr' },
  { id: 'asr', label: 'Asr' },
  { id: 'maghrib', label: 'Maghrib' },
  { id: 'isha', label: 'Isha' },
];

const listeners = new Set();
let cache = null;

export function getPrayerSettings() {
  if (cache) return cache;
  try {
    cache = { ...DEFAULTS, ...JSON.parse(localStorage.getItem(KEY)) };
  } catch {
    cache = DEFAULTS;
  }
  return cache;
}

export function savePrayerSettings(changes) {
  cache = { ...getPrayerSettings(), ...changes };
  localStorage.setItem(KEY, JSON.stringify(cache));
  listeners.forEach((listener) => listener());
}

export function subscribePrayer(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

// Today's calendar date where the place is, which may differ from the device's
function dateIn(tz, date) {
  const parts = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: tz, year: 'numeric', month: 'numeric', day: 'numeric' })
    .formatToParts(date).map((p) => [p.type, Number(p.value)]));
  return new Date(parts.year, parts.month - 1, parts.day, 12);
}

export function timesFor(settings, date = new Date()) {
  const { place } = settings;
  const coords = new Coordinates(place.lat, place.lng);
  const params = (CalculationMethod[settings.method] || CalculationMethod.Karachi)();
  params.madhab = settings.asr === 'hanafi' ? Madhab.Hanafi : Madhab.Shafi;
  params.highLatitudeRule = HighLatitudeRule.recommended(coords);
  PRAYERS.forEach(({ id }) => { params.adjustments[id] = Number(settings.adjust?.[id]) || 0; });
  return new PrayerTimes(coords, dateIn(place.tz, date), params);
}

// forReminder skips prayers the user switched the reminder off for
export function nextPrayer(settings, now = new Date(), forReminder = false) {
  for (const offset of [0, 1]) {
    const times = timesFor(settings, new Date(now.getTime() + offset * 86400000));
    const next = PRAYERS.find((p) => !p.notPrayer && times[p.id] > now && !(forReminder && settings.mute?.[p.id]));
    if (next) return { ...next, time: times[next.id] };
  }
  return null;
}

export const qiblaBearing = ({ lat, lng }) => Qibla(new Coordinates(lat, lng));

const GPS_OPTIONS = { timeout: 15000, maximumAge: 600000 };

function browserPosition() {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) return reject(new Error('unsupported'));
    navigator.geolocation.getCurrentPosition(resolve, reject, GPS_OPTIONS);
  });
}

export async function currentPosition() {
  // The plugin asks for the Android location permission itself
  const { coords } = await (isNative ? Geolocation.getCurrentPosition(GPS_OPTIONS) : browserPosition());
  return {
    id: 'gps',
    lat: Number(coords.latitude.toFixed(4)),
    lng: Number(coords.longitude.toFixed(4)),
    tz: Intl.DateTimeFormat().resolvedOptions().timeZone,
  };
}
