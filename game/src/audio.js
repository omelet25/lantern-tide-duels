// Synthesised sound: every effect is a few oscillators, no audio files.
// Nothing plays until the player has pressed something (autoplay-safe),
// and the mute toggle is honoured by every voice below.

let context = null;
let muted = false;

export function setMuted(value) {
  muted = Boolean(value);
  return muted;
}

export function isMuted() {
  return muted;
}

function ensureContext() {
  if (muted) return null;
  if (!context) {
    const Factory = window.AudioContext || window.webkitAudioContext;
    if (!Factory) return null;
    context = new Factory();
  }
  if (context.state === "suspended") context.resume();
  return context;
}

function tone(freq, startOffset, duration, type, volume, slideTo) {
  const ctx = ensureContext();
  if (!ctx) return;
  const at = ctx.currentTime + startOffset;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, at);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, at + duration);
  gain.gain.setValueAtTime(0.0001, at);
  gain.gain.exponentialRampToValueAtTime(volume, at + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + duration);
  osc.connect(gain).connect(ctx.destination);
  osc.start(at);
  osc.stop(at + duration + 0.05);
}

export function playCardSound(suit) {
  const base = { ember: 220, tide: 330, thorn: 262, star: 440 }[suit] || 300;
  tone(base, 0, 0.16, "triangle", 0.16, base * 1.5);
  tone(base * 2, 0.05, 0.12, "sine", 0.08);
}

export function playDamageSound(big) {
  tone(big ? 110 : 150, 0, 0.22, "sawtooth", 0.14, 55);
  tone(70, 0.02, 0.26, "sine", 0.2, 40);
}

export function playShieldSound() {
  tone(520, 0, 0.2, "sine", 0.12, 780);
  tone(1040, 0.06, 0.16, "sine", 0.06);
}

export function playHealSound() {
  tone(523, 0, 0.18, "sine", 0.11);
  tone(659, 0.09, 0.18, "sine", 0.11);
  tone(784, 0.18, 0.24, "sine", 0.11);
}

export function playComboSound() {
  tone(880, 0, 0.12, "triangle", 0.13);
  tone(1175, 0.07, 0.14, "triangle", 0.13);
  tone(1568, 0.14, 0.2, "triangle", 0.12);
}

export function playTurnSound() {
  tone(392, 0, 0.14, "triangle", 0.1);
  tone(294, 0.1, 0.18, "triangle", 0.1);
}

export function playVictoryFanfare() {
  [523, 659, 784, 1047, 784, 1047].forEach((freq, i) => tone(freq, i * 0.13, 0.3, "triangle", 0.14));
}

export function playDefeatDirge() {
  [392, 370, 330, 262].forEach((freq, i) => tone(freq, i * 0.22, 0.42, "sine", 0.13));
}

export function playClickSound() {
  tone(660, 0, 0.07, "sine", 0.07);
}
