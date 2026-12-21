// audio.js — every sound is synthesized with WebAudio: no files, no network.
// Clicks have weight (a low thock under a bright tick), locks answer in metal,
// and the escape lands on a small tide-bell chord.

let ctx = null;
function ac() {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null, delay = 0) {
  try {
    const a = ac(), t = a.currentTime + delay;
    const o = a.createOscillator(), g = a.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(a.destination);
    o.start(t); o.stop(t + dur + 0.02);
  } catch (e) { /* audio is garnish, never a crash */ }
}

function noise(dur, gain = 0.08, freq = 900, delay = 0) {
  try {
    const a = ac(), t = a.currentTime + delay;
    const buf = a.createBuffer(1, a.sampleRate * dur, a.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
    const src = a.createBufferSource(); src.buffer = buf;
    const f = a.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq;
    const g = a.createGain(); g.gain.value = gain;
    src.connect(f).connect(g).connect(a.destination);
    src.start(t);
  } catch (e) { /* silent room is still a room */ }
}

export const sfx = {
  click()  { tone(180, 0.07, 'triangle', 0.10); tone(1400, 0.03, 'square', 0.02); },
  pickup() { tone(660, 0.09, 'sine', 0.10); tone(990, 0.14, 'sine', 0.10, null, 0.07); },
  keypad() { tone(880, 0.06, 'square', 0.05); },
  deny()   { tone(160, 0.18, 'sawtooth', 0.06, 110); noise(0.08, 0.04, 300); },
  drawer() { noise(0.35, 0.10, 500); tone(90, 0.3, 'triangle', 0.08, 60); },
  crank()  { for (let i = 0; i < 5; i++) { noise(0.05, 0.07, 1600, i * 0.13); tone(300 + i * 60, 0.08, 'triangle', 0.05, null, i * 0.13); } },
  flare()  { noise(0.6, 0.06, 2400); tone(523, 0.7, 'sine', 0.06); tone(784, 0.9, 'sine', 0.05, null, 0.15); },
  dial()   { noise(0.04, 0.08, 2000); tone(420, 0.05, 'square', 0.03); },
  chest()  { tone(70, 0.4, 'triangle', 0.12, 50); noise(0.3, 0.08, 700, 0.05); tone(1180, 0.25, 'sine', 0.06, null, 0.25); },
  unlock() { noise(0.06, 0.10, 2600); tone(1560, 0.2, 'sine', 0.08, null, 0.06); tone(1040, 0.3, 'sine', 0.07, null, 0.16); },
  wheel()  { noise(0.9, 0.09, 380); tone(65, 0.9, 'triangle', 0.10, 48); },
  escape() { [392, 523, 659, 784].forEach((f, i) => tone(f, 1.4, 'sine', 0.09, null, i * 0.18)); noise(1.6, 0.03, 900, 0.2); },
  cat()    { tone(520, 0.22, 'sine', 0.05, 740); },
};
