// Tiny WebAudio sounds for Starlight Survey: a dock chime, a discovery
// arpeggio, a scrape buzz and a game-over descent. No audio files, no
// network — every note is synthesized.
let ctx = null;

function ac() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type, gain, when) {
  const c = ac();
  if (!c) return;
  const t = c.currentTime + (when || 0);
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type || 'sine';
  o.frequency.value = freq;
  g.gain.setValueAtTime(gain || 0.12, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g);
  g.connect(c.destination);
  o.start(t);
  o.stop(t + dur + 0.02);
}

export const sounds = {
  dock(muted) {
    if (muted) return;
    tone(523, 0.15, 'sine', 0.12, 0);
    tone(784, 0.2, 'sine', 0.12, 0.1);
  },
  discover(muted) {
    if (muted) return;
    tone(523, 0.12, 'triangle', 0.1, 0);
    tone(659, 0.12, 'triangle', 0.1, 0.09);
    tone(784, 0.12, 'triangle', 0.1, 0.18);
    tone(1047, 0.22, 'triangle', 0.12, 0.27);
  },
  scrape(muted) {
    if (muted) return;
    tone(110, 0.25, 'sawtooth', 0.1, 0);
  },
  over(muted) {
    if (muted) return;
    tone(392, 0.2, 'sine', 0.12, 0);
    tone(311, 0.2, 'sine', 0.12, 0.18);
    tone(233, 0.4, 'sine', 0.12, 0.36);
  },
  win(muted) {
    if (muted) return;
    tone(523, 0.15, 'triangle', 0.12, 0);
    tone(659, 0.15, 'triangle', 0.12, 0.12);
    tone(784, 0.15, 'triangle', 0.12, 0.24);
    tone(1047, 0.35, 'triangle', 0.14, 0.36);
  },
};
