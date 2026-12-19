import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { addMyDua, toggleAnswered, removeMyDua, loadMyDuas, MAX_TEXT } from '../../services/myDuas';
import { Hero, Card, Chips, Icon, Empty } from '../../components/ui';

export default function MyDuasPage() {
  const { t, i18n } = useTranslation();
  const [list, setList] = useState(loadMyDuas);
  const [title, setTitle] = useState('');
  const [text, setText] = useState('');
  const [filter, setFilter] = useState('all');
  const [confirm, setConfirm] = useState(null);

  const add = (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    setList(addMyDua(title, text));
    setTitle(''); setText('');
  };
  const shown = list.filter((d) => filter === 'all' || (filter === 'answered' ? d.answered : !d.answered));
  const fmt = (ms) => new Date(ms).toLocaleDateString(i18n.language === 'ur' ? 'ur-PK' : undefined, { day: 'numeric', month: 'short', year: 'numeric' });

  return (
    <>
      <Hero back={{ to: '/learn/duas', label: t('Duas & Adhkar') }} title={t('My Duas')} arabic="دعائي"
        subtitle={t('Write the duas you are asking Allah for, and mark them when they are answered.')} />
      <div className="wrap narrow section stack">
        <Card>
          <form className="stack" onSubmit={add}>
            <label className="field"><span>{t('Title (optional)')}</span>
              <input className="input" value={title} maxLength={80} onChange={(e) => setTitle(e.target.value)} />
            </label>
            <label className="field"><span>{t('My dua')}</span>
              <textarea className="input" rows={4} value={text} maxLength={MAX_TEXT} onChange={(e) => setText(e.target.value)} />
            </label>
            <button type="submit" className="btn primary" disabled={!text.trim()}><Icon name="plus" size={18} />{t('Add dua')}</button>
          </form>
        </Card>

        {list.length > 0 && (
          <Chips value={filter} onChange={setFilter} items={[
            { id: 'all', label: `${t('All')} (${list.length})` },
            { id: 'waiting', label: t('Waiting') },
            { id: 'answered', label: t('Answered') },
          ]} />
        )}
        {list.length === 0 && <Empty icon="heart" title={t('No duas yet')} text={t('Your duas stay on this device and sync to your account if you sign in.')} />}

        {shown.map((d) => (
          <article key={d.id} className="card stack" style={{ gap: '.6rem' }} data-testid="my-dua">
            <div className="row between" style={{ flexWrap: 'nowrap' }}>
              <div className="grow">
                {d.title && <h3 dir="auto" style={{ textAlign: 'start' }}>{d.title}</h3>}
                <span className="small muted">{fmt(d.createdAt)}</span>
              </div>
              {d.answered && <span className="badge gold">{t('Answered')}</span>}
            </div>
            <p dir="auto" style={{ whiteSpace: 'pre-wrap', textAlign: 'start' }}>{d.text}</p>
            <div className="row">
              <button type="button" className="btn" onClick={() => setList(toggleAnswered(d.id))}>
                <Icon name="check" size={18} />{d.answered ? t('Mark as waiting') : t('Mark as answered')}
              </button>
              {confirm === d.id ? (
                <>
                  <button type="button" className="btn danger" onClick={() => { setList(removeMyDua(d.id)); setConfirm(null); }}>{t('Yes, delete')}</button>
                  <button type="button" className="btn" onClick={() => setConfirm(null)}>{t('Cancel')}</button>
                </>
              ) : (
                <button type="button" className="btn" onClick={() => setConfirm(d.id)} aria-label={t('Delete')}>{t('Delete')}</button>
              )}
            </div>
          </article>
        ))}
        <p className="small muted">{t('Only Allah knows what is best for you. Keep asking, with patience and trust.')}</p>
      </div>
    </>
  );
}
