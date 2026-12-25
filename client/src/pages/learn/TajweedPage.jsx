import { Fragment, useState } from 'react';
import { useTranslation } from 'react-i18next';
import rules from '../../data/tajweed-rules.json';
import { NOON_RULES } from '../../data/reference';
import { useLang } from '../../context/LanguageContext';
import { Hero, Chips, Search, Sheet, Empty, En } from '../../components/ui';
import SourceNote from '../../components/SourceNote';

const CATEGORIES = [
  { id: 'all', label: 'All Rules' },
  { id: 'noon', label: 'Noon & Tanween' },
  { id: 'ghunnah', label: 'Ghunnah' },
  { id: 'madd', label: 'Madd' },
  { id: 'qalqalah', label: 'Qalqalah' },
  { id: 'lam', label: 'Lam Rules' },
  { id: 'heavy_light', label: 'Heavy / Light' },
];

function Letters({ items }) {
  return (
    <div className="row" dir="rtl">
      {items.map((l) => <span key={l} className="tile ar" style={{ fontSize: '1.4rem' }}>{l}</span>)}
    </div>
  );
}

function RuleDetail({ rule, onClose }) {
  const { t } = useTranslation();
  const { lang } = useLang();
  const [tab, setTab] = useState('learn');

  return (
    <Sheet title={lang === 'ur' ? rule.urdu_name || rule.name : rule.name} onClose={onClose}>
      <div className="stack toned" style={{ '--tone': rule.color }}>
        <div className="row">
          <span className="ar tone-text" style={{ fontSize: '1.6rem' }}>{rule.arabic_name}</span>
          {rule.counts && <span className="badge" dir="ltr">{rule.counts}</span>}
        </div>
        <Chips value={tab} onChange={setTab} items={[
          { id: 'learn', label: t('Learn') },
          { id: 'apply', label: t('How to Apply') },
          { id: 'examples', label: t('Examples') },
        ]} />

        {tab === 'learn' && (
          <>
            <div className="card">
              {lang === 'ur' && rule.urdu_def && <p className="ur">{rule.urdu_def}</p>}
              <En>{rule.definition}</En>
              {lang !== 'ur' && rule.urdu_def && <p className="ur muted" lang="ur">{rule.urdu_def}</p>}
            </div>
            {rule.trigger_letters?.length > 0 && (
              <div className="stack">
                <h3 className="small muted" dir="ltr">{rule.trigger_label}</h3>
                <Letters items={rule.trigger_letters} />
              </div>
            )}
            {rule.subtypes && (
              <div className="grid">
                {rule.subtypes.map((s) => (
                  <div key={s.name} className="card">
                    <div className="row between" dir="ltr">
                      <strong className="small">{s.name}</strong>
                      <span className="ar tone-text">{s.arabic}</span>
                    </div>
                    {s.letters.length > 0 && <p className="ar tone-text" style={{ fontSize: '1.2rem' }}>{s.letters.join('  ')}</p>}
                    <En className="small muted">{s.desc}</En>
                  </div>
                ))}
              </div>
            )}
            {rule.mnemonic && (
              <div className="note">
                <strong>{t('Memory tip')}</strong>
                <En>{rule.mnemonic}</En>
              </div>
            )}
          </>
        )}

        {tab === 'apply' && (
          <>
            <ol className="card flush list" dir="ltr" lang="en" style={{ listStyle: 'none' }}>
              {rule.how_to.map((step, i) => (
                <li key={i} className="item">
                  <span className="tile">{i + 1}</span>
                  <span className="grow en">{step}</span>
                </li>
              ))}
            </ol>
            <div className="note green"><strong>{t('Correct approach')}</strong><En>{rule.tip}</En></div>
            <div className="note red"><strong>{t('Common mistake')}</strong><En>{rule.common_mistake}</En></div>
          </>
        )}

        {tab === 'examples' && (
          <>
            <p className="small muted">{t('The highlighted part shows where the rule applies.')}</p>
            {rule.examples.map((ex, i) => (
              <div key={i} className="card tone-bg">
                <p className="quran" style={{ fontSize: '2rem', textAlign: 'right' }}>
                  {ex.arabic.split(ex.highlight).map((part, index) => (
                    <Fragment key={index}>
                      {index > 0 && <mark className="tone-text" style={{ background: 'transparent', fontWeight: 700 }}>{ex.highlight}</mark>}
                      {part}
                    </Fragment>
                  ))}
                </p>
                <En className="small muted">{ex.transliteration}</En>
                <En className="small tone-text">{ex.note}</En>
              </div>
            ))}
          </>
        )}
      </div>
    </Sheet>
  );
}

export default function TajweedPage() {
  const { t } = useTranslation();
  const { lang } = useLang();
  const [category, setCategory] = useState('all');
  const [selected, setSelected] = useState(null);
  const [search, setSearch] = useState('');

  const q = search.trim().toLowerCase();
  const filtered = rules.filter((r) =>
    (category === 'all' || r.category === category) &&
    (!q || r.name.toLowerCase().includes(q) || r.arabic_name.includes(q) || r.short.toLowerCase().includes(q) || r.urdu_name?.includes(q))
  );

  return (
    <>
      <Hero back={{ to: '/learn', label: t('Learn') }} title={t('Tajweed Rules')} arabic="علم التجويد"
        subtitle={t('Tap any rule to learn it in detail.')} />
      <div className="toolbar">
        <div className="wrap row">
          <Search value={search} onChange={setSearch} placeholder={t('Search rules...')} />
          <Chips value={category} onChange={setCategory} items={CATEGORIES.map((c) => ({ id: c.id, label: t(c.label) }))} />
        </div>
      </div>

      <div className="wrap section stack">
        {filtered.length === 0 && <Empty title={t('No rules match your search.')} />}
        <div className="grid">
          {filtered.map((rule) => (
            <button key={rule.id} type="button" className="card toned" style={{ '--tone': rule.color }} onClick={() => setSelected(rule)}>
              <div className="row between">
                <h2 className="tone-text" style={{ fontSize: '1.05rem' }}>{lang === 'ur' ? rule.urdu_name || rule.name : rule.name}</h2>
                <span className="ar tone-text" style={{ fontSize: '1.35rem' }}>{rule.arabic_name}</span>
              </div>
              <En className="small muted">{rule.short}</En>
              {rule.counts && <span className="badge" dir="ltr">{rule.counts}</span>}
              {rule.trigger_letters?.length > 0 && rule.trigger_letters.length <= 7 && (
                <p className="ar tone-text" style={{ fontSize: '1.15rem' }}>{rule.trigger_letters.join('  ')}</p>
              )}
            </button>
          ))}
        </div>

        <section className="card flush section" style={{ paddingTop: 0 }}>
          <h2 className="section-title" style={{ padding: '1rem 1rem 0' }}>{t('Quick reference: Noon Sakinah & Tanween')}</h2>
          <div className="table-scroll" dir="ltr">
            <table>
              <thead>
                <tr><th>Rule</th><th>Arabic</th><th>Trigger</th><th>What happens</th><th>Counts</th></tr>
              </thead>
              <tbody>
                {NOON_RULES.map((row) => (
                  <tr key={row.name} className="toned" style={{ '--tone': row.color }}>
                    <td><strong className="tone-text">{row.name}</strong></td>
                    <td className="ar tone-text">{row.ar}</td>
                    <td className="ar">{row.trigger}</td>
                    <td className="muted">{row.what}</td>
                    <td><span className="badge">{row.counts}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
        <SourceNote ids={['written','tajweed-colours']} />
      </div>

      {selected && <RuleDetail key={selected.id} rule={selected} onClose={() => setSelected(null)} />}
    </>
  );
}
