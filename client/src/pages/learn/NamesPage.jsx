import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { NAMES, nameOfDay } from '../../data/names';
import { useLang } from '../../context/LanguageContext';
import { loadLearned, toggleLearned } from '../../services/names';
import { Hero, Card, Search, Icon } from '../../components/ui';
import SourceNote from '../../components/SourceNote';

// Arabic without the vowel marks, so a search typed on a plain keyboard still matches
const plain = (text) => text.replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g, '').replace(/[\u0622\u0623\u0625]/g, '\u0627');

export default function NamesPage() {
  const { t } = useTranslation();
  const { lang } = useLang();
  const [learned, setLearned] = useState(loadLearned);
  const [q, setQ] = useState('');
  const urdu = lang === 'ur';
  const today = nameOfDay();
  const term = q.trim().toLowerCase();
  const list = term
    ? NAMES.filter((n) => n.tr.toLowerCase().includes(term) || n.en.toLowerCase().includes(term) || n.ur.includes(term) || plain(n.ar).includes(plain(q.trim())) || String(n.n) === term)
    : NAMES;

  return (
    <>
      <Hero back={{ to: '/learn', label: t('Learn') }} title={t('99 Names of Allah')} arabic="أسماء الله الحسنى"
        subtitle={t('Learn the beautiful names, a few every day.')} />
      <div className="wrap narrow section stack">
        <Card title={t('Name of the day')}>
          <div className="stack" style={{ textAlign: 'center' }} data-testid="name-today">
            <p className="quran" lang="ar" dir="rtl" style={{ fontSize: '2.2rem' }}>{today.ar}</p>
            <strong dir="ltr">{today.n}. {today.tr}</strong>
            <p className="muted">{urdu ? today.ur : today.en}</p>
          </div>
        </Card>
        <div className="bar" role="progressbar" aria-valuenow={learned.length} aria-valuemin="0" aria-valuemax="99" aria-label={t('Names learned')}>
          <i style={{ width: `${(learned.length / 99) * 100}%` }} />
        </div>
        <p className="small muted" data-testid="names-progress">{t('{{n}} of 99 learned', { n: learned.length })}</p>
        <Search value={q} onChange={setQ} placeholder={t('Search the names')} />
        {list.length === 0 && <p className="note">{t('No name matches your search.')}</p>}
        <div className="grid">
          {list.map((n) => {
            const done = learned.includes(n.n);
            return (
              <div key={n.n} className="card stack" style={{ gap: '.35rem' }} data-testid="name-card">
                <div className="row between">
                  <span className="small muted">{n.n}</span>
                  <button type="button" className={`btn${done ? ' primary' : ''}`} aria-pressed={done}
                    aria-label={`${done ? t('Learned') : t('Mark as learned')}: ${n.tr}`} onClick={() => setLearned(toggleLearned(n.n))}>
                    <Icon name="check" size={16} />
                  </button>
                </div>
                <p className="quran" lang="ar" dir="rtl" style={{ fontSize: '1.7rem', textAlign: 'center' }}>{n.ar}</p>
                <strong style={{ textAlign: 'center' }}>{n.tr}</strong>
                <p className="small muted" style={{ textAlign: 'center' }}>{urdu ? n.ur : n.en}</p>
              </div>
            );
          })}
        </div>
        <p className="small muted">{t('Lists of the names differ slightly between scholars. The meanings are short summaries.')}</p>
        <SourceNote ids={['written']} />
      </div>
    </>
  );
}
