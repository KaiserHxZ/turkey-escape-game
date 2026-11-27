// Procedural sound with the Web Audio API: no audio files, no network.
// Every effect is a short oscillator phrase built at play time. The context
// is created on the first user gesture, so screenshot staging stays silent,
// and every call is a safe no-op when audio is unavailable or muted.

let context = null;
let muted = false;

export function setMuted(value) {
  muted = value;
}

export function isMuted() {
  return muted;
}

function ensureContext() {
  if (context || muted) return null;
  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return null;
    context = new AudioContext();
    return context;
  } catch {
    return null;
  }
}

export function unlockAudio() {
  const ctx = ensureContext();
  if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
}

function tone(freqStart, freqEnd, seconds, type, volume, delay) {
  const ctx = ensureContext();
  if (!ctx) return;
  try {
    const start = ctx.currentTime + (delay || 0);
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, start);
    osc.frequency.exponentialRampToValueAtTime(Math.max(30, freqEnd), start + seconds);
    gain.gain.setValueAtTime(volume, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + seconds);
    osc.connect(gain).connect(ctx.destination);
    osc.start(start);
    osc.stop(start + seconds + 0.02);
  } catch {
    // Sound must never break the game.
  }
}

export function soundPickup() {
  tone(660, 990, 0.12, 'sine', 0.12, 0);
  tone(990, 1320, 0.1, 'sine', 0.08, 0.06);
}

export function soundGobble() {
  tone(300, 180, 0.09, 'square', 0.07, 0);
  tone(340, 200, 0.09, 'square', 0.07, 0.1);
  tone(380, 220, 0.12, 'square', 0.07, 0.2);
}

export function soundSpotted() {
  tone(520, 520, 0.09, 'sawtooth', 0.1, 0);
  tone(520, 520, 0.09, 'sawtooth', 0.1, 0.13);
}

export function soundHit() {
  tone(220, 60, 0.3, 'sawtooth', 0.16, 0);
}

export function soundLevel() {
  tone(523, 523, 0.1, 'sine', 0.12, 0);
  tone(659, 659, 0.1, 'sine', 0.12, 0.1);
  tone(784, 784, 0.18, 'sine', 0.12, 0.2);
}

export function soundWin() {
  const notes = [523, 659, 784, 1047, 784, 1047];
  notes.forEach((freq, i) => tone(freq, freq, 0.16, 'triangle', 0.12, i * 0.13));
}

export function soundCaught() {
  tone(392, 392, 0.2, 'triangle', 0.12, 0);
  tone(330, 330, 0.2, 'triangle', 0.12, 0.22);
  tone(262, 180, 0.4, 'triangle', 0.12, 0.44);
}
