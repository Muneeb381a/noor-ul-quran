import { toHijri, atNoon, hijriOffset } from '../utils/hijri';
import { ramadanInfo } from './ramadan';

// The special day we are in, if any: the days of Eid, or Friday
export function seasonFor(now = new Date()) {
  const h = toHijri(atNoon(now), hijriOffset());
  if (ramadanInfo(now).phase === 'eid') return { to: '/guides/eid', title: 'Eid Mubarak! How to pray the Eid prayer', sub: 'What to recite on the way and on return', icon: 'star', key: 'eid' };
  if (h.month === 12 && h.day >= 8 && h.day <= 13) return { to: '/guides/eid', title: 'Eid al-Adha: prayer and takbeer of Tashreeq', sub: 'Prayer, takbeer and the Sunnahs', icon: 'star', key: 'adha' };
  if (now.getDay() === 5) return { to: '/guides/jumuah', title: 'Jumu‘ah Mubarak', sub: 'Surah al-Kahf, ghusl, durood and the hour of dua', icon: 'calendar', key: 'jumuah' };
  return null;
}
