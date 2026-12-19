import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { formatTime } from '../utils/time';

const DAY = 86400000;
const START = [22, 132];

// A point on the arc from sunrise (0) to sunset (1)
const point = (p) => {
  const q = 1 - p;
  return [
    q ** 3 * 22 + 3 * q * q * p * 60 + 3 * q * p * p * 294 + p ** 3 * 332,
    q ** 3 * 132 + 3 * q * q * p * 20 + 3 * q * p * p * 20 + p ** 3 * 132,
  ];
};

// Colour of the sky glow along the day: dawn, morning blue, noon, golden hour, dusk
const SKY = [[0, [233, 137, 92]], [0.12, [232, 184, 122]], [0.3, [121, 193, 208]], [0.7, [121, 193, 208]], [0.88, [235, 162, 106]], [1, [192, 88, 126]]];
function skyColor(p) {
  const x = Math.min(1, Math.max(0, p));
  for (let i = 1; i < SKY.length; i++) {
    if (x <= SKY[i][0]) {
      const [a, ca] = SKY[i - 1];
      const [b, cb] = SKY[i];
      const f = (x - a) / (b - a || 1);
      return `rgb(${ca.map((v, k) => Math.round(v + (cb[k] - v) * f)).join(',')})`;
    }
  }
  return 'rgb(192,88,126)';
}

const STARS = [[40, 38, 1.4, 0], [78, 70, 1, 1.1], [110, 30, 1.6, 0.5], [150, 58, 1, 2], [205, 34, 1.3, 1.4], [240, 66, 1, 0.3],
  [272, 40, 1.5, 1.9], [310, 62, 1, 0.8], [330, 30, 1.2, 2.4], [60, 100, 1, 1.6], [296, 100, 1.1, 0.2], [130, 96, 0.9, 2.7], [226, 98, 1, 1]];

const ease = (x) => 1 - (1 - x) ** 3;
const reduced = () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

// Moves a number smoothly towards its target; the first move is slower so the sun or moon "rises" when the page opens
function useSmooth(target) {
  const [value, setValue] = useState(() => (reduced() ? target : 0));
  const from = useRef(value);
  const first = useRef(true);
  useEffect(() => {
    // with reduced motion the value jumps straight to the target
    const duration = reduced() ? 0 : first.current ? 1600 : 700;
    first.current = false;
    const start = performance.now();
    const origin = from.current;
    let frame;
    const tick = (time) => {
      const f = duration === 0 ? 1 : Math.min(1, (time - start) / duration);
      const v = origin + (target - origin) * ease(f);
      from.current = v;
      setValue(v);
      if (f < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target]);
  return value;
}

export default function SunPath({ sunrise, sunset, now, tz, windows = [] }) {
  const { t } = useTranslation();
  const progress = (now - sunrise) / (sunset - sunrise);
  const day = progress >= 0 && progress <= 1;
  // at night the moon crosses the same arc, from sunset to the next sunrise
  let target = progress;
  if (!day) {
    const start = now > sunset ? sunset : sunset - DAY;
    const end = now > sunset ? sunrise.getTime() + DAY : sunrise;
    target = Math.min(1, Math.max(0, (now - start) / (end - start)));
  }
  const p = useSmooth(target);
  const [x, y] = point(p);
  const sky = day ? skyColor(p) : 'rgb(74,92,170)';

  return (
    <svg className={`sun-path ${day ? 'is-day' : 'is-night'}`} viewBox="0 0 354 154" role="img"
      aria-label={`${t('Sunrise')} ${formatTime(sunrise, tz)}, ${t('Maghrib')} ${formatTime(sunset, tz)}`}>
      <defs>
        <radialGradient id="sp-sky" cx="50%" cy="100%" r="75%">
          <stop offset="0" stopColor={sky} stopOpacity=".5" />
          <stop offset="1" stopColor={sky} stopOpacity="0" />
        </radialGradient>
        <radialGradient id="sp-halo">
          <stop offset="0" stopColor="#f1dca3" stopOpacity=".55" />
          <stop offset="1" stopColor="#f1dca3" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="sp-sun" cx="40%" cy="38%" r="70%">
          <stop offset="0" stopColor="#fff6d6" />
          <stop offset="1" stopColor="#e9b95a" />
        </radialGradient>
        <linearGradient id="sp-trail" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#e9895c" />
          <stop offset=".5" stopColor="#f1dca3" />
          <stop offset="1" stopColor="#c8a35a" />
        </linearGradient>
        <clipPath id="sp-above"><rect x="0" y="0" width="354" height="132" /></clipPath>
      </defs>

      <ellipse cx="177" cy="132" rx="180" ry="120" fill="url(#sp-sky)" className="sp-sky" />

      <g className="sp-stars" opacity={day ? 0 : 1}>
        {STARS.map(([sx, sy, r, delay], i) => (
          <circle key={i} className="sp-star" cx={sx} cy={sy} r={r} fill="#f6ead0" style={{ animationDelay: `${delay}s` }} />
        ))}
        <path className="sp-shoot" d="M300 24l-26 12" stroke="#f6ead0" strokeWidth="1.4" strokeLinecap="round" />
      </g>

      <g className="sp-clouds" opacity={day ? 0.55 : 0} clipPath="url(#sp-above)">
        <g className="sp-cloud"><ellipse cx="90" cy="52" rx="20" ry="6" fill="#fff" /><ellipse cx="104" cy="47" rx="13" ry="6" fill="#fff" /></g>
        <g className="sp-cloud slow"><ellipse cx="250" cy="72" rx="17" ry="5" fill="#fff" /><ellipse cx="262" cy="68" rx="11" ry="5" fill="#fff" /></g>
      </g>

      <path d="M22 132C60 20 294 20 332 132" fill="none" stroke="#c8a35a" strokeOpacity=".55" strokeWidth="1.5" strokeDasharray="3 6" />
      {/* the part of the arc already travelled */}
      <path d="M22 132C60 20 294 20 332 132" fill="none" stroke="url(#sp-trail)" strokeWidth="2.2" strokeLinecap="round"
        pathLength="1" strokeDasharray={`${Math.max(0.001, p)} 1`} opacity={day ? 0.95 : 0.45} />
      {/* the three times when voluntary prayer is not allowed, marked on the arc */}
      {windows.map((w) => {
        const a = Math.min(1, Math.max(0, (w.start - sunrise) / (sunset - sunrise)));
        const b = Math.min(1, Math.max(0, (w.end - sunrise) / (sunset - sunrise)));
        return b > a ? <path key={w.id} className="sp-zone" d="M22 132C60 20 294 20 332 132" fill="none" stroke="#e0705a" strokeWidth="5" strokeLinecap="round" pathLength="1" strokeDasharray={`${b - a} 1`} strokeDashoffset={-a} opacity=".85" /> : null;
      })}
      <path d="M8 132h338" stroke="#c8a35a" strokeOpacity=".5" />
      <path d="M8 135h338" stroke="#c8a35a" strokeOpacity=".15" />

      {day ? (
        <g transform={`translate(${x} ${y})`} data-testid="sun">
          <circle className="sp-glow" r="26" fill="url(#sp-halo)" />
          <g className="sp-rays" stroke="#f1dca3" strokeWidth="1.6" strokeLinecap="round">
            {Array.from({ length: 12 }, (_, i) => (
              <line key={i} x1="0" y1="-13" x2="0" y2={i % 2 ? -16 : -18.5} transform={`rotate(${i * 30})`} />
            ))}
          </g>
          <circle r="9" fill="url(#sp-sun)" />
        </g>
      ) : (
        <g transform={`translate(${x} ${y})`} data-testid="moon">
          <circle className="sp-glow" r="28" fill="url(#sp-halo)" fillOpacity=".7" />
          <path d="M10 12a17 17 0 1 1-20-23 14 14 0 0 0 20 23z" fill="#f1dca3" className="sp-moon" />
          <circle cx="-9" cy="-3" r="1.6" fill="#c8a35a" fillOpacity=".25" />
          <circle cx="-4" cy="7" r="1.1" fill="#c8a35a" fillOpacity=".25" />
        </g>
      )}

      {/* the first light and the last: small marks where the arc meets the horizon */}
      <circle cx={START[0]} cy={START[1]} r="3" fill="#c8a35a" />
      <circle cx="332" cy="132" r="3" fill="#c8a35a" />
      <g fill="#b9c6d2" fontSize="11" textAnchor="middle">
        <text x="30" y="150">{formatTime(sunrise, tz)}</text>
        <text x="324" y="150">{formatTime(sunset, tz)}</text>
      </g>
    </svg>
  );
}
