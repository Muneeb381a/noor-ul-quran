import { useTranslation } from 'react-i18next';

const clock = (seconds) => {
  const s = Math.max(0, Math.floor(seconds || 0));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};

const label = (t, { playingAll, ayahNumber, index, count, round, rounds }) => {
  if (!playingAll) return t('Ayah {{n}}', { n: ayahNumber });
  if (rounds !== 1) return t('Ayah {{n}} · round {{r}} of {{R}}', { n: ayahNumber, r: round, R: rounds === 0 ? '∞' : rounds });
  return t('Ayah {{n}} · {{i}} of {{c}}', { n: ayahNumber, i: index + 1, c: count });
};

// A bar for the ayah that is playing, and "ayah 3 of 7" when the whole surah is played
export default function AudioProgress({ position, playingAll, ayahNumber, onSeek }) {
  const { t } = useTranslation();
  const { time, duration, index, count, round, rounds } = position;
  return (
    <div className="seek-row" dir="ltr">
      <span className="seek-label">{label(t, { playingAll, ayahNumber, index, count, round, rounds })}</span>
      <input type="range" className="seek" min="0" max={duration || 1} step="0.1" value={Math.min(time, duration || 1)}
        disabled={!duration} aria-label={t('Audio position')} aria-valuetext={`${clock(time)} / ${clock(duration)}`}
        onChange={(e) => onSeek(Number(e.target.value))} />
      <span className="seek-time">{clock(time)} / {clock(duration)}</span>
    </div>
  );
}
