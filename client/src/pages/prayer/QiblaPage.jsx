import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { usePrayerSettings } from '../../hooks/usePrayer';
import { qiblaBearing } from '../../services/prayer';
import { Hero, Card, Empty } from '../../components/ui';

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
                <div className="dial" style={{ transform: `rotate(${-(heading ?? 0)}deg)` }}><span>N</span></div>
                <div className="needle" style={{ transform: `rotate(${needle}deg)` }}><b>🕋</b></div>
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
