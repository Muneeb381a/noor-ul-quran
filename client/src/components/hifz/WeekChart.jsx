import { daysAgo, parseDate, locale } from '../../utils/dateHelpers';

// Sessions per day for the last seven days, oldest first
export default function WeekChart({ logs }) {
  const days = Array.from({ length: 7 }, (_, i) => {
    const date = daysAgo(6 - i);
    return { date, count: (logs || []).filter((l) => String(l.log_date).slice(0, 10) === date).length };
  });
  const max = Math.max(...days.map((d) => d.count), 1);

  return (
    <div className="bars" dir="ltr">
      {days.map((d, i) => (
        <div key={d.date} className={i === 6 ? 'today' : ''}>
          <span>{d.count || ''}</span>
          <i className={d.count ? 'has' : ''} style={{ height: `${(d.count / max) * 70}%` }} />
          <span>{parseDate(d.date).toLocaleDateString(locale(), { weekday: 'short' })}</span>
        </div>
      ))}
    </div>
  );
}
