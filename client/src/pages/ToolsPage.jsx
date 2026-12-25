import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Hero, Icon, Empty } from '../components/ui';
import { TOOL_GROUPS } from '../data/tools';

export default function ToolsPage() {
  const { t } = useTranslation();
  const [q, setQ] = useState('');
  const needle = q.trim().toLowerCase();
  const groups = TOOL_GROUPS
    .map((g) => ({ ...g, tools: g.tools.filter(([, , label]) => !needle || label.toLowerCase().includes(needle) || t(label).toLowerCase().includes(needle)) }))
    .filter((g) => g.tools.length);

  return (
    <>
      <Hero title={t('All tools')} subtitle={t('Everything in the app, in one place.')} />
      <div className="wrap section stack">
        <input type="search" className="input" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('Search tools')} aria-label={t('Search tools')} />
        {groups.length === 0 && <Empty title={t('No tool found')} />}
        {groups.map((g) => (
          <section key={g.title} className="tool-group">
            <h2 className="group-label">{t(g.title)}</h2>
            <div className="tools">
              {g.tools.map(([to, icon, label], i) => (
                <Link key={to} to={to} style={{ '--i': i }}><span><Icon name={icon} size={26} /></span>{t(label)}</Link>
              ))}
            </div>
          </section>
        ))}
      </div>
    </>
  );
}
