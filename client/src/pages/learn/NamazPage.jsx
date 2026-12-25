import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import namaz from '../../data/namaz.json';
import { QUOTES } from '../../data/verses';
import { useLang } from '../../context/LanguageContext';
import { StepList } from '../../components/learn/Steps';
import { Hero, Chips, En, Verse } from '../../components/ui';
import SourceNote from '../../components/SourceNote';

const RAKAAT = [
  ['sunnah_before', '{{n}} Sunnah (before)'],
  ['fardh', '{{n}} Fardh'],
  ['sunnah_after', '{{n}} Sunnah (after)'],
  ['witr', '{{n}} Witr'],
  ['total', 'Total: {{n}}'],
];

function PrayerCard({ prayer }) {
  const { t } = useTranslation();
  const { lang } = useLang();
  return (
    <article className="card stack toned" style={{ '--tone': prayer.color, gap: '.6rem' }}>
      <div className="row between">
        <h2 className="tone-text">{lang === 'ur' ? prayer.urdu : prayer.name}</h2>
        <span className="ar tone-text" style={{ fontSize: '1.4rem' }}>{prayer.arabic}</span>
      </div>
      <p className="small muted">{lang === 'ur' ? prayer.time_ur : prayer.time}</p>
      <div className="row">
        {RAKAAT.map(([key, label]) => prayer.rakaat[key]
          ? <span key={key} className={`badge${key === 'fardh' ? ' gold' : ''}`}>{t(label, { n: prayer.rakaat[key] })}</span>
          : null)}
      </div>
      <En className="small">{prayer.desc}</En>
      <En className="small note">{prayer.virtue}</En>
    </article>
  );
}

export default function NamazPage() {
  const { t } = useTranslation();
  const [tab, setTab] = useState('overview');
  const { wudu, how_to_pray: howTo, after_prayer: after } = namaz;

  return (
    <>
      <Hero back={{ to: '/learn', label: t('Learn') }} title={t('Namaz Guide')} arabic="كيفية الصلاة" />
      <div className="toolbar">
        <div className="wrap narrow">
          <Chips value={tab} onChange={setTab} items={[
            { id: 'overview', label: t('Overview') },
            { id: 'wudu', label: t('Wudu') },
            { id: 'how', label: t('How to Pray') },
            { id: 'after', label: t('After Prayer') },
          ]} />
        </div>
      </div>

      <div className="wrap narrow section stack">
        {tab === 'overview' && (
          <>
            <En className="muted">{namaz.intro}</En>
            {namaz.prayers.map((p) => <PrayerCard key={p.id} prayer={p} />)}
          </>
        )}
        {tab === 'wudu' && (
          <>
            <p className="ar center" style={{ fontSize: '1.4rem' }}>{wudu.arabic_title}</p>
            <En className="muted">{wudu.intro}</En>
            <StepList key="wudu" items={wudu.steps} />
          </>
        )}
        {tab === 'how' && (
          <>
            <p className="ar center" style={{ fontSize: '1.4rem' }}>{howTo.arabic_title}</p>
            <En className="note small">{howTo.note}</En>
            <StepList key="how" items={howTo.steps} />
          </>
        )}
        {tab === 'after' && (
          <>
            <p className="ar center" style={{ fontSize: '1.4rem' }}>{after.arabic_title}</p>
            <StepList key="after" items={after.duas} />
          </>
        )}

        <div className="card stack">
          <Verse verse={QUOTES.namaz} />
          <Link to="/learn/janaza" className="btn">{t('Learn Namaz-e-Janaza')}</Link>
        </div>
        <SourceNote ids={['written']} />
      </div>
    </>
  );
}
