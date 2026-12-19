import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useQuery } from '@tanstack/react-query';
import { getAllSurahs, getSurahArabic } from '../../services/quranService';
import { loadHifzTest, saveHifzTest, pickAyat } from '../../services/hifzTest';
import { stripBismillah, toArabicDigits } from '../../utils/quranHelpers';
import { Hero, Card, Icon } from '../../components/ui';

const COUNTS = [5, 10, 20];

export default function HifzTestPage() {
  const { t } = useTranslation();
  const [stats, setStats] = useState(loadHifzTest);
  const [surah, setSurah] = useState(1);
  const [range, setRange] = useState({ surah: 1, from: 1, to: null });
  const [count, setCount] = useState(5);
  const [run, setRun] = useState(null); // {ids, index, shown, results}

  const list = useQuery({ queryKey: ['surahs'], queryFn: getAllSurahs, staleTime: Infinity });
  const data = useQuery({ queryKey: ['surah-ar', surah], queryFn: () => getSurahArabic(surah), staleTime: Infinity });
  const info = list.data?.find((s) => s.number === surah);
  const total = info?.numberOfAyahs || 0;
  const mineRange = range.surah === surah ? range : { from: 1, to: null };
  const from = Math.min(mineRange.from, total || 1);
  const to = Math.min(mineRange.to ?? total, total || 1);
  const setFrom = (v) => setRange({ surah, from: v, to: mineRange.to });
  const setTo = (v) => setRange({ surah, from: mineRange.from, to: v });

  const texts = useMemo(() => {
    const m = {};
    for (const a of data.data?.ayahs || []) m[a.numberInSurah] = a.numberInSurah === 1 ? stripBismillah(a.text, surah) : a.text;
    return m;
  }, [data.data, surah]);

  const mine = stats.surahs[surah];
  const available = Math.max(0, to - Math.max(2, from) + 1);
  const start = () => {
    const ids = pickAyat(from, to, Math.min(count, available), mine?.weak || []);
    setRun({ ids, index: 0, shown: false, results: [] });
  };
  const finished = run && run.index >= run.ids.length;
  const ask = run && !finished ? run.ids[run.index] : null;

  const answer = (knew) => {
    const results = [...run.results, { ayah: ask, knew }];
    if (run.index + 1 >= run.ids.length) setStats(saveHifzTest(surah, results));
    setRun({ ...run, index: run.index + 1, shown: false, results });
  };

  return (
    <>
      <Hero back={{ to: '/quran', label: t('The Noble Quran') }} title={t('Hifz Test')} arabic="اختبار الحفظ"
        subtitle={t('Hear the ayah before, recite the next one from memory, then check yourself.')} />
      <div className="wrap narrow section stack">
        {!run && (
          <Card>
            <div className="stack">
              <label className="field"><span>{t('Surah')}</span>
                <select value={surah} onChange={(e) => setSurah(Number(e.target.value))} aria-label={t('Surah')}>
                  {(list.data || []).map((s) => <option key={s.number} value={s.number}>{s.number}. {s.englishName}</option>)}
                </select>
              </label>
              <div className="row">
                <label className="field grow"><span>{t('From ayah')}</span>
                  <input type="number" min="1" max={total} value={from} onChange={(e) => setFrom(Math.min(Math.max(1, Number(e.target.value) || 1), total))} />
                </label>
                <label className="field grow"><span>{t('To ayah')}</span>
                  <input type="number" min="1" max={total} value={to} onChange={(e) => setTo(Math.min(Math.max(1, Number(e.target.value) || 1), total))} />
                </label>
              </div>
              <div className="row" role="group" aria-label={t('Questions')}>
                {COUNTS.map((c) => (
                  <button key={c} type="button" className={`btn${count === c ? ' primary' : ''}`} aria-pressed={count === c} onClick={() => setCount(c)}>{c}</button>
                ))}
              </div>
              {mine && (
                <p className="small muted" data-testid="hifz-test-stats">
                  {t('Your answers in this surah: {{k}} of {{n}} right.', { k: mine.knew, n: mine.tried })}
                  {mine.weak.length > 0 && ` ${t('Ayat to revise: {{list}}', { list: mine.weak.join(', ') })}`}
                </p>
              )}
              {available < 1 && <p className="note">{t('Pick a range with at least two ayat.')}</p>}
              <button type="button" className="btn primary" disabled={available < 1 || data.isLoading} onClick={start}>
                <Icon name="play" size={18} />{t('Start test')}
              </button>
            </div>
          </Card>
        )}

        {ask && (
          <Card>
            <div className="stack" data-testid="hifz-test-card">
              <p className="small muted">{t('Question {{n}} of {{total}}', { n: run.index + 1, total: run.ids.length })}</p>
              <div className="bar" role="progressbar" aria-valuenow={run.index} aria-valuemin="0" aria-valuemax={run.ids.length} aria-label={t('Hifz Test')}>
                <i style={{ width: `${(run.index / run.ids.length) * 100}%` }} />
              </div>
              <p className="small muted">{t('Ayah {{n}}', { n: ask - 1 })}</p>
              <p className="quran" lang="ar" dir="rtl">{texts[ask - 1]} <span className="ayah-end">﴿{toArabicDigits(ask - 1)}﴾</span></p>
              <p className="note">{t('Now recite ayah {{n}} from memory.', { n: ask })}</p>
              {!run.shown ? (
                <button type="button" className="btn primary" onClick={() => setRun({ ...run, shown: true })}>{t('Show the next ayah')}</button>
              ) : (
                <>
                  <p className="quran" lang="ar" dir="rtl" data-testid="hifz-test-answer">{texts[ask]} <span className="ayah-end">﴿{toArabicDigits(ask)}﴾</span></p>
                  <div className="row">
                    <button type="button" className="btn primary" onClick={() => answer(true)}><Icon name="check" size={18} />{t('I knew it')}</button>
                    <button type="button" className="btn" onClick={() => answer(false)}>{t('Not yet')}</button>
                  </div>
                </>
              )}
            </div>
          </Card>
        )}

        {finished && (
          <Card title={t('Your result')}>
            <div className="stack">
              <p className="lead" data-testid="hifz-test-score">{t('{{n}} of {{total}} right', { n: run.results.filter((r) => r.knew).length, total: run.results.length })}</p>
              {run.results.some((r) => !r.knew) && (
                <p className="note">{t('Ayat to revise: {{list}}', { list: run.results.filter((r) => !r.knew).map((r) => r.ayah).join(', ') })}</p>
              )}
              <div className="row">
                <button type="button" className="btn primary" onClick={start}>{t('Test again')}</button>
                <button type="button" className="btn" onClick={() => setRun(null)}>{t('Change surah')}</button>
              </div>
            </div>
          </Card>
        )}
      </div>
    </>
  );
}
