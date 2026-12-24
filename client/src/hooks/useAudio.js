import { useState, useRef, useEffect, useCallback } from 'react';
import { audioUrl } from '../services/quranService';
import { remoteUrl } from '../services/offlineAudio';
import { getAudioPrefs, saveAudioPrefs } from '../services/audioPrefs';

const EMPTY = { time: 0, duration: 0, index: 0, count: 0, round: 1, rounds: 1 };

// One player for a single ayah, "play all" and a practice range, so Stop always stops what is heard
export function useAudio() {
  const audioRef = useRef(null);
  const timerRef = useRef(null);
  const [currentAyah, setCurrentAyah] = useState(null);
  const [playingAll, setPlayingAll] = useState(false);
  // where the current recording is, how far through the list, and which round of a repeated range
  const [position, setPosition] = useState(EMPTY);

  const release = useCallback(() => {
    clearTimeout(timerRef.current);
    const audio = audioRef.current;
    if (!audio) return;
    audio.onended = audio.onerror = audio.ontimeupdate = audio.onloadedmetadata = audio.ondurationchange = null;
    audio.pause();
    audioRef.current = null;
  }, []);

  const stop = useCallback(() => {
    release();
    setCurrentAyah(null);
    setPlayingAll(false);
    setPosition(EMPTY);
  }, [release]);

  // Plays the given global ayah numbers one after another.
  // opts: each (times per ayah, 0 = without end), rounds (times through the whole list, 0 = without end), gap (seconds between)
  const start = useCallback((ayahNums, opts = {}) => {
    const rate = opts.rate ?? getAudioPrefs().rate;
    const gap = opts.gap ?? 0;
    const each = opts.each ?? 1;
    const rounds = opts.rounds ?? 1;
    const perRound = ayahNums.length * (each || 1);
    // item i of a round is ayah floor(i / each); with "without end" each, one ayah goes on until Stop
    const ayahAt = (i) => ayahNums[each ? Math.floor(i / each) : 0];

    const playAt = (i, round) => {
      release();
      if (each === 0 && ayahNums.length > 1) { stop(); return; } // endless repeat is for a single ayah
      const lastOfRound = each === 0 ? false : i >= perRound;
      if (lastOfRound) {
        if (rounds !== 0 && round >= rounds) { stop(); return; }
        playAt(0, round + 1);
        return;
      }
      const num = ayahAt(i);
      const src = audioUrl(num);
      const saved = src !== remoteUrl(num);
      const audio = new Audio(src);
      let retried = false;
      audio.playbackRate = rate;
      audioRef.current = audio;
      const ni = each === 0 ? i : i + 1; // an endless repeat stays on the same ayah
      const next = () => {
        if (gap > 0) timerRef.current = setTimeout(() => playAt(ni, round), gap * 1000);
        else playAt(ni, round);
      };
      audio.onended = next;
      // a saved file that cannot be read: use the internet copy before giving up on this ayah
      audio.onerror = () => {
        if (saved && !retried) { retried = true; audio.src = remoteUrl(num); audio.play().catch(next); return; }
        next();
      };
      const duration = () => (Number.isFinite(audio.duration) ? audio.duration : 0);
      audio.ontimeupdate = () => setPosition((p) => ({ ...p, time: audio.currentTime, duration: duration() || p.duration }));
      audio.onloadedmetadata = audio.ondurationchange = () => setPosition((p) => ({ ...p, duration: duration() }));
      setPosition({ time: 0, duration: 0, index: i, count: perRound, round, rounds });
      setCurrentAyah(num);
      // play() is also rejected when stop() interrupts it; only react if still current
      audio.play().catch(() => { if (audioRef.current === audio) stop(); });
    };
    playAt(0, 1);
  }, [release, stop]);

  const play = useCallback((ayahNum) => { setPlayingAll(false); start([ayahNum]); }, [start]);
  const playAll = useCallback((ayahNums) => { setPlayingAll(true); start(ayahNums); }, [start]);
  // A practice range, with the repeats and the pause the reader chose
  const playRange = useCallback((ayahNums, opts) => { setPlayingAll(ayahNums.length > 1 || opts.rounds !== 1 || opts.each !== 1); start(ayahNums, opts); }, [start]);

  // Jump within the ayah that is playing
  const seek = useCallback((time) => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.currentTime = time;
    setPosition((p) => ({ ...p, time }));
  }, []);

  // Changes the speed of what is playing now and of everything after it
  const setRate = useCallback((rate) => {
    saveAudioPrefs({ rate });
    if (audioRef.current) audioRef.current.playbackRate = rate;
  }, []);

  useEffect(() => release, [release]);

  return { play, playAll, playRange, stop, seek, setRate, playingAll, currentAyah, position };
}
