import { useTranslation } from 'react-i18next';
import { formatTime } from '../utils/time';

// A point on the arc from sunrise (0) to sunset (1)
const point = (p) => {
  const q = 1 - p;
  return [
    q ** 3 * 22 + 3 * q * q * p * 60 + 3 * q * p * p * 294 + p ** 3 * 332,
    q ** 3 * 132 + 3 * q * q * p * 20 + 3 * q * p * p * 20 + p ** 3 * 132,
  ];
};

export default function SunPath({ sunrise, sunset, now, tz }) {
  const { t } = useTranslation();
  const progress = (now - sunrise) / (sunset - sunrise);
  const day = progress >= 0 && progress <= 1;
  const [x, y] = point(day ? progress : 0);

  return (
    <svg className="sun-path" viewBox="0 0 354 154" role="img"
      aria-label={`${t('Sunrise')} ${formatTime(sunrise, tz)}, ${t('Maghrib')} ${formatTime(sunset, tz)}`}>
      <path d="M22 132C60 20 294 20 332 132" fill="none" stroke="#c8a35a" strokeWidth="1.5" strokeDasharray="3 6" />
      <path d="M8 132h338" stroke="#c8a35a" strokeOpacity=".5" />
      {/* after sunset a crescent takes the sun's place */}
      {!day && <path d="M189 74a17 17 0 1 1-20-23 14 14 0 0 0 20 23z" fill="#f1dca3" />}
      {day && (
        <>
          <circle cx={x} cy={y} r="16" fill="#c8a35a" fillOpacity=".25" />
          <circle cx={x} cy={y} r="8" fill="#f1dca3" />
        </>
      )}
      <g fill="#b9c6d2" fontSize="11" textAnchor="middle">
        <text x="30" y="150">{formatTime(sunrise, tz)}</text>
        <text x="324" y="150">{formatTime(sunset, tz)}</text>
      </g>
    </svg>
  );
}
