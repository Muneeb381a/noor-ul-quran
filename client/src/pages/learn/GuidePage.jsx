import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { guideById, hasVariants } from '../../data/guides';
import { loadGuides, toggleSection, loadMadhab, saveMadhab } from '../../services/guides';
import { audioUrl } from '../../services/quranService';
import { useLang } from '../../context/LanguageContext';
import { Hero, Card, Chips, Icon, Empty } from '../../components/ui';
import SourceNote from '../../components/SourceNote';

function AyahBlock({ b }) {
  const { t } = useTranslation();
  const { lang } = useLang();
  const q = useQuery({
    queryKey: ['guide-ayah', b.ref], staleTime: Infinity,
    queryFn: () => axios.get(`https://api.alquran.cloud/v1/ayah/${b.ref}/editions/quran-uthmani,en.sahih,ur.jalandhry`).then((r) => r.data.data),
  });
  const audio = useRef(null);
  const [playing, setPlaying] = useState(false);
  useEffect(() => () => { audio.current?.pause(); }, []);
  const toggle = () => {
    if (playing) { audio.current?.pause(); setPlaying(false); return; }
    audio.current = new Audio(audioUrl(b.audio));
    audio.current.onended = () => setPlaying(false);
    audio.current.onerror = () => setPlaying(false);
    audio.current.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
  };
  const [ar, en, ur] = q.data || [];
  if (q.isError) return <p className="note">{t('Could not load the verse. Check your connection.')}</p>;
  if (!ar) return <p className="muted">{t('Loading...')}</p>;
  return (
    <div className="stack">
      <p className="quran" lang="ar" dir="rtl" data-testid="guide-ayah">{ar.text}</p>
      <p dir={lang === 'ur' ? 'rtl' : 'ltr'} lang={lang}>{lang === 'ur' ? ur?.text : en?.text}</p>
      <div className="row">
        <button type="button" className="btn primary" onClick={toggle} aria-pressed={playing}>
          <Icon name={playing ? 'stop' : 'play'} size={18} />{playing ? t('Stop') : t('Listen')}
        </button>
        <Link className="btn" to={`/quran/${b.surah}?ayah=${b.ayah}`}><Icon name="book" size={18} />{t('Read in the Quran')}</Link>
      </div>
    </div>
  );
}

function Block({ b, lang, madhab }) {
  const { t } = useTranslation();
  const L = (o) => o[lang] || o.en;
  if (b.k === 'p') return <p>{L(b)}</p>;
  if (b.k === 'ul') return <ul className="guide-list">{L(b).map((x, i) => <li key={i}>{x}</li>)}</ul>;
  if (b.k === 'note') return <p className="note">{L(b)}</p>;
  if (b.k === 'ayah') return <AyahBlock b={b} />;
  if (b.k === 'link') return <Link className="btn" to={b.to}><Icon name="arrow" size={18} className="flip" />{L(b)}</Link>;
  if (b.k === 'dua') return (
    <div className="guide-dua stack" style={{ gap: '.4rem' }}>
      <p className="arabic-box ar" lang="ar">{b.ar}</p>
      <p className="small muted" dir="ltr"><em>{b.tr}</em></p>
      <p>{L(b)}</p>
    </div>
  );
  if (b.k === 'v') {
    const mine = b[madhab];
    const other = madhab === 'hanafi' ? b.other : b.hanafi;
    return (
      <div className="guide-variant stack" style={{ gap: '.4rem' }} data-testid="guide-variant">
        <span className="badge gold">{madhab === 'hanafi' ? t('Hanafi') : t('Other schools')}</span>
        <p>{L(mine)}</p>
        <details><summary className="small muted">{madhab === 'hanafi' ? t('Other schools') : t('Hanafi')}</summary><p className="small">{L(other)}</p></details>
      </div>
    );
  }
  return null;
}

export default function GuidePage() {
  const { id } = useParams();
  const { t } = useTranslation();
  const { lang } = useLang();
  const g = guideById(id);
  const [state, setState] = useState(loadGuides);
  const [madhab, setMadhab] = useState(loadMadhab);
  if (!g) return <div className="wrap section"><Empty title={t('Guide not found')}><Link className="btn" to="/guides">{t('Islamic Guides')}</Link></Empty></div>;
  const L = (o) => o[lang] || o.en;
  const done = g.sections.filter((s) => state.read.includes(`${g.id}:${s.id}`)).length;
  return (
    <>
      <Hero back={{ to: '/guides', label: t('Islamic Guides') }} title={L(g.title)} arabic={g.arabic} subtitle={L(g.desc)} />
      <div className="wrap narrow section stack">
        {hasVariants(g) && (
          <Card>
            <div className="stack" style={{ gap: '.5rem' }}>
              <p className="small muted">{t('Scholars differ on some details. Choose the view you follow; the other one stays one tap away.')}</p>
              <Chips value={madhab} onChange={(m) => setMadhab(saveMadhab(m))} items={[
                { id: 'hanafi', label: t('Hanafi') },
                { id: 'other', label: t("Shafi'i / Maliki / Hanbali") },
              ]} />
            </div>
          </Card>
        )}
        <p className="small muted" data-testid="guide-progress">{t('{{n}} of {{total}} sections read', { n: done, total: g.sections.length })}</p>
        {g.sections.map((s) => {
          const key = `${g.id}:${s.id}`;
          const read = state.read.includes(key);
          return (
            <Card key={s.id} title={L(s.title)} data-testid="guide-section">
              <div className="stack">
                {s.blocks.map((b, i) => <Block key={i} b={b} lang={lang} madhab={madhab} />)}
                <button type="button" className={`btn${read ? ' primary' : ''}`} aria-pressed={read} onClick={() => setState(toggleSection(key))}>
                  <Icon name="check" size={18} />{read ? t('Read') : t('Mark as read')}
                </button>
              </div>
            </Card>
          );
        })}
        <p className="small muted">{t('This guide gives widely agreed rulings. For your own situation, please ask a trusted scholar.')}</p>
        <SourceNote ids={['written']} />
      </div>
    </>
  );
}
