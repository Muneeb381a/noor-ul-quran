import { useState, useRef, useEffect, useCallback } from 'react';
import { audioUrl } from '../services/quranService';

// One player for both a single ayah and "play all", so Stop always stops what is heard
export function useAudio() {
  const audioRef = useRef(null);
  const [currentAyah, setCurrentAyah] = useState(null);
  const [playingAll, setPlayingAll] = useState(false);

  const release = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.onended = audio.onerror = null;
    audio.pause();
    audioRef.current = null;
  }, []);

  const stop = useCallback(() => {
    release();
    setCurrentAyah(null);
    setPlayingAll(false);
  }, [release]);

  // Plays the given global ayah numbers one after another
  const start = useCallback((ayahNums) => {
    const playAt = (i) => {
      release();
      if (i >= ayahNums.length) { stop(); return; }
      const audio = new Audio(audioUrl(ayahNums[i]));
      audioRef.current = audio;
      audio.onended = () => playAt(i + 1);
      audio.onerror = () => playAt(i + 1);
      setCurrentAyah(ayahNums[i]);
      // play() is also rejected when stop() interrupts it; only react if still current
      audio.play().catch(() => { if (audioRef.current === audio) stop(); });
    };
    playAt(0);
  }, [release, stop]);

  const play = useCallback((ayahNum) => { setPlayingAll(false); start([ayahNum]); }, [start]);
  const playAll = useCallback((ayahNums) => { setPlayingAll(true); start(ayahNums); }, [start]);

  useEffect(() => release, [release]);

  return { play, playAll, stop, playingAll, currentAyah };
}
