import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useTranslation } from 'react-i18next';
import { useLang } from '../context/LanguageContext';
import { refOfDay } from '../data/ayahOfDay';
import { QUOTES } from '../data/verses';
import { SURAH_NAMES } from '../data/surahs';
import { stripBismillah } from '../utils/quranHelpers';
import { shareAyah } from '../utils/shareAyah';
import { Icon } from './ui';

const load = (ref) =>
  axios.get(`https://api.alquran.cloud/v1/ayah/${ref}/editions/quran-uthmani,en.sahih,ur.jalandhry`).then((r) => {
    const [arabic, en, ur] = r.data.data;
    const [surah, ayah] = ref.split(':').map(Number);
    return { surah, ayah, arabic: ayah === 1 ? stripBismillah(arabic.text, surah) : arabic.text, en: en.text, ur: ur.text };
  });

export default function AyahOfDay() {
  const { t } = useTranslation();
  const { lang } = useLang();
  const ref = refOfDay();
  const { data, isError } = useQuery({ queryKey: ['ayah-of-day', ref], queryFn: () => load(ref), staleTime: Infinity, retry: 1 });
  const urdu = lang === 'ur';

  // Offline and not yet loaded: show a saved verse instead of an empty box
  if (isError || !data) {
    return (
      <figure className="verse">
        <p className="quran" lang="ar">{QUOTES.recite.arabic}</p>
        <p className={urdu ? 'ur center' : 'en center'} dir={urdu ? 'rtl' : 'ltr'}>{urdu ? QUOTES.recite.ur : QUOTES.recite.en}</p>
        <figcaption className="small muted" dir="ltr">{QUOTES.recite.ref}</figcaption>
      </figure>
    );
  }

  const name = SURAH_NAMES[data.surah - 1];
  const share = async () => {
    try {
      const result = await shareAyah({
        arabic: data.arabic, translation: urdu ? data.ur : data.en, rtlTranslation: urdu, reference: `${name} ${data.surah}:${data.ayah}`,
      });
      if (result === 'saved') toast.success(t('Image saved'));
    } catch (err) {
      if (err?.name !== 'AbortError' && !/cancel/i.test(err?.message || '')) toast.error(t('Could not share this ayah.'));
    }
  };

  return (
    <figure className="verse">
      <figcaption className="eyebrow">{t('Ayah of the day')}</figcaption>
      <p className="quran" lang="ar">{data.arabic}</p>
      <p className={urdu ? 'ur center' : 'en center'} dir={urdu ? 'rtl' : 'ltr'}>{urdu ? data.ur : data.en}</p>
      <div className="row" style={{ justifyContent: 'center' }}>
        <Link to={`/quran/${data.surah}?ayah=${data.ayah}`} className="badge green" dir="ltr">{name} {data.surah}:{data.ayah}</Link>
        <button type="button" className="icon-btn" onClick={share} aria-label={t('Share this ayah')}><Icon name="share" size={18} /></button>
      </div>
    </figure>
  );
}
