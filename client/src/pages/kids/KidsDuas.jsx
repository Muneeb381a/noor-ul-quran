import { useSyncExternalStore } from 'react';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';
import duas from '../../data/duas.json';
import { KIDS_DUAS } from '../../data/kids';
import { useArabicSpeech } from '../../hooks/useArabicSpeech';
import { useLang } from '../../context/LanguageContext';
import { getKids, subscribeKids, tickDua, duaDoneToday, addStars } from '../../services/kids';
import { useState } from 'react';
import { Hero, Card, Icon } from '../../components/ui';
import Mascot from '../../components/kids/Mascot';
import SourceNote from '../../components/SourceNote';

export default function KidsDuas() {
  const { t } = useTranslation();
  const { lang } = useLang();
  const { speak } = useArabicSpeech();
  const k = useSyncExternalStore(subscribeKids, getKids);
  const list = KIDS_DUAS.map((id) => duas.find((d) => d.id === id)).filter(Boolean);
  const [feel, setFeel] = useState({ kind: 'cheer', n: 0 });
  const doneCount = list.filter((d) => duaDoneToday(k, d.id)).length;

  const said = (d) => { if (tickDua(d.id)) { addStars(1); toast(t('+1 star'), { icon: '★', duration: 1200 }); setFeel((f) => ({ kind: 'cheer', n: f.n + 1 })); } };

  return (
    <>
      <Hero back={{ to: '/kids', label: t('Kids corner') }} title={t('My daily duas')} arabic="أدعيتي اليومية"
        subtitle={t('Say the dua at the right time, then tap "I said it".')} />
      <div className="wrap narrow section stack">
        <div className="kids-mascot-row"><Mascot size={110} react={feel} /></div>
        <p className="small muted" data-testid="kids-dua-count">{t('{{n}} of {{total}} said today', { n: doneCount, total: list.length })}</p>
        {list.map((d) => {
          const ok = duaDoneToday(k, d.id);
          return (
            <Card key={d.id} className={ok ? 'kids-ayah done' : 'kids-ayah'}>
              <div className="stack">
                <strong>{d.title}</strong>
                <p className="quran" lang="ar" dir="rtl">{d.arabic}</p>
                <p className="small" dir="ltr" style={{ textAlign: 'start' }}>{d.transliteration}</p>
                <p className="muted small" dir="auto">{lang === 'ur' ? d.translation_ur : d.translation_en}</p>
                <div className="row">
                  <button type="button" className="btn" onClick={() => speak(d.arabic)}><Icon name="play" size={18} />{t('Listen')}</button>
                  <button type="button" className={`btn${ok ? '' : ' gold'}`} disabled={ok} onClick={() => said(d)} data-testid={`dua-${d.id}`}>
                    <Icon name="check" size={18} />{ok ? t('Said today') : t('I said it')}
                  </button>
                </div>
              </div>
            </Card>
          );
        })}
        <SourceNote ids={['duas','written']} />
      </div>
    </>
  );
}
