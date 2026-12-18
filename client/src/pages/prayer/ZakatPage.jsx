import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { zakat, NISAB_GOLD_G, NISAB_SILVER_G } from '../../utils/zakat';
import { Hero, Card } from '../../components/ui';

const FIELDS = [
  ['cash', 'Cash, bank and savings'],
  ['goldGrams', 'Gold you own (grams)'],
  ['silverGrams', 'Silver you own (grams)'],
  ['business', 'Business stock and trade goods'],
  ['investments', 'Shares and investments'],
  ['receivable', 'Money others owe you (sure to be paid)'],
  ['debts', 'Debts and bills you owe now'],
];

const fmt = (n) => Math.round(n).toLocaleString('en-US');

export default function ZakatPage() {
  const { t } = useTranslation();
  const [v, setV] = useState({ basis: 'silver' });
  const set = (key) => (e) => setV({ ...v, [key]: e.target.value });
  const r = zakat(v);
  const field = (key, label, hint) => (
    <label className="field" key={key}><span>{t(label)}</span>
      <input className="input" type="number" inputMode="decimal" min="0" dir="ltr" value={v[key] ?? ''} onChange={set(key)} />
      {hint && <small className="muted">{hint}</small>}
    </label>
  );

  return (
    <>
      <Hero back={{ to: '/', label: t('Home') }} title={t('Zakat calculator')} arabic="الزكاة"
        subtitle={t('Enter amounts in your own currency. Nothing leaves your device.')} />
      <div className="wrap narrow section stack">
        <Card title={t('Today\'s metal prices (per gram)')}>
          <div className="stack">
            {field('goldPrice', 'Gold price per gram')}
            {field('silverPrice', 'Silver price per gram')}
            <label className="field"><span>{t('Nisab based on')}</span>
              <select className="input" value={v.basis} onChange={set('basis')}>
                <option value="silver">{t('Silver ({{g}} g): the usual choice', { g: NISAB_SILVER_G })}</option>
                <option value="gold">{t('Gold ({{g}} g)', { g: NISAB_GOLD_G })}</option>
              </select>
            </label>
          </div>
        </Card>
        <Card title={t('Your wealth')}>
          <div className="stack">{FIELDS.map(([key, label]) => field(key, label))}</div>
        </Card>
        <Card title={t('Result')}>
          <div className="stack" aria-live="polite">
            {!r.known ? <p className="muted">{t('Enter the metal price to see the nisab.')}</p> : (
              <>
                <p className="row between"><span>{t('Net wealth')}</span><strong dir="ltr">{fmt(r.net)}</strong></p>
                <p className="row between"><span>{t('Nisab')}</span><strong dir="ltr">{fmt(r.nisab)}</strong></p>
                {r.due
                  ? <p className="note green row between"><span>{t('Zakat due (2.5%)')}</span><strong dir="ltr" style={{ fontSize: '1.3rem' }}>{fmt(r.amount)}</strong></p>
                  : <p className="note">{t('Your wealth is below the nisab, so zakat is not due.')}</p>}
              </>
            )}
            <p className="small muted">{t('Zakat applies to wealth held for a full lunar year. This is a guide only; ask a trusted scholar about your own case.')}</p>
          </div>
        </Card>
      </div>
    </>
  );
}
