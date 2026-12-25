import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import janaza from '../../data/janaza.json';
import { QUOTES } from '../../data/verses';
import { StepList } from '../../components/learn/Steps';
import { Hero, Card, Accordion, Icon, En, Verse } from '../../components/ui';
import SourceNote from '../../components/SourceNote';

export default function JanazaPage() {
  const { t } = useTranslation();
  const [showNotes, setShowNotes] = useState(false);

  return (
    <>
      <Hero back={{ to: '/learn', label: t('Learn') }} title={t('Namaz-e-Janaza')} arabic={janaza.arabic_title} />
      <div className="wrap narrow section stack">
        <Card>
          <p className="ur center" lang="ur">{janaza.urdu_title}</p>
          <En>{janaza.intro}</En>
          <En className="note">{janaza.virtue}</En>
        </Card>

        <Card title={t('Conditions')}>
          <div className="stack" style={{ gap: '.5rem' }} dir="ltr">
            {janaza.conditions.map((c) => (
              <p key={c} className="row small" style={{ flexWrap: 'nowrap' }}><Icon name="check" size={16} /><span className="grow en" lang="en">{c}</span></p>
            ))}
          </div>
        </Card>

        <h2 className="section-title">{t('Method')}</h2>
        <En className="small muted">{janaza.method.rakaat}</En>
        <StepList items={janaza.method.steps} />

        <h2 className="section-title">{t('Burial duas')}</h2>
        <StepList items={janaza.burial_duas.items} />

        <Accordion open={showNotes} onToggle={() => setShowNotes(!showNotes)} title={t('Important notes')}>
          {janaza.important_notes.map((note) => <En key={note} className="small note">{note}</En>)}
        </Accordion>

        <div className="card stack">
          <Verse verse={QUOTES.janaza} />
          <div className="row" style={{ justifyContent: 'center' }}>
            <Link to="/learn/namaz" className="btn">{t('Namaz Guide')}</Link>
            <Link to="/learn/duas" className="btn primary">{t('View Duas')}</Link>
          </div>
        </div>
        <SourceNote ids={['written']} />
      </div>
    </>
  );
}
