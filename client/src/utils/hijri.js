// Hijri dates from the Umm al-Qura calendar. `offset` shifts it by days to match local moon sighting.
const DAY = 86400000;
const parts = new Intl.DateTimeFormat('en-US-u-ca-islamic-umalqura-nu-latn', { day: 'numeric', month: 'numeric', year: 'numeric' });

export const HIJRI_MONTHS = [
  ['Muharram', 'محرم'], ['Safar', 'صفر'], ['Rabi al-Awwal', 'ربیع الاول'], ['Rabi al-Thani', 'ربیع الثانی'],
  ['Jumada al-Awwal', 'جمادی الاول'], ['Jumada al-Thani', 'جمادی الثانی'], ['Rajab', 'رجب'], ['Shaban', 'شعبان'],
  ['Ramadan', 'رمضان'], ['Shawwal', 'شوال'], ['Dhu al-Qadah', 'ذوالقعدہ'], ['Dhu al-Hijjah', 'ذوالحجہ'],
];

export const HIJRI_EVENTS = [
  { month: 1, day: 1, label: 'Islamic New Year' },
  { month: 1, day: 10, label: 'Ashura' },
  { month: 7, day: 27, label: 'Isra and Miraj' },
  { month: 9, day: 1, label: 'Ramadan begins' },
  { month: 9, day: 21, label: 'Last ten nights of Ramadan' },
  { month: 10, day: 1, label: 'Eid al-Fitr' },
  { month: 12, day: 9, label: 'Day of Arafah' },
  { month: 12, day: 10, label: 'Eid al-Adha' },
];

export const addDays = (date, n) => new Date(date.getTime() + n * DAY);
export const atNoon = (date = new Date()) => new Date(date.getFullYear(), date.getMonth(), date.getDate(), 12);

export function toHijri(date, offset = 0) {
  const found = Object.fromEntries(parts.formatToParts(addDays(date, offset)).map((p) => [p.type, parseInt(p.value, 10)]));
  return { day: found.day, month: found.month, year: found.year };
}

export const hijriOffset = () => Number(localStorage.getItem('nq_hijri_offset')) || 0;

export const hijriLabel = ({ day, month, year }, lang) => `${day} ${HIJRI_MONTHS[month - 1][lang === 'ur' ? 1 : 0]} ${year}`;

// All Gregorian dates of the Hijri month containing `date`
export function hijriMonthDays(date, offset) {
  let first = atNoon(date);
  while (toHijri(first, offset).day > 1) first = addDays(first, -1);
  const days = [first];
  for (let next = addDays(first, 1); toHijri(next, offset).day > 1; next = addDays(next, 1)) days.push(next);
  return days;
}

export function upcomingEvents(offset, from = atNoon()) {
  const found = [];
  for (let i = 0; i < 400 && found.length < HIJRI_EVENTS.length; i++) {
    const date = addDays(from, i);
    const hijri = toHijri(date, offset);
    const event = HIJRI_EVENTS.find((e) => e.month === hijri.month && e.day === hijri.day);
    if (event && !found.some((f) => f.label === event.label)) found.push({ ...event, date, inDays: i, hijri });
  }
  return found;
}
