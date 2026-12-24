import { useState, useSyncExternalStore } from 'react';
import { useTranslation } from 'react-i18next';
import { getAudioPrefs, subscribeAudioPrefs, saveAudioPrefs, RATES, REPEATS, GAPS } from '../../services/audioPrefs';
import { Sheet, Chips, Icon } from '../ui';

const times = (t, n) => (n === 0 ? t('Without end') : n === 1 ? t('Once') : t('{{n}} times', { n }));

// Repeat one ayah or a range, slowly if needed, with a pause to say it yourself. For learning and hifz.
export default function RepeatSheet({ count, initialFrom, initialTo, onStart, onClose }) {
  const { t } = useTranslation();
  const prefs = useSyncExternalStore(subscribeAudioPrefs, getAudioPrefs);
  const [from, setFrom] = useState(initialFrom);
  const [to, setTo] = useState(initialTo);
  const options = Array.from({ length: count }, (_, i) => i + 1);

  const changeFrom = (v) => { setFrom(v); if (to < v) setTo(v); };
  const changeTo = (v) => { setTo(v); if (from > v) setFrom(v); };
  const single = from === to;
  // an endless repeat of a whole range makes no sense for "each"; the page keeps it to one ayah
  const eachItems = REPEATS.filter((n) => n !== 0 || single);
  const each = !single && prefs.each === 0 ? 1 : prefs.each;

  const go = () => {
    onStart({ from, to, each, rounds: single && each === 0 ? 1 : prefs.rounds, gap: prefs.gap });
  };

  return (
    <Sheet title={t('Repeat and practice')} onClose={onClose}>
      <div className="stack">
        <div className="range-row" dir="ltr">
          <label className="field">
            <span>{t('From ayah')}</span>
            <select className="input" value={from} onChange={(e) => changeFrom(Number(e.target.value))}>
              {options.map((n) => <option key={n} value={n}>{n}</option>)}
            </select>
          </label>
          <label className="field">
            <span>{t('To ayah')}</span>
            <select className="input" value={to} onChange={(e) => changeTo(Number(e.target.value))}>
              {options.map((n) => <option key={n} value={n}>{n}</option>)}
            </select>
          </label>
        </div>

        <div className="field">
          <span>{t('Repeat each ayah')}</span>
          <Chips value={each} onChange={(v) => saveAudioPrefs({ each: v })}
            items={eachItems.map((n) => ({ id: n, label: n === 0 ? '∞' : `${n}×` }))} />
        </div>

        {!single && (
          <div className="field">
            <span>{t('Repeat the whole range')}</span>
            <Chips value={prefs.rounds} onChange={(v) => saveAudioPrefs({ rounds: v })}
              items={REPEATS.map((n) => ({ id: n, label: n === 0 ? '∞' : `${n}×` }))} />
          </div>
        )}

        <div className="field">
          <span>{t('Speed')}</span>
          <Chips value={prefs.rate} onChange={(v) => saveAudioPrefs({ rate: v })}
            items={RATES.map((n) => ({ id: n, label: `${n}×` }))} />
        </div>

        <div className="field">
          <span>{t('Pause after each ayah, to repeat it yourself')}</span>
          <Chips value={prefs.gap} onChange={(v) => saveAudioPrefs({ gap: v })}
            items={GAPS.map((n) => ({ id: n, label: n === 0 ? t('None') : `${n} ${t('sec')}` }))} />
        </div>

        <p className="small muted">
          {single
            ? t('Ayah {{a}}, {{times}}.', { a: from, times: times(t, each) })
            : t('Ayat {{a}} to {{b}}, each {{times}}, the whole range {{all}}.', { a: from, b: to, times: times(t, each), all: times(t, prefs.rounds) })}
        </p>

        <button type="button" className="btn primary" onClick={go}><Icon name="play" size={18} />{t('Start')}</button>
      </div>
    </Sheet>
  );
}
