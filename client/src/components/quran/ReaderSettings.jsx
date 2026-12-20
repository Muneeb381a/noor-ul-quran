import { useSyncExternalStore } from 'react';
import { useTranslation } from 'react-i18next';
import { getReaderPrefs, subscribeReaderPrefs, saveReaderPrefs, resetReaderPrefs, SIZE_RANGE, LINE_HEIGHTS } from '../../services/readerPrefs';
import { Sheet, Chips } from '../ui';

// A line of Al-Fatiha shown at the chosen size and spacing
const SAMPLE = 'ٱلۡحَمۡدُ لِلَّهِ رَبِّ ٱلۡعَٰلَمِينَ';

export default function ReaderSettings({ onClose }) {
  const { t } = useTranslation();
  const prefs = useSyncExternalStore(subscribeReaderPrefs, getReaderPrefs);

  return (
    <Sheet title={t('Reading settings')} onClose={onClose}>
      <div className="stack">
        <div className="reader-preview" dir="rtl">
          <p className="quran" lang="ar" style={{ fontSize: prefs.size, lineHeight: LINE_HEIGHTS[prefs.lineHeight] }}>{SAMPLE}</p>
        </div>

        <label className="field">
          <span>{t('Arabic size')}: <strong dir="ltr">{prefs.size}</strong></span>
          <input type="range" min={SIZE_RANGE.min} max={SIZE_RANGE.max} step={SIZE_RANGE.step} dir="ltr" value={prefs.size}
            aria-label={t('Arabic size')} onChange={(e) => saveReaderPrefs({ size: Number(e.target.value) })} />
        </label>

        <div className="field">
          <span>{t('Line spacing')}</span>
          <Chips value={prefs.lineHeight} onChange={(lineHeight) => saveReaderPrefs({ lineHeight })} items={[
            { id: 'compact', label: t('Tight') }, { id: 'normal', label: t('Normal') }, { id: 'relaxed', label: t('Relaxed') },
          ]} />
        </div>

        <div className="field">
          <span>{t('Tajweed colours')}</span>
          <Chips value={prefs.tajweed ? 'on' : 'off'} onChange={(v) => saveReaderPrefs({ tajweed: v === 'on' })} items={[
            { id: 'off', label: t('Off') }, { id: 'on', label: t('On') },
          ]} />
        </div>

        <div className="field">
          <span>{t('Translation language')}</span>
          <Chips value={prefs.lang} onChange={(lang) => saveReaderPrefs({ lang })} items={[
            { id: 'both', label: t('Urdu and English') }, { id: 'ur', label: t('Urdu only') }, { id: 'en', label: t('English only') },
          ]} />
        </div>

        <div className="field">
          <span>{t('Translation size')}</span>
          <Chips value={prefs.transSize} onChange={(transSize) => saveReaderPrefs({ transSize })} items={[
            { id: 'm', label: t('Normal') }, { id: 'l', label: t('Large') }, { id: 'xl', label: t('Extra large') },
          ]} />
        </div>

        <button type="button" className="btn" onClick={resetReaderPrefs}>{t('Reset')}</button>
      </div>
    </Sheet>
  );
}
