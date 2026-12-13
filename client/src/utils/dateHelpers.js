import i18n from 'i18next';

// 'YYYY-MM-DD' in the user's own time zone
export function toDateString(date) {
  const pad = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function today() {
  return toDateString(new Date());
}

export function daysAgo(n) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return toDateString(d);
}

// A date-only value from the API, read as local midnight
export function parseDate(value) {
  return new Date(`${String(value).slice(0, 10)}T00:00:00`);
}

export const locale = () => (i18n.language === 'ur' ? 'ur-PK' : 'en-PK');

export function formatDate(value, options = { day: 'numeric', month: 'short', year: 'numeric' }) {
  return value ? parseDate(value).toLocaleDateString(locale(), options) : '';
}
