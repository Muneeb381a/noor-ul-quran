import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useLang } from '../context/LanguageContext';
import { Hero } from '../components/ui';
import { SOURCES, GROUPS, STATUS } from '../data/sources';

export default function SourcesPage() {
  const { t } = useTranslation();
  const { lang } = useLang();
  const { hash } = useLocation();
  const pick = (o) => (o && (o[lang] || o.en)) || '';

  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView({ block: 'start' });
  }, [hash]);

  return (
    <>
      <Hero title={t('Sources')} subtitle={t('Where every text in the app comes from, and who wrote it.')} />
      <div className="wrap narrow section stack">
        <p className="card muted small">{t('We only name a source when we can check it. Where a text was written for this app and not yet reviewed by a scholar, we say so. If you find a mistake, please tell us so that it can be corrected.')}</p>
        {GROUPS.map(([g, label]) => (
          <section key={g} className="stack">
            <h2 className="group-label">{pick(label)}</h2>
            {SOURCES.filter((s) => s.group === g).map((s) => (
              <article key={s.id} id={s.id} className="card source-card">
                <span className={`source-status ${s.status}`}>{pick(STATUS[s.status])}</span>
                <h3>{pick(s.title)}</h3>
                <p><strong>{t('Source')}:</strong> {pick(s.by)}</p>
                {s.books && <p className="small"><strong>{t('Books')}:</strong> {pick(s.books)}</p>}
                {s.note && <p className="small muted">{pick(s.note)}</p>}
              </article>
            ))}
          </section>
        ))}
      </div>
    </>
  );
}
