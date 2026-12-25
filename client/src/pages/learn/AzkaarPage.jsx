import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import duas from '../../data/duas.json';
import { useLang } from '../../context/LanguageContext';
import { SETS, load, toggle, isDone, streak, todayKey } from '../../services/azkaar';
import { Hero, Card, Icon, Stat } from '../../components/ui';
import SourceNote from '../../components/SourceNote';

const byId = Object.fromEntries(duas.map((d) => [d.id, d]));

export default function AzkaarPage() {
  const { t } = useTranslation();
  const { lang } = useLang();
  const [state, setState] = useState(load);
  const key = todayKey();
  const urdu = lang === 'ur';

  return (
    <>
      <Hero back={{ to: '/learn', label: t('Learn') }} title={t('Daily Azkaar')} arabic="أذكار الصباح والمساء"
        subtitle={t('Tick each dhikr after you read it. A new list starts every day.')} />
      <div className="wrap narrow section stack">
        <Stat icon="flame" value={streak(state)} label={t('Day Streak')} />
        {Object.keys(SETS).map((set) => (
          <Card key={set} title={`${t(set === 'morning' ? 'Morning' : 'Evening')}${isDone(state, set) ? ' ✓' : ''}`}>
            <div className="list">
              {SETS[set].map((id) => {
                const dua = byId[id];
                const done = !!state[key]?.[set]?.includes(id);
                return (
                  <div key={id} className="stack" style={{ gap: '.4rem', paddingBlock: '.7rem' }}>
                    <div className="row between">
                      <strong>{dua.title}</strong>
                      <button type="button" className={`icon-btn${done ? ' on' : ''}`} aria-pressed={done}
                        aria-label={`${dua.title}: ${t('done')}`} onClick={() => setState(toggle(state, set, id))}>
                        <Icon name="check" size={18} />
                      </button>
                    </div>
                    <p className="ar" lang="ar" dir="rtl" style={{ fontSize: '1.4rem' }}>{dua.arabic}</p>
                    <p className={urdu ? 'ur' : 'en'} dir={urdu ? 'rtl' : 'ltr'}>{urdu ? dua.translation_ur : dua.translation_en}</p>
                  </div>
                );
              })}
            </div>
          </Card>
        ))}
        <SourceNote ids={['duas']} />
      </div>
    </>
  );
}
