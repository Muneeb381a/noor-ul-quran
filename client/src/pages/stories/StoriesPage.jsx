import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { STORIES } from '../../data/stories';
import { useLang } from '../../context/LanguageContext';
import { loadStories } from '../../services/stories';
import { Hero } from '../../components/ui';

export default function StoriesPage() {
  const { t } = useTranslation();
  const { lang } = useLang();
  const results = loadStories();
  return (
    <>
      <Hero back={{ to: '/', label: t('Home') }} title={t('Stories for Children')} arabic="قصص الأنبياء"
        subtitle={t('Stories of the prophets from the Quran. Listen, read and answer a few questions.')} />
      <div className="wrap narrow section stack">
        <div className="grid">
          {STORIES.map((s) => {
            const r = results[s.id];
            return (
              <Link key={s.id} to={`/stories/${s.id}`} className="card link-card">
                <span className="tile story-emoji" aria-hidden="true">{s.emoji}</span>
                <div className="grow">
                  <strong>{s.title[lang === 'ur' ? 'ur' : 'en']}</strong>
                  <p className="small muted">{s.ref.label}</p>
                </div>
                {r && <span className="small" aria-label={t('{{n}} of {{total}} correct', { n: r.best, total: r.total })}>{'⭐'.repeat(r.best)}</span>}
              </Link>
            );
          })}
        </div>
        <p className="small muted">{t('These stories are told simply from what the Quran says. Please read the ayat too, and ask a teacher if a child has questions.')}</p>
      </div>
    </>
  );
}
