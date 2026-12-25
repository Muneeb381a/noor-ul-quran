import { useEffect, useRef, useState } from 'react';

// Noor, the 3D crescent friend. Draws only while it is on screen; falls back to the logo where WebGL is missing.
// react = { kind: 'cheer' | 'oops', n } plays that move each time n changes.
export default function Mascot({ react, size = 220, className = '' }) {
  const canvasRef = useRef(null);
  const apiRef = useRef(null);
  const [failed, setFailed] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let dead = false;
    let cleanup = () => {};
    (async () => {
      const probe = document.createElement('canvas');
      if (!(probe.getContext('webgl2') || probe.getContext('webgl'))) { setFailed(true); return; }
      try {
        const { createMascot } = await import('./mascotScene');
        if (dead || !canvasRef.current) return;
        const canvas = canvasRef.current;
        const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
        const api = createMascot(canvas, { reduceMotion: !!reduce });
        apiRef.current = api;
        const fit = () => { const r = canvas.getBoundingClientRect(); if (r.width && r.height) api.resize(r.width, r.height); };
        fit();
        const ro = new ResizeObserver(fit); ro.observe(canvas);
        const io = new IntersectionObserver(([e]) => (e.isIntersecting ? api.start() : api.stop())); io.observe(canvas);
        const onMove = (e) => {
          const r = canvas.getBoundingClientRect();
          const x = ((e.clientX - (r.left + r.width / 2)) / Math.max(r.width, 200)) * 2;
          const y = ((e.clientY - (r.top + r.height / 2)) / Math.max(r.height, 200)) * 2;
          api.look(Math.max(-1, Math.min(1, x)), Math.max(-1, Math.min(1, y)));
        };
        window.addEventListener('pointermove', onMove, { passive: true });
        const onVis = () => (document.hidden ? api.stop() : api.start());
        document.addEventListener('visibilitychange', onVis);
        setReady(true);
        cleanup = () => { ro.disconnect(); io.disconnect(); window.removeEventListener('pointermove', onMove); document.removeEventListener('visibilitychange', onVis); api.dispose(); apiRef.current = null; };
      } catch { if (!dead) setFailed(true); }
    })();
    return () => { dead = true; cleanup(); };
  }, []);

  useEffect(() => { if (react?.n) apiRef.current?.play(react.kind); }, [react?.n, react?.kind]);

  const box = { width: size, height: size, maxWidth: '100%' };
  if (failed) return <img src="/favicon.svg" alt="" aria-hidden="true" className={`mascot fallback ${className}`} style={{ ...box, objectFit: 'contain' }} />;
  return <canvas ref={canvasRef} aria-hidden="true" data-testid="mascot" data-ready={ready ? '1' : '0'} className={`mascot ${className}`} style={box} />;
}
