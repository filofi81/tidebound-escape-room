// Tiny WebAudio synth: every sound in Tidebound is generated here, no audio files.
let ctx = null;
let master = null;
let muted = false;
let rainStarted = false;

export function ensureAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = muted ? 0 : 0.5;
  master.connect(ctx.destination);
  startRain();
}

export function toggleMute() {
  muted = !muted;
  if (master) master.gain.value = muted ? 0 : 0.5;
  return muted;
}
export function isMuted() { return muted; }

function tone(freq, dur, { type = 'sine', gain = 0.18, slide = 0, delay = 0 } = {}) {
  if (!ctx) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t0 + dur);
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(gain, t0 + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(master);
  osc.start(t0); osc.stop(t0 + dur + 0.05);
}

function noise(dur, { gain = 0.12, freq = 900, q = 0.8, delay = 0, type = 'bandpass' } = {}) {
  if (!ctx) return;
  const t0 = ctx.currentTime + delay;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
  const src = ctx.createBufferSource(); src.buffer = buf;
  const filter = ctx.createBiquadFilter(); filter.type = type; filter.frequency.value = freq; filter.Q.value = q;
  const g = ctx.createGain();
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(gain, t0 + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(filter).connect(g).connect(master);
  src.start(t0);
}

function startRain() {
  if (!ctx || rainStarted) return;
  rainStarted = true;
  const len = ctx.sampleRate * 2;
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) { const w = Math.random() * 2 - 1; last = (last + 0.03 * w) / 1.03; data[i] = last * 3.2; }
  const src = ctx.createBufferSource(); src.buffer = buf; src.loop = true;
  const filter = ctx.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = 1400;
  const g = ctx.createGain(); g.gain.value = 0.05;
  src.connect(filter).connect(g).connect(master);
  src.start();
  // slow swell, like wind gusts against the window
  const lfo = ctx.createOscillator(); lfo.frequency.value = 0.07;
  const lfoGain = ctx.createGain(); lfoGain.gain.value = 0.02;
  lfo.connect(lfoGain).connect(g.gain); lfo.start();
}

export const sfx = {
  click() { tone(660, 0.06, { type: 'triangle', gain: 0.08 }); },
  hover() { tone(880, 0.03, { type: 'sine', gain: 0.02 }); },
  paper() { noise(0.25, { gain: 0.06, freq: 2400, q: 0.4 }); },
  beep(digit) { tone(520 + digit * 45, 0.09, { type: 'square', gain: 0.045 }); },
  deny() { tone(160, 0.22, { type: 'sawtooth', gain: 0.07, slide: -60 }); tone(150, 0.22, { type: 'sawtooth', gain: 0.07, slide: -50, delay: 0.14 }); },
  unlock() { noise(0.08, { gain: 0.16, freq: 500, q: 2 }); tone(210, 0.16, { type: 'triangle', gain: 0.2, slide: -80, delay: 0.05 }); tone(980, 0.18, { type: 'sine', gain: 0.1, delay: 0.12 }); },
  pickup() { tone(740, 0.1, { type: 'triangle', gain: 0.12 }); tone(1108, 0.16, { type: 'triangle', gain: 0.12, delay: 0.08 }); },
  dial() { noise(0.045, { gain: 0.1, freq: 1800, q: 3 }); },
  crank(turn) { tone(120 + turn * 40, 0.3, { type: 'sawtooth', gain: 0.05, slide: 90 }); noise(0.3, { gain: 0.05, freq: 700, q: 1 }); },
  switchOn() { noise(0.05, { gain: 0.14, freq: 1200, q: 2 }); tone(90, 0.4, { type: 'sine', gain: 0.12, delay: 0.05 }); },
  thunder() { noise(1.6, { gain: 0.14, freq: 110, q: 0.4, type: 'lowpass' }); },
  meow() { tone(620, 0.35, { type: 'sawtooth', gain: 0.045, slide: 260 }); tone(880, 0.3, { type: 'sawtooth', gain: 0.04, slide: -420, delay: 0.18 }); },
  win() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.55, { type: 'triangle', gain: 0.14, delay: i * 0.16 })); },
};
