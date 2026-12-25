import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { getTafsir } from '../../services/quranService';
import { useLang } from '../../context/LanguageContext';
import { Sheet, Empty } from '../ui';

const TAFSIRS = [
  { id: 159, lang: 'ur', name: 'بیان القرآن — ڈاکٹر اسرار احمد' },
  { id: 160, lang: 'ur', name: 'تفسیر ابن کثیر' },
  { id: 818, lang: 'ur', name: 'تذکیر القرآن — مولانا وحید الدین خان' },
  { id: 169, lang: 'en', name: 'Ibn Kathir (abridged)' },
  { id: 168, lang: 'en', name: "Ma'arif al-Qur'an" },
];

// The text arrives as HTML. Only its text is used, so nothing in it can run.
function toBlocks(html) {
  const body = new DOMParser().parseFromString(html, 'text/html').body;
  const blocks = [];
  const walk = (node) => {
    for (const child of node.childNodes) {
      if (child.nodeType === Node.ELEMENT_NODE && child.matches('div, section, ul, ol')) { walk(child); continue; }
      const text = child.textContent.trim();
      if (text) blocks.push({ heading: /^H\d$/.test(child.nodeName), text });
    }
  };
  walk(body);
  return blocks;
}

export default function TafsirSheet({ surah, ayah, onClose }) {
  const { t } = useTranslation();
  const { lang } = useLang();
  const [id, setId] = useState(() => {
    const saved = Number(localStorage.getItem('nq_tafsir'));
    return TAFSIRS.find((x) => x.id === saved)?.id || (lang === 'ur' ? 159 : 169);
  });
  const tafsir = TAFSIRS.find((x) => x.id === id);
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['tafsir', id, surah, ayah],
    queryFn: () => getTafsir(id, surah, ayah),
    staleTime: Infinity,
  });

  const choose = (value) => { localStorage.setItem('nq_tafsir', value); setId(value); };
  const covered = Object.keys(data?.verses || {}).map((key) => Number(key.split(':')[1]));
  const blocks = data?.text ? toBlocks(data.text) : [];
  const urdu = tafsir.lang === 'ur';

  return (
    <Sheet title={`${t('Tafseer')} ${surah}:${ayah}`} onClose={onClose}>
      <div className="stack">
        <select className="input" aria-label={t('Tafseer')} value={id} onChange={(e) => choose(Number(e.target.value))}>
          {TAFSIRS.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
        </select>
        {covered.length > 1 && <p className="note small">{t('This commentary covers ayat {{from}} to {{to}}.', { from: covered[0], to: covered.at(-1) })}</p>}
        <p className="small muted">{t('Source')}: {TAFSIRS.find((x) => x.id === id)?.name} · Quran.com · <Link to="/sources#tafsir">{t('Details')}</Link></p>
        {isLoading && <div className="skeleton" style={{ height: 160 }} />}
        {isError && (
          <Empty icon="alert" title={t('Could not load. Check your connection.')}>
            <button type="button" className="btn" onClick={() => refetch()}>{t('Try again')}</button>
          </Empty>
        )}
        {data && !blocks.length && <Empty title={t('No commentary for this ayah in this Tafseer.')} />}
        <div className={urdu ? 'ur tafsir' : 'en tafsir'} lang={tafsir.lang} dir={urdu ? 'rtl' : 'ltr'}>
          {blocks.map((block, i) => block.heading
            ? <h3 key={i}>{block.text}</h3>
            : <p key={i} dir="auto">{block.text}</p>)}
        </div>
        {blocks.length > 0 && <p className="small muted" dir="ltr">Source: Quran.com</p>}
      </div>
    </Sheet>
  );
}
