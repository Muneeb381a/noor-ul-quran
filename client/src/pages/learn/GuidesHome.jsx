import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { GUIDES } from '../../data/guides';
import { loadGuides } from '../../services/guides';
import { useLang } from '../../context/LanguageContext';
import { Hero, Icon } from '../../components/ui';

export default function GuidesHome() {
  const { t } = useTranslation();
  const { lang } = useLang();
  const { read } = loadGuides();
  return (
    <>
      <Hero back={{ to: '/learn', label: t('Learn') }} title={t('Islamic Guides')} arabic="أحكام وآداب"
        subtitle={t('Step-by-step guides for everyday worship and the special days.')} />
      <div className="wrap narrow section stack">
        {GUIDES.map((g) => {
          const done = g.sections.filter((s) => read.includes(`${g.id}:${s.id}`)).length;
          return (
            <Link key={g.id} to={`/guides/${g.id}`} className="card stack guide-card" style={{ '--tone': g.tone }} data-testid="guide-card">
              <div className="row between" style={{ flexWrap: 'nowrap' }}>
                <span className="tile"><Icon name={g.icon} /></span>
                <span className="ar guide-ar" lang="ar">{g.arabic}</span>
              </div>
              <h3 style={{ textAlign: 'start' }}>{g.title[lang] || g.title.en}</h3>
              <p className="muted small">{g.desc[lang] || g.desc.en}</p>
              <p className="small muted">{t('{{n}} of {{total}} sections read', { n: done, total: g.sections.length })}</p>
            </Link>
          );
        })}
      </div>
    </>
  );
}
