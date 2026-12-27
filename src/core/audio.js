import rainUrl from '../assets/rain.m4a?inline';
import meowUrl from '../assets/meow.m4a?inline';
import { createSfx } from './sfx.js';

// 雨声和猫叫是外部录音（见 ASSETS.md），其余用 Web Audio 现场合成。第一次点击之后才创建 AudioContext。
const RAIN_PAD = 0.5, RAIN_LOOP = 16; // 与 tools/convert-assets.mjs 一致
const bytes = (uri) => Uint8Array.from(atob(uri.slice(uri.indexOf(',') + 1)), (c) => c.charCodeAt(0)).buffer;
export function createAudio() {
  let ctx = null, master, bus = {}, muted = false, mix = null, nextBird = 0, nextChime = 0, nextCricket = 0, nextClack = 0, nextBell = 0, nextPigeon = 0, place = {}, train, trainPan, water; const samples = {};
  const rnd = (a, b) => a + Math.random() * (b - a);

  const noise = (seconds, brown) => {
    const b = ctx.createBuffer(1, ctx.sampleRate * seconds, ctx.sampleRate), d = b.getChannelData(0); let l = 0;
    for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; d[i] = brown ? (l = (l + 0.02 * w) / 1.02) * 3.5 : w; }
    const f = Math.min(4000, d.length >> 2); for (let i = 0; i < f; i++) { const k = i / f; d[i] = d[i] * k + d[d.length - f + i] * (1 - k); }
    const s = ctx.createBufferSource(); s.buffer = b; s.loop = true; s.loopEnd = seconds - f / ctx.sampleRate; s.start(); return s;
  };
  const gain = (v, to) => { const g = ctx.createGain(); g.gain.value = v; g.connect(to); return g; };
  const filter = (type, f, q, to) => { const n = ctx.createBiquadFilter(); n.type = type; n.frequency.value = f; n.Q.value = q; n.connect(to); return n; };
  const pan = (p, to) => { const n = ctx.createStereoPanner(); n.pan.value = Math.max(-1, Math.min(1, p)); n.connect(to); return n; };
  const tone = (to, type, f0, f1, t, dur, vol, attack = 0.01) => {
    const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + attack); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(g).connect(to); o.start(t); o.stop(t + dur + 0.05);
  };

  function start() {
    if (ctx) { if (ctx.state === 'suspended' && !document.hidden) ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    ctx = new AC(); const limiter = ctx.createDynamicsCompressor(); limiter.connect(ctx.destination);
    master = gain(0, limiter); master.gain.linearRampToValueAtTime(muted ? 0 : 0.8, ctx.currentTime + 1.5);
    for (const k of ['wind', 'birds', 'rain', 'crickets', 'chime', 'hum']) bus[k] = gain(0, master);
    const wf = filter('bandpass', 420, 0.5, gain(0.5, bus.wind)); noise(7, true).connect(wf);
    const lfo = ctx.createOscillator(), depth = ctx.createGain(); lfo.frequency.value = 0.09; depth.gain.value = 210; lfo.connect(depth).connect(wf.frequency); lfo.start();
    ctx.decodeAudioData(bytes(rainUrl)).then((b) => {
      const n = ctx.createBufferSource(); n.buffer = b; n.loop = true; n.loopStart = RAIN_PAD / 2; n.loopEnd = RAIN_PAD / 2 + RAIN_LOOP; n.connect(gain(0.5, bus.rain)); n.start(0, RAIN_PAD / 2); samples.rain = true;
    }).catch(() => { noise(5).connect(filter('highpass', 1300, 0.3, filter('lowpass', 7600, 0.3, gain(0.075, bus.rain)))); noise(6, true).connect(filter('lowpass', 520, 0.4, gain(0.42, bus.rain))); }); // 解不了码就退回合成雨声
    ctx.decodeAudioData(bytes(meowUrl)).then((b) => { samples.meow = b; }).catch(() => {});
    for (const [f, v] of [[100, 0.05], [200, 0.022], [301, 0.008]]) { const o = ctx.createOscillator(); o.frequency.value = f; o.connect(gain(v, bus.hum)); o.start(); }
    water = gain(0, master); noise(6, true).connect(filter('lowpass', 900, 0.5, gain(0.5, water))); noise(5).connect(filter('bandpass', 1500, 0.6, gain(0.02, water)));
    trainPan = pan(0, master); train = gain(0, trainPan); noise(5, true).connect(filter('lowpass', 260, 0.6, gain(1.5, train))); noise(4).connect(filter('bandpass', 1700, 1.2, gain(0.035, train)));
    if (mix) setMix(mix); setPlace(place);
  }
  // 各地特有的声音：water 河水，pigeons 鸽哨，bells 自行车铃，数值是响度
  const setPlace = (p = {}) => { place = p; if (ctx) water.gain.setTargetAtTime(p.water ?? 0, ctx.currentTime, 0.6); };
  const setMix = (m) => { mix = m; if (ctx) for (const k in bus) bus[k].gain.setTargetAtTime(m[k], ctx.currentTime, 0.4); };

  function update(sound, rainy) {
    if (!ctx || ctx.state !== 'running') return;
    const t = ctx.currentTime;
    train.gain.setTargetAtTime(sound.level * 0.55, t, 0.15); trainPan.pan.setTargetAtTime(sound.pan * 0.8, t, 0.1);
    if (sound.level > 0.15 && t > nextClack) { nextClack = t + 0.86 / sound.pace; for (const d of [0, 0.13]) tone(trainPan, 'triangle', 150, 58, t + d, 0.09, 0.16 * sound.level, 0.004); }
    if (mix.birds > 0.05 && t > nextBird) {
      nextBird = t + rnd(1.6, 5.5) / Math.max(0.3, mix.birds); const p = pan(rnd(-0.9, 0.9), bus.birds), base = rnd(2500, 4200), n = 2 + ((Math.random() * 4) | 0), v = rnd(0.018, 0.05);
      for (let i = 0; i < n; i++) tone(p, 'sine', base * rnd(0.95, 1.2), base * rnd(0.75, 1.35), t + i * rnd(0.09, 0.15), rnd(0.06, 0.12), v);
    }
    if (mix.crickets > 0.05 && t > nextCricket) {
      nextCricket = t + rnd(0.55, 1.5); const p = pan(rnd(-0.9, 0.9), bus.crickets), f = rnd(3900, 4600);
      for (let i = 0; i < 5; i++) tone(p, 'sine', f, f * 0.99, t + i * 0.052, 0.04, 0.014);
    }
    if (mix.chime > 0.05 && t > nextChime) {
      nextChime = t + rnd(3.5, 9) / mix.chime; const p = pan(-0.4, bus.chime), notes = [1174.7, 1396.9, 1568, 1760, 2093];
      for (let i = 0, n = 1 + ((Math.random() * 3) | 0); i < n; i++) { const f = notes[(Math.random() * 5) | 0], at = t + i * rnd(0.14, 0.4); tone(p, 'sine', f, f, at, 2.6, 0.03, 0.004); tone(p, 'sine', f * 2.76, f * 2.76, at, 0.8, 0.008, 0.003); }
    }
    // 鸽哨：几个很近的音叠在一起，从一边飘到另一边
    if (place.pigeons && rainy < 0.3 && mix.crickets < 0.6 && t > nextPigeon) {
      nextPigeon = t + rnd(13, 22); const p = pan(-0.7, master); p.pan.linearRampToValueAtTime(0.7, t + 7);
      for (const f of [622, 740, 831, 988]) { const o = ctx.createOscillator(), g = ctx.createGain(), v = 0.008 * place.pigeons * rnd(0.7, 1.2); o.frequency.setValueAtTime(f * 0.97, t); o.frequency.linearRampToValueAtTime(f * 1.03, t + 3.5); o.frequency.linearRampToValueAtTime(f * 0.96, t + 7); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 2.6); g.gain.linearRampToValueAtTime(0.0001, t + 7); o.connect(g).connect(p); o.start(t); o.stop(t + 7.1); }
    }
    if (place.bells && t > nextBell) { nextBell = t + rnd(9, 20); const p = pan(rnd(-0.8, 0.8), master); for (const d of [0, 0.11, 0.34, 0.45]) for (const [f, v] of [[2350, 0.016], [3870, 0.007]]) tone(p, 'sine', f, f, t + d, 0.35, v * place.bells, 0.003); }
    if (rainy > 0.4 && Math.random() < 0.1) tone(pan(rnd(-0.8, 0.8), bus.rain), 'sine', rnd(900, 2100), rnd(500, 800), t, 0.05, rnd(0.008, 0.028), 0.002);
  }

  const play = (fn) => (pos, ...rest) => { if (ctx?.state === 'running') fn(ctx.currentTime, pan((pos?.x ?? 0) / 14, master), ...rest); };
  const sfx = createSfx({ ctx: () => ctx, rnd, tone, gain, filter, play });
  const meowing = play((t, o) => { if (!samples.meow) return; const n = ctx.createBufferSource(); n.buffer = samples.meow; n.playbackRate.value = rnd(0.94, 1.12); n.connect(gain(0.4, o)); n.start(t); });
  return {
    get state() { return { ctx: ctx?.state ?? 'none', rain: !!samples.rain, meow: samples.meow?.duration ?? 0 }; },
    start, setMix, setPlace, update, sfx,
    clunk: play((t, o) => { tone(o, 'triangle', 190, 62, t, 0.16, 0.42, 0.003); tone(o, 'square', 900, 320, t + 0.02, 0.05, 0.035, 0.002); tone(o, 'triangle', 260, 120, t + 0.33, 0.08, 0.15, 0.002); tone(o, 'triangle', 300, 150, t + 0.5, 0.06, 0.07, 0.002); }),
    beep: play((t, o) => tone(o, 'sine', 1568, 1568, t, 0.12, 0.05)),
    // 北京、上海的猫会喊「老吴」
    meow(pos) { if (place.cat === 'laowu') sfx.laowu(pos, rnd(0.94, 1.12)); else meowing(pos); },
    door: play((t, o) => { tone(o, 'sine', 880, 880, t, 0.7, 0.045, 0.006); tone(o, 'sine', 659.3, 659.3, t + 0.28, 0.9, 0.045, 0.006); }),
    toggle() { muted = !muted; if (ctx) master.gain.setTargetAtTime(muted ? 0 : 0.8, ctx.currentTime, 0.08); return muted; },
    pause(hidden) { if (ctx) hidden ? ctx.suspend() : ctx.resume(); },
  };
}
