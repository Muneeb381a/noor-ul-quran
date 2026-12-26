import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';
import duas from '../../data/duas.json';
import { QUOTES } from '../../data/verses';
import { useArabicSpeech } from '../../hooks/useArabicSpeech';
import { useLang } from '../../context/LanguageContext';
import { dailyDua } from '../../utils/dailyDua';
import { getReminder, saveReminder, remindersSupported, requestReminderPermission } from '../../services/reminder';
import { isNative } from '../../services/platform';
import ExactAlarmHint from '../../components/ExactAlarmHint';
import { Hero, Chips, Search, Card, Icon, Empty, En, Verse } from '../../components/ui';
import SourceNote from '../../components/SourceNote';

const CATEGORIES = Array.from(new Set(duas.map((d) => d.category)));

function loadFavorites() {
  try { return JSON.parse(localStorage.getItem('dua_favorites')) || []; } catch { return []; }
}

function DuaCard({ dua, isFav, onFav, speak, heading }) {
  const { t } = useTranslation();
  const { lang } = useLang();
  const [open, setOpen] = useState(false);
  const urdu = dua.translation_ur && <p className="ur" lang="ur" dir="rtl">{dua.translation_ur}</p>;
  const english = <En>{dua.translation_en}</En>;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(`${dua.arabic}\n\n${dua.transliteration}\n\n${lang === 'ur' && dua.translation_ur ? dua.translation_ur : dua.translation_en}`);
      toast.success(t('Copied'));
    } catch {
      toast.error(t('Could not copy'));
    }
  };

  return (
    <article className="card stack" style={{ gap: '.65rem' }}>
      {heading && <span className="badge gold" style={{ alignSelf: 'flex-start' }}>{heading}</span>}
      <div className="row between" style={{ flexWrap: 'nowrap' }}>
        <div className="grow">
          <h3 dir="ltr" style={{ textAlign: 'start' }}>{dua.title}</h3>
          <span className="badge">{t(dua.category)}</span>
          <span className="src-chip" dir="ltr" style={{ marginInlineStart: '.4rem' }}><Icon name="note" size={12} />{dua.source}</span>
        </div>
        <button type="button" className={`icon-btn${isFav ? ' fav' : ''}`} onClick={() => onFav(dua.id)}
          aria-pressed={isFav} aria-label={isFav ? t('Remove from favorites') : t('Add to favorites')}>
          <Icon name="heart" />
        </button>
      </div>
      <p className="arabic-box ar" lang="ar">{dua.arabic}</p>
      <En className="small muted"><em>{dua.transliteration}</em></En>
      {lang === 'ur' && urdu ? urdu : english}

      {open && (
        <>
          {lang === 'ur' ? urdu && english : urdu}
          {dua.explanation && <En className="small note">{dua.explanation}</En>}
          {dua.benefit && <En className="small note green">{dua.benefit}</En>}
        </>
      )}

      <div className="row between">
        <span className="small muted">{t('Translation written for the app, not yet checked by a scholar.')}</span>
        <div className="row" style={{ gap: '.2rem' }}>
          <button type="button" className="chip" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? t('Less') : t('More')}</button>
          <button type="button" className="icon-btn" onClick={() => speak(dua.arabic)} aria-label={t('Listen')}><Icon name="volume" /></button>
          <button type="button" className="icon-btn" onClick={copy} aria-label={t('Copy')}><Icon name="copy" /></button>
        </div>
      </div>
    </article>
  );
}

function Reminder() {
  const { t } = useTranslation();
  const [settings, setSettings] = useState(getReminder);

  if (!remindersSupported()) return null;

  const update = (next) => { saveReminder(next); setSettings(next); };
  const toggle = async () => {
    if (settings.enabled) return update({ ...settings, enabled: false });
    if (!(await requestReminderPermission())) {
      return toast.error(t('Notifications are blocked. Allow them in your settings.'));
    }
    update({ ...settings, enabled: true });
  };

  return (
    <Card>
      <div className="row between">
        <div className="row grow">
          <span className="tile"><Icon name="bell" /></span>
          <div className="grow">
            <strong>{t('Daily dua reminder')}</strong>
            <p className="small muted">{isNative ? t('Works even when the app is closed.') : t('Works while the app is open.')}</p>
          </div>
        </div>
        {settings.enabled && (
          <input type="time" className="input auto" aria-label={t('Reminder time')} value={settings.time}
            onChange={(e) => e.target.value && update({ ...settings, time: e.target.value })} />
        )}
        <button type="button" className={`btn${settings.enabled ? ' danger' : ' primary'}`} onClick={toggle}>
          {settings.enabled ? t('Turn off') : t('Turn on')}
        </button>
      </div>
      {settings.enabled && <ExactAlarmHint />}
    </Card>
  );
}

export default function DuasPage() {
  const { t } = useTranslation();
  const { speak } = useArabicSpeech();
  const [category, setCategory] = useState('all');
  const [query, setQuery] = useState('');
  const [favorites, setFavorites] = useState(loadFavorites);
  const today = dailyDua();

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return duas.filter((d) =>
      (category === 'all' || (category === 'favorites' ? favorites.includes(d.id) : d.category === category)) &&
      (!q || [d.title, d.arabic, d.transliteration, d.translation_en, d.translation_ur || '', d.category]
        .some((text) => text.toLowerCase().includes(q)))
    );
  }, [category, query, favorites]);

  const toggleFav = (id) => {
    const next = favorites.includes(id) ? favorites.filter((x) => x !== id) : [...favorites, id];
    localStorage.setItem('dua_favorites', JSON.stringify(next));
    setFavorites(next);
  };

  const card = (dua, heading) => (
    <DuaCard key={dua.id} dua={dua} heading={heading} isFav={favorites.includes(dua.id)} onFav={toggleFav} speak={speak} />
  );

  return (
    <>
      <Hero back={{ to: '/learn', label: t('Learn') }} title={t('Duas & Adhkar')} arabic="ادعية مأثورة"
        subtitle={t('{{n}} duas in {{c}} categories', { n: duas.length, c: CATEGORIES.length })} />
      <div className="toolbar">
        <div className="wrap stack" style={{ gap: '.5rem' }}>
          <Search value={query} onChange={setQuery} placeholder={t('Search duas...')} />
          <Chips value={category} onChange={setCategory} items={[
            { id: 'all', label: t('All') },
            { id: 'favorites', label: `${t('Favorites')} (${favorites.length})` },
            ...CATEGORIES.map((c) => ({ id: c, label: t(c) })),
          ]} />
        </div>
      </div>

      <div className="wrap section stack">
        {category === 'all' && !query && (
          <>
            <Link to="/my-duas" className="btn"><Icon name="heart" size={18} />{t('My Duas')}</Link>
            <Reminder />
            {card(today, t("Today's dua"))}
          </>
        )}
        {filtered.length === 0 && <Empty title={t('No duas found')} />}
        <div className="grid" style={{ alignItems: 'start' }}>{filtered.map((d) => card(d))}</div>
        <SourceNote ids={['duas']} />
        <div className="card"><Verse verse={QUOTES.duas} /></div>
      </div>
    </>
  );
}
