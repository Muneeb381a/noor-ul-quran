import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

const COLUMNS = [
  { title: 'Quran', links: [['/quran', 'Read Quran'], ['/quran/search', 'Search the Quran'], ['/quran/bookmarks', 'Bookmarks'], ['/quran/khatam', 'Khatam plan'], ['/hifz', 'Hifz']] },
  { title: 'Worship', links: [['/prayer', 'Prayer Times'], ['/qibla', 'Qibla'], ['/azkaar', 'Azkaar'], ['/tasbeeh', 'Tasbeeh'], ['/ramadan', 'Ramadan']] },
  { title: 'Learn', links: [['/learn/qaida', 'Qaida'], ['/learn/tajweed', 'Tajweed'], ['/guides', 'Islamic Guides'], ['/seerah', 'Seerah'], ['/hadith', 'Hadith']] },
];

// Where the texts, fonts and sounds come from
const CREDITS = [
  ['Quran text', 'Tanzil Uthmani, through alquran.cloud'],
  ['Quran font', 'KFGQPC Uthmanic Hafs, King Fahd Glorious Quran Printing Complex'],
  ['Tajweed colours and tafsir', 'Quran.com'],
  ['Translations', 'Sahih International, Fateh Muhammad Jalandhry'],
  ['Recitations', 'Islamic Network'],
];

export default function Footer() {
  const { t } = useTranslation();
  return (
    <footer className="footer">
      <div className="wrap">
        <div className="foot-grid">
          <div className="foot-about">
            <Link to="/" className="brand foot-brand"><b aria-hidden="true"><img src="/favicon.svg" alt="" width="40" height="40" /></b>NoorulQuran</Link>
            <p className="quran foot-ayah" lang="ar">إِنَّ هَٰذَا ٱلْقُرْءَانَ يَهْدِى لِلَّتِى هِىَ أَقْوَمُ</p>
            <p className="small muted">{t('Read, learn and memorize the Quran, keep your prayers and grow a little every day.')}</p>
            <span className="badge">{t('Free, with no ads')}</span>
          </div>
          {COLUMNS.map((c) => (
            <nav key={c.title} aria-label={t(c.title)}>
              <h4 className="foot-title">{t(c.title)}</h4>
              <ul>{c.links.map(([to, label]) => <li key={to}><Link to={to}>{t(label)}</Link></li>)}</ul>
            </nav>
          ))}
        </div>
        <div className="foot-credits">
          <h4 className="foot-title">{t('Sources and thanks')}</h4>
          <p className="small"><Link to="/sources">{t('See every source in detail')} →</Link></p>
          <ul dir="ltr">{CREDITS.map(([k, v]) => <li key={k}><strong>{k}</strong> · {v}</li>)}</ul>
        </div>
        <div className="foot-bottom">
          <span dir="ltr">© {new Date().getFullYear()} NoorulQuran</span>
          <span>{t('Made with care. Please remember us in your duas.')}</span>
        </div>
      </div>
    </footer>
  );
}
