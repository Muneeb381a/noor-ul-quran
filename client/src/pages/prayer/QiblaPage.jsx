import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { usePrayerSettings } from '../../hooks/usePrayer';
import { qiblaBearing } from '../../services/prayer';
import { Hero, Card, Empty } from '../../components/ui';

const TICKS = Array.from({ length: 72 }, (_, i) => i);
const POINTS = [['N', 160, 56], ['E', 270, 165], ['S', 160, 276], ['W', 50, 165]];

// Compass heading in degrees from north, or null when the device has no compass
function headingFrom(event) {
  if (typeof event.webkitCompassHeading === 'number') return event.webkitCompassHeading;
  if (event.absolute && event.alpha !== null) return (360 - event.alpha + (screen.orientation?.angle || 0)) % 360;
  return null;
}

export default function QiblaPage() {
  const { t } = useTranslation();
  const { place } = usePrayerSettings();
  const [heading, setHeading] = useState(null);
  // iOS only hands out compass data after the user taps a button
  const needsPermission = typeof window.DeviceOrientationEvent?.requestPermission === 'function';
  const [granted, setGranted] = useState(!needsPermission);

  useEffect(() => {
    if (!granted) return;
    const onTurn = (event) => {
      const value = headingFrom(event);
      if (value !== null) setHeading(Math.round(value));
    };
    const name = 'ondeviceorientationabsolute' in window ? 'deviceorientationabsolute' : 'deviceorientation';
    window.addEventListener(name, onTurn);
    return () => window.removeEventListener(name, onTurn);
  }, [granted]);

  const enable = async () => setGranted((await window.DeviceOrientationEvent.requestPermission()) === 'granted');

  const bearing = place && Math.round(qiblaBearing(place));
  const needle = bearing - (heading ?? 0);
  const aligned = heading !== null && Math.abs(((needle % 360) + 540) % 360 - 180) <= 5;

  return (
    <>
      <Hero back={{ to: '/prayer', label: t('Prayer Times') }} title={t('Qibla Direction')} arabic="القبلة" />
      <div className="wrap narrow section stack">
        {!place ? (
          <Empty icon="compass" title={t('Choose your location first')}>
            <Link to="/prayer" className="btn primary">{t('Choose your location')}</Link>
          </Empty>
        ) : (
          <Card>
            <div className="center stack">
              <div className={`compass${aligned ? ' aligned' : ''}`} dir="ltr">
                <svg viewBox="0 0 320 320" aria-hidden="true" style={{ transform: `rotate(${-(heading ?? 0)}deg)` }}>
                  <circle cx="160" cy="160" r="154" fill="#0a3f32" stroke="#e8c877" strokeWidth="2" />
                  <circle cx="160" cy="160" r="112" fill="none" stroke="#e8c877" strokeOpacity=".35" />
                  <g stroke="#e8c877" strokeOpacity=".7">
                    {TICKS.map((i) => <path key={i} d={`M160 16v${i % 18 === 0 ? 16 : i % 6 === 0 ? 11 : 6}`} transform={`rotate(${i * 5} 160 160)`} />)}
                  </g>
                  <g fill="none" stroke="#e8c877" strokeOpacity=".3"><path d="M104 104h112v112H104z" /><path d="M160 81 239 160 160 239 81 160z" /></g>
                  <g fill="#f7f0df" fontSize="15" fontWeight="800" textAnchor="middle">
                    {POINTS.map(([letter, x, y]) => <text key={letter} x={x} y={y}>{letter}</text>)}
                  </g>
                </svg>
                <svg viewBox="0 0 320 320" aria-hidden="true" style={{ transform: `rotate(${needle}deg)` }}>
                  <path d="M160 58 172 160h-24z" fill="#e7cd8f" />
                  <g transform="translate(142 18)">
                    <rect width="36" height="34" rx="3" fill="#0a2a21" stroke="#f1dca3" strokeWidth="1.5" />
                    <path d="M0 11h36" stroke="#f1dca3" strokeWidth="4" />
                  </g>
                  <circle cx="160" cy="160" r="12" fill="#e8c877" stroke="#0a2a21" strokeWidth="4" />
                </svg>
              </div>
              <strong style={{ fontSize: '1.3rem' }}>{t('{{n}}° from north', { n: bearing })}</strong>
              <p className="small muted">
                {heading === null
                  ? t('No compass found. Measure this angle clockwise from north.')
                  : aligned ? t('You are facing the Qibla') : t('Hold the phone flat and turn until the Kaaba is at the top.')}
              </p>
              {needsPermission && !granted && <button type="button" className="btn primary" onClick={enable}>{t('Enable compass')}</button>}
              <p className="small muted">{t('Phone compasses are easily disturbed by metal and magnets.')}</p>
            </div>
          </Card>
        )}
      </div>
    </>
  );
}
