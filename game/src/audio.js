// audio.js — tiny synthesised sounds through WebAudio: no audio files,
// no network, just short plucks, chimes and a soft owl hoot.
let audioContext = null;

function context() {
  if (!audioContext) {
    const AudioContextClass = window.AudioContext ?? window.webkitAudioContext;
    if (!AudioContextClass) return null;
    audioContext = new AudioContextClass();
  }
  if (audioContext.state === 'suspended') void audioContext.resume();
  return audioContext;
}

function tone(freq, startAt, duration, type, volume) {
  const ctx = context();
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0, ctx.currentTime + startAt);
  gain.gain.linearRampToValueAtTime(volume, ctx.currentTime + startAt + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + startAt + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(ctx.currentTime + startAt);
  osc.stop(ctx.currentTime + startAt + duration + 0.05);
}

const SOUNDS = {
  pickup(state) {
    tone(660, 0, 0.15, 'sine', 0.12);
    tone(880, 0.08, 0.2, 'sine', 0.12);
  },
  unlock() {
    tone(392, 0, 0.12, 'triangle', 0.14);
    tone(523, 0.1, 0.18, 'triangle', 0.14);
  },
  open() {
    tone(330, 0, 0.2, 'triangle', 0.12);
    tone(440, 0.12, 0.25, 'triangle', 0.12);
  },
  hoot() {
    tone(300, 0, 0.25, 'sine', 0.15);
    tone(240, 0.28, 0.35, 'sine', 0.15);
  },
  chime() {
    tone(523, 0, 0.2, 'sine', 0.12);
    tone(659, 0.1, 0.2, 'sine', 0.12);
    tone(784, 0.2, 0.35, 'sine', 0.12);
  },
  pour() {
    tone(220, 0, 0.3, 'sine', 0.08);
    tone(180, 0.15, 0.3, 'sine', 0.08);
  },
  wind() {
    tone(440, 0, 0.1, 'square', 0.05);
    tone(440, 0.12, 0.1, 'square', 0.05);
    tone(440, 0.24, 0.1, 'square', 0.05);
    tone(660, 0.36, 0.25, 'square', 0.05);
  },
  wrong() {
    tone(180, 0, 0.2, 'sawtooth', 0.05);
  },
  win() {
    tone(523, 0, 0.25, 'sine', 0.12);
    tone(659, 0.15, 0.25, 'sine', 0.12);
    tone(784, 0.3, 0.3, 'sine', 0.12);
    tone(1047, 0.45, 0.5, 'sine', 0.12);
  },
  start() {
    tone(392, 0, 0.2, 'sine', 0.1);
    tone(523, 0.15, 0.3, 'sine', 0.1);
  },
  step() {
    tone(160, 0, 0.05, 'sine', 0.04);
  },
};

export function playSound(state, name) {
  if (state.muted) return;
  const sound = SOUNDS[name];
  if (sound) {
    try {
      sound(state);
    } catch {
      // Audio is decoration; a blocked context never stops the game.
    }
  }
}

export function unlockAudio() {
  context();
}
