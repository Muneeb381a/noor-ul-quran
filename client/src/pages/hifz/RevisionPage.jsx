import { useMemo, useState, useSyncExternalStore } from 'react';
import { useTranslation } from 'react-i18next';
import { useQuery } from '@tanstack/react-query';
import { getAllSurahs, getSurahArabic } from '../../services/quranService';
import {
  getPortions, subscribePortions, addPortion, gradePortion, removePortion, snoozePortion,
  dueList, dayKey, daysBetween, previewDays, revisedToday, GRADES, MAX_PORTIONS,
} from '../../services/hifzRevision';
import { useAudio } from '../../hooks/useAudio';
import { SURAH_NAMES } from '../../data/surahs';
import { stripBismillah, toArabicDigits } from '../../utils/quranHelpers';
import { Hero, Card, Stat, Empty, Icon } from '../../components/ui';

const GRADE_LABEL = { again: 'Forgot', hard: 'Hard', good: 'Good', easy: 'Easy' };
const SHOW_MAX = 30; // longest portion shown in full on one card

function When({ due, today }) {
  const { t } = useTranslation();
  const d = daysBetween(today, due);
  if (d <= 0) return t('Today');
  if (d === 1) return t('Tomorrow');
  return t('In {{n}} days', { n: d });
}

// One portion being revised: the first ayah is the cue, the rest appears when asked for
function ReviewCard({ portion, onGrade, onSnooze, today }) {
  const { t } = useTranslation();
  const [shown, setShown] = useState(false);
  const { playAll, stop, playingAll } = useAudio();
  const data = useQuery({ queryKey: ['surah-ar', portion.surah], queryFn: () => getSurahArabic(portion.surah), staleTime: Infinity });
  const ayahs = useMemo(
    () => (data.data?.ayahs || []).filter((a) => a.numberInSurah >= portion.from && a.numberInSurah <= portion.to),
    [data.data, portion.from, portion.to],
  );
  const text = (a) => (a.numberInSurah === 1 ? stripBismillah(a.text, portion.surah) : a.text);
  const first = ayahs[0];
  const count = portion.to - portion.from + 1;

  return (
    <Card>
      <div className="stack" data-testid="rev-card">
        <div>
          <strong dir="ltr">{SURAH_NAMES[portion.surah - 1]} {portion.surah}:{portion.from}{count > 1 ? `–${portion.to}` : ''}</strong>
          <p className="small muted">{t('{{n}} ayat', { n: count })}</p>
        </div>
        {first && <p className="quran" lang="ar" dir="rtl">{text(first)} <span className="ayah-end">﴿{toArabicDigits(first.numberInSurah)}﴾</span></p>}
        {!shown ? (
          <>
            <p className="note">{t('Recite the whole portion from memory, then check yourself.')}</p>
            <div className="row">
              <button type="button" className="btn primary" onClick={() => setShown(true)} disabled={data.isLoading}>{t('Show the portion')}</button>
              <button type="button" className="btn" onClick={onSnooze}>{t('Not today')}</button>
            </div>
          </>
        ) : (
          <>
            {count > SHOW_MAX
              ? <p className="note">{t('This portion is long. Check it in the reader.')}</p>
              : ayahs.slice(1).map((a) => (
                <p key={a.number} className="quran" lang="ar" dir="rtl">{text(a)} <span className="ayah-end">﴿{toArabicDigits(a.numberInSurah)}﴾</span></p>
              ))}
            <button type="button" className="btn" onClick={() => (playingAll ? stop() : playAll(ayahs.map((a) => a.number)))}>
              <Icon name={playingAll ? 'stop' : 'play'} size={18} />{playingAll ? t('Stop') : t('Listen')}
            </button>
            <p className="small muted">{t('How did it go?')}</p>
            <div className="rev-grades">
              {GRADES.map((g) => (
                <button key={g} type="button" className={`btn rev-${g}`} onClick={() => { stop(); onGrade(g); }}>
                  <span>{t(GRADE_LABEL[g])}</span>
                  <small>{t('{{n}} d', { n: previewDays(portion, g, today) })}</small>
                </button>
              ))}
            </div>
          </>
        )}
      </div>
    </Card>
  );
}

export default function RevisionPage() {
  const { t } = useTranslation();
  const portions = useSyncExternalStore(subscribePortions, getPortions);
  const today = dayKey();
  const [session, setSession] = useState(null); // { ids, done }
  const [surah, setSurah] = useState(1);
  const [from, setFrom] = useState(1);
  const [to, setTo] = useState(7);
  const [warn, setWarn] = useState('');

  const list = useQuery({ queryKey: ['surahs'], queryFn: getAllSurahs, staleTime: Infinity });
  const total = list.data?.find((s) => s.number === surah)?.numberOfAyahs || 286;
  const due = dueList(portions, today);
  const clamp = (v) => Math.min(Math.max(1, Number(v) || 1), total);

  const pickSurah = (n) => {
    const max = list.data?.find((s) => s.number === n)?.numberOfAyahs || 286;
    setSurah(n); setFrom(1); setTo(Math.min(max, 10)); setWarn('');
  };
  const add = () => {
    const f = clamp(from); const e = clamp(to);
    if (e < f) { setWarn(t('The last ayah must come after the first.')); return; }
    if (!addPortion(surah, f, e, today)) { setWarn(portions.length >= MAX_PORTIONS ? t('The list is full.') : t('This portion is already in your plan.')); return; }
    setWarn('');
  };

  const start = () => setSession({ ids: due.map((p) => p.id), done: 0 });
  const current = session && portions.find((p) => p.id === session.ids[session.done]);
  const finished = session && session.done >= session.ids.length;
  const next = () => setSession((s) => ({ ...s, done: s.done + 1 }));

  return (
    <>
      <Hero back={{ to: '/hifz-test', label: t('Hifz Test') }} title={t('Revision plan')} arabic="خطة المراجعة"
        subtitle={t('Add what you have memorised. The app tells you when to revise each part, before you forget it.')} />
      <div className="wrap narrow section stack">
        {!session && (
          <>
            <div className="stats">
              <Stat icon="calendar" value={due.length} label={t('Due today')} />
              <Stat icon="check" value={revisedToday(portions, today)} label={t('Revised today')} />
              <Stat icon="list" value={portions.length} label={t('Portions')} />
            </div>
            <Card>
              <div className="stack">
                {due.length > 0
                  ? <p className="lead" data-testid="rev-due">{t('{{n}} to revise today', { n: due.length })}</p>
                  : <p className="lead" data-testid="rev-due">{portions.length ? t('Nothing is due today. Well done.') : t('Your plan is empty.')}</p>}
                <button type="button" className="btn primary" disabled={!due.length} onClick={start}><Icon name="play" size={18} />{t('Start revision')}</button>
              </div>
            </Card>

            <Card title={t('Add a portion you have memorised')}>
              <div className="stack">
                <label className="field"><span>{t('Surah')}</span>
                  <select value={surah} onChange={(e) => pickSurah(Number(e.target.value))} aria-label={t('Surah')}>
                    {(list.data || []).map((s) => <option key={s.number} value={s.number}>{s.number}. {s.englishName}</option>)}
                  </select>
                </label>
                <div className="row">
                  <label className="field grow"><span>{t('From ayah')}</span>
                    <input type="number" min="1" max={total} value={from} onChange={(e) => setFrom(e.target.value)} onBlur={() => setFrom(clamp(from))} />
                  </label>
                  <label className="field grow"><span>{t('To ayah')}</span>
                    <input type="number" min="1" max={total} value={to} onChange={(e) => setTo(e.target.value)} onBlur={() => setTo(clamp(to))} />
                  </label>
                </div>
                {warn && <p className="note" role="alert">{warn}</p>}
                <button type="button" className="btn" onClick={add}><Icon name="plus" size={18} />{t('Add to plan')}</button>
              </div>
            </Card>

            <Card title={t('Your plan')}>
              {portions.length === 0
                ? <Empty icon="book" title={t('Nothing here yet')} text={t('Add the surahs or ayat you know by heart.')} />
                : (
                  <div className="list">
                    {[...portions].sort((a, b) => a.due.localeCompare(b.due) || a.surah - b.surah || a.from - b.from).map((p) => (
                      <div key={p.id} className="row between" style={{ paddingBlock: '.4rem' }}>
                        <div className="grow">
                          <strong dir="ltr" style={{ display: 'block', textAlign: 'start' }}>{SURAH_NAMES[p.surah - 1]} {p.surah}:{p.from}{p.to > p.from ? `–${p.to}` : ''}</strong>
                          <span className="small muted"><When due={p.due} today={today} /></span>
                        </div>
                        <button type="button" className="icon-btn" aria-label={t('Remove {{name}}', { name: `${SURAH_NAMES[p.surah - 1]} ${p.from}-${p.to}` })}
                          onClick={() => removePortion(p.id)}><Icon name="close" size={18} /></button>
                      </div>
                    ))}
                  </div>
                )}
            </Card>
          </>
        )}

        {session && !finished && current && (
          <>
            <p className="small muted">{t('{{n}} of {{total}}', { n: session.done + 1, total: session.ids.length })}</p>
            <div className="bar" role="progressbar" aria-valuenow={session.done} aria-valuemin="0" aria-valuemax={session.ids.length} aria-label={t('Revision plan')}>
              <i style={{ width: `${(session.done / session.ids.length) * 100}%` }} />
            </div>
            <ReviewCard key={current.id} portion={current} today={today}
              onGrade={(g) => { gradePortion(current.id, g, today); next(); }}
              onSnooze={() => { snoozePortion(current.id, 1, today); next(); }} />
          </>
        )}
        {session && !finished && !current && <button type="button" className="btn" onClick={next}>{t('Next')}</button>}

        {finished && (
          <Card title={t('Revision finished')}>
            <div className="stack">
              <p className="lead" data-testid="rev-done">{t('Masha Allah. Come back tomorrow for the next ones.')}</p>
              <button type="button" className="btn primary" onClick={() => setSession(null)}>{t('Back to my plan')}</button>
            </div>
          </Card>
        )}
      </div>
    </>
  );
}
