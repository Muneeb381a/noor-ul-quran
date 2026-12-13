import { useState } from 'react';
import { useLang } from '../../context/LanguageContext';
import { Accordion, En, Translations } from '../ui';

// Expandable prayer steps and duas, shared by the Namaz and Janaza guides
export function StepList({ items }) {
  const { lang } = useLang();
  const [open, setOpen] = useState(null);

  return (
    <div className="stack" style={{ gap: '.6rem' }}>
      {items.map((step, i) => {
        const heading = step.name || step.action || step.title || step.transliteration?.split('(')[0].trim();
        return (
          <Accordion key={i} lead={step.step ?? i + 1} open={open === i} onToggle={() => setOpen(open === i ? null : i)}
            title={<span className="en" style={{ display: 'block', textAlign: lang === 'ur' ? 'right' : 'left' }}>{heading}</span>}>
            {step.position && <span className="badge" style={{ alignSelf: 'flex-start' }} dir="ltr">{step.position}</span>}
            {step.arabic && <p className="arabic-box ar" lang="ar">{step.arabic}</p>}
            {step.transliteration && <En className="small muted"><em>{step.transliteration}</em></En>}
            <Translations en={step.translation} ur={step.urdu} />
            {step.desc && <En className="small note green">{step.desc}</En>}
            {step.note && <En className="small note">{step.note}</En>}
            {step.source && <p className="small muted" dir="ltr">{step.source}</p>}
          </Accordion>
        );
      })}
    </div>
  );
}
