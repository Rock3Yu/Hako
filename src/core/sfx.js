import { synth } from './voice.js';

// 点击彩蛋的声音，全部现场合成。kit 由 audio.js 提供：ctx、tone、gain、filter、play(pos => …)
export function createSfx({ ctx, rnd, tone, gain, filter, play }) {
  const cache = {}, last = {};
  const voice = (name) => { const c = ctx(); if (!cache[name]) { const d = synth(name, c.sampleRate), b = c.createBuffer(1, d.length, c.sampleRate); b.copyToChannel(d, 0); cache[name] = b; } return cache[name]; };
  const hiss = () => { const c = ctx(); if (!cache.hiss) { const b = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; cache.hiss = b; } const s = c.createBufferSource(); s.buffer = cache.hiss; s.loop = true; return s; };
  // 一阵滤过的噪声：f0 到 f1，t 起，持续 dur
  const puff = (o, type, f0, f1, q, t, dur, vol, attack = 0.02) => { const g = gain(0.0001, o), f = filter(type, f0, q, g), s = hiss(); f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + attack); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); s.connect(f); s.start(t, Math.random()); s.stop(t + dur + 0.05); };
  const say = (name, vol) => play((t, o, rate = 1) => { if (t < (last[name] ?? 0)) return; const b = voice(name), n = ctx().createBufferSource(); last[name] = t + (b.duration / rate) * 0.8; n.buffer = b; n.playbackRate.value = rate; n.connect(gain(vol, o)); n.start(t); });
  const HORN = { tram: [[370, 466], [0], 0.95], local: [[330, 415], [0, 0.42], 0.34], diesel: [[196, 233, 294, 349], [0], 1.7], metro: [[440, 554, 659], [0, 0.34], 0.26] };
  return {
    laowu: say('laowu', 0.34), eh: say('eh', 0.3), ng: say('ng', 0.34), quack: say('quack', 0.22),
    horn: play((t, o, kind = 'tram') => {
      if (t < (last.horn ?? 0)) return; const [notes, starts, dur] = HORN[kind]; last.horn = t + 0.6; const f = filter('lowpass', 1500, 0.6, o);
      for (const d of starts) for (const n of notes) { const w = ctx().createOscillator(), g = gain(0.0001, f), a = t + d; w.type = 'sawtooth'; w.detune.value = rnd(-7, 7); w.frequency.setValueAtTime(n * 0.95, a); w.frequency.linearRampToValueAtTime(n, a + 0.09); g.gain.setValueAtTime(0.0001, a); g.gain.exponentialRampToValueAtTime(0.17 / notes.length, a + 0.07); g.gain.setValueAtTime(0.17 / notes.length, a + dur * 0.75); g.gain.exponentialRampToValueAtTime(0.0001, a + dur); w.connect(g); w.start(a); w.stop(a + dur + 0.05); }
    }),
    // 转铃：一串很密的敲击，响两下
    bell: play((t, o) => { for (const d of [0, 0.42]) for (let i = 0; i < 6; i++) for (const [f, v] of [[2350, 0.03], [3870, 0.014], [5480, 0.006]]) tone(o, 'sine', f, f, t + d + i * 0.045, 0.32, v * (1 - i * 0.1), 0.002); }),
    zap: play((t, o) => { const f = filter('bandpass', 1900, 0.7, gain(0.5, o)); for (let i = 0; i < 13; i++) { const a = t + i * 0.06 + rnd(0, 0.03); tone(f, 'sawtooth', rnd(90, 130), 100, a, rnd(0.03, 0.07), rnd(0.08, 0.3), 0.002); puff(o, 'highpass', 3600, 2600, 0.7, a, 0.035, rnd(0.03, 0.12), 0.002); } }),
    slide: play((t, o) => { puff(o, 'bandpass', 480, 820, 1.4, t, 0.42, 0.2, 0.06); tone(o, 'triangle', 170, 90, t + 0.4, 0.08, 0.16, 0.003); }),
    creak: play((t, o) => { for (let i = 0; i < 16; i++) tone(filter('bandpass', 620 + i * 26, 5, gain(0.9, o)), 'sawtooth', 84 + i * 3, 80, t + i * 0.034 + rnd(0, 0.012), 0.045, 0.1, 0.004); tone(o, 'triangle', 120, 62, t + 0.62, 0.12, 0.2, 0.003); }),
    rustle: play((t, o) => { for (let i = 0; i < 5; i++) puff(o, 'bandpass', rnd(3200, 5200), rnd(2400, 3600), 0.7, t + i * 0.11 + rnd(0, 0.05), rnd(0.16, 0.34), rnd(0.03, 0.07), 0.04); }),
    thud: play((t, o) => { tone(o, 'triangle', 190, 70, t, 0.11, 0.26, 0.003); }),
    splash: play((t, o) => { puff(o, 'bandpass', 1300, 480, 0.8, t, 0.34, 0.13, 0.05); tone(o, 'sine', rnd(420, 560), rnd(800, 1000), t + 0.1, 0.07, 0.035, 0.01); }),
    // 古筝似的一小串五声音阶
    zither: play((t, o) => { [587.3, 659.3, 784, 880, 1046.5, 880, 1174.7].forEach((f, i) => { tone(o, 'triangle', f * 1.01, f, t + i * 0.13, 1.3, 0.07, 0.003); tone(o, 'sine', f * 2, f * 2, t + i * 0.13, 0.5, 0.02, 0.002); }); }),
    signal: play((t, o) => { tone(o, 'square', 1500, 700, t, 0.025, 0.05, 0.001); for (const d of [0.05, 0.3]) for (const [f, v] of [[880, 0.07], [2210, 0.02]]) tone(o, 'sine', f, f, t + d, 0.5, v, 0.003); }),
    laser: play((t, o) => { for (let i = 0; i < 5; i++) { tone(o, 'sawtooth', 1900 - i * 130, 210, t + i * 0.15, 0.24, 0.045, 0.004); tone(o, 'sine', 2600 - i * 120, 330, t + i * 0.15, 0.26, 0.06, 0.004); } for (const [i, f] of [523, 784, 1046, 1568].entries()) tone(o, 'sine', f, f * 1.01, t + 0.8 + i * 0.09, 1.5, 0.035, 0.05); }),
  };
}
