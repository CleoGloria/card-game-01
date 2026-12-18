// Tiny WebAudio synth: no audio files, every sound is a few oscillators.
// Created lazily on first user gesture; M toggles mute.
let ctx = null;
let muted = false;

function ensure() {
  if (!ctx) {
    const AC = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null, delay = 0) {
  if (muted) return;
  const ac = ensure();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t0); osc.stop(t0 + dur + 0.02);
}

export const sfx = {
  deal() { tone(520, 0.08, 'triangle', 0.06, 760); },
  play(chain) { tone(440 + chain * 110, 0.14, 'triangle', 0.12, 660 + chain * 140); },
  chainUp(chain) { [0, 1, 2].slice(0, chain).forEach((i) => tone(660 + i * 220, 0.16, 'sine', 0.12, null, i * 0.06)); },
  hit(big) { tone(big ? 160 : 220, 0.2, 'sawtooth', 0.1, 70); },
  guard() { tone(300, 0.18, 'sine', 0.12, 480); },
  heal() { tone(520, 0.25, 'sine', 0.1, 880); },
  counter() { tone(880, 0.12, 'square', 0.06); tone(1174, 0.18, 'square', 0.06, null, 0.09); },
  foeHit() { tone(180, 0.25, 'sawtooth', 0.12, 60); },
  win() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.3, 'triangle', 0.13, null, i * 0.13)); },
  lose() { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.32, 'triangle', 0.11, null, i * 0.16)); },
};
export function toggleMute() { muted = !muted; return muted; }
export const isMuted = () => muted;
