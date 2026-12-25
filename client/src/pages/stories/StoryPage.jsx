import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { storyById } from '../../data/stories';
import { useLang } from '../../context/LanguageContext';
import { saveResult } from '../../services/stories';
import { speakAll, stopSpeaking, speechSupported, pickVoice, voicesReady } from '../../services/speech';
import { Hero, Card, Chips, Icon } from '../../components/ui';
import SourceNote from '../../components/SourceNote';

export default function StoryPage() {
  const { id } = useParams();
  const { t } = useTranslation();
  const { lang: appLang } = useLang();
  const story = storyById(id);
  const [lang, setLang] = useState(appLang === 'ur' ? 'ur' : 'en');
  const [playing, setPlaying] = useState(false);
  const [part, setPart] = useState(-1);
  const [voiceOk, setVoiceOk] = useState(true);
  const [answers, setAnswers] = useState({});
  const [saved, setSaved] = useState(false);
  const [round, setRound] = useState(0);

  useEffect(() => () => stopSpeaking(), []);
  useEffect(() => {
    let live = true;
    voicesReady().then(() => live && setVoiceOk(!!pickVoice(lang)));
    return () => { live = false; };
  }, [lang]);

  if (!story) return <div className="wrap narrow section"><p className="note">{t('Story not found.')}</p><Link to="/stories" className="btn">{t('Stories for Children')}</Link></div>;

  const text = story[lang];
  const quiz = story.quiz;
  const answered = Object.keys(answers).length;
  const score = quiz.filter((q, i) => answers[i] === q.answer).length;
  const finished = answered === quiz.length;
  if (finished && !saved) { saveResult(story.id, score, quiz.length); setSaved(true); }

  const stop = () => { stopSpeaking(); setPlaying(false); setPart(-1); };
  const play = async () => {
    if (playing) return stop();
    setPlaying(true);
    const started = await speakAll(text, lang, { onPart: setPart, onEnd: () => { setPlaying(false); setPart(-1); } });
    if (!started) setPlaying(false);
  };
  const changeLang = (l) => { stop(); setLang(l); };
  const dir = lang === 'ur' ? 'rtl' : 'ltr';

  return (
    <>
      <Hero back={{ to: '/stories', label: t('Stories for Children') }} title={story.title[lang]} arabic={story.emoji} subtitle={story.ref.label} />
      <div className="wrap narrow section stack">
        <Chips items={[{ id: 'en', label: 'English' }, { id: 'ur', label: 'اردو' }]} value={lang} onChange={changeLang} />
        {speechSupported() ? (
          <div className="stack" style={{ gap: '.5rem' }}>
            <button type="button" className={`btn${playing ? '' : ' primary'}`} onClick={play}>
              <Icon name={playing ? 'stop' : 'play'} size={18} />{playing ? t('Stop') : t('Listen to the story')}
            </button>
            {!voiceOk && <p className="note" data-testid="no-voice">{lang === 'ur'
              ? t('Your phone has no Urdu voice. You can add one in the phone settings under Text-to-speech.')
              : t('Your phone has no English voice. You can add one in the phone settings under Text-to-speech.')}</p>}
          </div>
        ) : <p className="note">{t('This device cannot read aloud.')}</p>}

        <Card>
          <div className="stack story-text" dir={dir} lang={lang}>
            {text.map((p, i) => <p key={i} className={part === i ? 'story-now' : ''} data-testid="story-part">{p}</p>)}
          </div>
        </Card>
        <Link to={`/quran/${story.ref.surah}?ayah=${story.ref.ayah}`} className="btn"><Icon name="book" size={18} />{t('Read in the Quran')}</Link>

        <Card title={t('Questions')}>
          <div className="stack">
            {quiz.map((q, qi) => (
              <div key={qi} className="stack" style={{ gap: '.5rem' }} dir={dir}>
                <strong>{q.q[lang]}</strong>
                {q.options.map((_, k) => {
                  // the right answer is not always first: rotate the order for each question and each new try
                  const oi = (k + qi * 2 + round + story.id.length) % q.options.length;
                  const o = q.options[oi];
                  const chosen = answers[qi] === oi;
                  const done = qi in answers;
                  const cls = done && oi === q.answer ? ' primary' : chosen ? ' danger' : '';
                  return (
                    <button key={oi} type="button" className={`btn${cls}`} disabled={done} aria-pressed={chosen}
                      onClick={() => setAnswers({ ...answers, [qi]: oi })}>{o[lang]}</button>
                  );
                })}
              </div>
            ))}
            {finished && (
              <>
                <p className="note green" data-testid="quiz-result">{t('{{n}} of {{total}} correct', { n: score, total: quiz.length })} {'⭐'.repeat(score)}</p>
                <button type="button" className="btn" onClick={() => { setAnswers({}); setSaved(false); setRound(round + 1); }}>{t('Try again')}</button>
              </>
            )}
          </div>
        </Card>
        <SourceNote ids={['written']} />
      </div>
    </>
  );
}
