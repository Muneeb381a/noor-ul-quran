import { useState, useRef, useEffect, useCallback } from 'react';
import { audioUrl } from '../services/quranService';
import { remoteUrl } from '../services/offlineAudio';

// One player for both a single ayah and "play all", so Stop always stops what is heard
export function useAudio() {
  const audioRef = useRef(null);
  const [currentAyah, setCurrentAyah] = useState(null);
  const [playingAll, setPlayingAll] = useState(false);
  // where the current recording is, and how far through the list of ayat
  const [position, setPosition] = useState({ time: 0, duration: 0, index: 0, count: 0 });

  const release = useCallback(() => {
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
    setPosition({ time: 0, duration: 0, index: 0, count: 0 });
  }, [release]);

  // Plays the given global ayah numbers one after another
  const start = useCallback((ayahNums) => {
    const playAt = (i) => {
      release();
      if (i >= ayahNums.length) { stop(); return; }
      const src = audioUrl(ayahNums[i]);
      const saved = src !== remoteUrl(ayahNums[i]);
      const audio = new Audio(src);
      let retried = false;
      audioRef.current = audio;
      audio.onended = () => playAt(i + 1);
      // a saved file that cannot be read: use the internet copy before giving up on this ayah
      audio.onerror = () => {
        if (saved && !retried) { retried = true; audio.src = remoteUrl(ayahNums[i]); audio.play().catch(() => playAt(i + 1)); return; }
        playAt(i + 1);
      };
      const duration = () => (Number.isFinite(audio.duration) ? audio.duration : 0);
      audio.ontimeupdate = () => setPosition((p) => ({ ...p, time: audio.currentTime, duration: duration() || p.duration }));
      audio.onloadedmetadata = audio.ondurationchange = () => setPosition((p) => ({ ...p, duration: duration() }));
      setPosition({ time: 0, duration: 0, index: i, count: ayahNums.length });
      setCurrentAyah(ayahNums[i]);
      // play() is also rejected when stop() interrupts it; only react if still current
      audio.play().catch(() => { if (audioRef.current === audio) stop(); });
    };
    playAt(0);
  }, [release, stop]);

  const play = useCallback((ayahNum) => { setPlayingAll(false); start([ayahNum]); }, [start]);
  const playAll = useCallback((ayahNums) => { setPlayingAll(true); start(ayahNums); }, [start]);

  // Jump within the ayah that is playing
  const seek = useCallback((time) => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.currentTime = time;
    setPosition((p) => ({ ...p, time }));
  }, []);

  useEffect(() => release, [release]);

  return { play, playAll, stop, seek, playingAll, currentAyah, position };
}
