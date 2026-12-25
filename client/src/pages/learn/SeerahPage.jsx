import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { SEERAH } from '../../data/seerah';
import { loadSeerah, toggleRead } from '../../services/seerah';
import { useLang } from '../../context/LanguageContext';
import { Hero, Card, Chips, Icon } from '../../components/ui';
import SourceNote from '../../components/SourceNote';

export default function SeerahPage() {
  const { t } = useTranslation();
  const { lang } = useLang();
  const [state, setState] = useState(loadSeerah);
  const [era, setEra] = useState('all');
  const [open, setOpen] = useState(null);

  const events = SEERAH.filter((e) => era === 'all' || e.era === era);
  const done = SEERAH.filter((e) => state.read.includes(e.id)).length;
  const L = (e) => (lang === 'ur' ? e.ur : e.en);

  return (
    <>
      <Hero back={{ to: '/learn', label: t('Learn') }} title={t('Life of the Prophet ﷺ')} arabic="السيرة النبوية"
        subtitle={t('A timeline of the main events, from his birth to his passing.')} />
      <div className="wrap narrow section stack">
        <Card>
          <div className="stack" style={{ gap: '.6rem' }}>
            <Chips value={era} onChange={setEra} items={[
              { id: 'all', label: t('All') },
              { id: 'makkah', label: t('Makkah') },
              { id: 'madinah', label: t('Madinah') },
            ]} />
            <p className="small muted" data-testid="seerah-progress">{t('{{n}} of {{total}} events read', { n: done, total: SEERAH.length })}</p>
            <div className="bar" role="progressbar" aria-valuenow={done} aria-valuemin="0" aria-valuemax={SEERAH.length} aria-label={t('Progress')}>
              <i style={{ width: `${(done / SEERAH.length) * 100}%` }} />
            </div>
          </div>
        </Card>

        <ol className="timeline" data-testid="seerah-timeline">
          {events.map((e, i) => {
            const isOpen = open === e.id;
            const read = state.read.includes(e.id);
            return (
              <li key={e.id} className={`tl-item${read ? ' read' : ''}${isOpen ? ' open' : ''}`} style={{ '--i': i }} data-testid="seerah-event">
                <span className="tl-dot" aria-hidden="true">{read ? <Icon name="check" size={14} /> : null}</span>
                <button type="button" className="tl-head" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? null : e.id)}>
                  <span className="tl-when">
                    {e.approx ? '≈ ' : ''}{e.year} {t('CE')}{e.ah ? ` · ${e.ah} ${t('AH')}` : ''}
                  </span>
                  <strong>{L(e).title}</strong>
                  <span className="small muted">{t('Age {{n}}', { n: e.age })}</span>
                </button>
                {isOpen && (
                  <div className="tl-body stack" style={{ gap: '.6rem' }}>
                    <p>{L(e).text}</p>
                    <div className="row">
                      <button type="button" className="btn" onClick={() => setState(toggleRead(e.id))}>
                        <Icon name="check" size={18} />{read ? t('Mark as unread') : t('Mark as read')}
                      </button>
                      {e.quran && (
                        <Link className="btn" to={`/quran/${e.quran[0]}?ayah=${e.quran[1]}`}><Icon name="book" size={18} />{t('Read in the Quran')}</Link>
                      )}
                    </div>
                  </div>
                )}
              </li>
            );
          })}
        </ol>
        <p className="small muted">{t('Dates are approximate and scholars differ on some of them. Please learn the full Seerah from trusted books and teachers.')}</p>
        <SourceNote ids={['written']} />
      </div>
    </>
  );
}
