// Timer-finished chime — same three soft sine notes as the web app.
import { unlockAudio, getCtx, getMaster } from './engine';

export function chime() {
  unlockAudio();
  const ctx = getCtx(), master = getMaster();
  if (!ctx || !master) return;
  [523.25, 659.25, 783.99].forEach((f, i) => {
    const o = ctx.createOscillator(), g = ctx.createGain(), t0 = ctx.currentTime + i * 0.35;
    o.type = 'sine';
    o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(0.22, t0 + 0.05);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + 1.8);
    o.connect(g); g.connect(master); o.start(t0); o.stop(t0 + 2);
  });
}
