import { Link } from 'react-router-dom';
import { useSyncExternalStore } from 'react';
import { useTranslation } from 'react-i18next';
import { BOOKS, getSaved, subscribeSaved } from '../../services/hadith';
import { Hero, Icon } from '../../components/ui';
import SourceNote from '../../components/SourceNote';

export default function HadithHome() {
  const { t } = useTranslation();
  const saved = useSyncExternalStore(subscribeSaved, getSaved);
  return (
    <>
      <Hero title={t('Hadith')} arabic="الحديث الشريف" subtitle={t('The six books and two small collections, with Arabic, Urdu and English.')}>
        <div className="row">
          <Link to="/hadith/saved" className="btn on-hero"><Icon name="bookmark" size={18} />{t('Saved hadith')}{saved.length ? ` (${saved.length})` : ''}</Link>
        </div>
      </Hero>
      <div className="wrap section stack">
        <div className="grid">
          {BOOKS.map((b) => (
            <Link key={b.id} to={`/hadith/${b.id}`} className="card stack" style={{ gap: '.4rem' }}>
              <p className="ar" lang="ar" dir="rtl" style={{ fontSize: '1.5rem', color: 'var(--teal)' }}>{b.arabic}</p>
              <strong>{b.name}</strong>
              <p className="small muted">{t('{{n}} hadith', { n: b.total.toLocaleString('en-US') })} · {b.langs.includes('urd') ? t('Arabic, Urdu, English') : t('Arabic, English')}</p>
            </Link>
          ))}
        </div>
        <p className="note">{t('Translations are for reading. For a ruling, ask a trusted scholar. Data: the open hadith-api project.')}</p>
        <SourceNote ids={['hadith-data','hadith-translators']} />
      </div>
    </>
  );
}
