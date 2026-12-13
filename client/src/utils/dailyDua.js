import duas from '../data/duas.json';

export function dailyDua() {
  const now = new Date();
  const start = new Date(now.getFullYear(), 0, 0);
  return duas[Math.floor((now - start) / 86400000) % duas.length];
}
