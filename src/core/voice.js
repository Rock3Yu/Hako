// 人声和动物叫声：声带脉冲经过几个共振峰，按「音高」和「口型」的时间表现场算出来，没有录音
// 口型 [时间, F1, F2, F3, 响度, 气声]，音高 [时间, 赫兹]
const M = { l: [330, 1250, 2700], a: [900, 1350, 2750], o: [560, 900, 2600], u: [370, 720, 2450], e: [470, 2050, 2750], n: [260, 1150, 2350] };
const row = (t, k, amp, air = 0.02) => [t, ...M[k], amp, air];
export const VOICES = {
  // 「老吴、老吴」：两声，第二声拖长
  laowu: {
    dur: 2.05, vibrato: 0.022, rough: 0.16,
    pitch: [[0, 330], [0.1, 300], [0.28, 455], [0.42, 430], [0.52, 440], [0.62, 500], [0.86, 330], [1.0, 330], [1.08, 300], [1.28, 475], [1.42, 440], [1.52, 460], [1.64, 510], [1.86, 380], [2.05, 260]],
    mouth: [row(0, 'l', 0), row(0.04, 'l', 0.35), row(0.09, 'l', 0.4), row(0.15, 'a', 1), row(0.27, 'a', 1), row(0.38, 'o', 0.8), row(0.46, 'u', 0.92), row(0.54, 'u', 1.76), row(0.72, 'u', 1.65), row(0.88, 'u', 0.00), row(0.98, 'l', 0), row(1.03, 'l', 0.38), row(1.08, 'l', 0.42), row(1.14, 'a', 1), row(1.28, 'a', 1), row(1.4, 'o', 0.8), row(1.48, 'u', 0.92), row(1.56, 'u', 1.87), row(1.8, 'u', 1.54), row(2.03, 'u', 0.00)],
  },
  // 日语的「え？」：短，尾音往上挑
  eh: { dur: 0.42, vibrato: 0.004, rough: 0.02, pitch: [[0, 205], [0.12, 195], [0.4, 330]], mouth: [row(0, 'e', 0, 0.1), row(0.04, 'e', 1), row(0.24, 'e', 0.95), row(0.41, 'e', 0, 0.06)] },
  // 「嗯？」：闭着嘴的鼻音，先沉一下再上扬
  ng: { dur: 0.52, vibrato: 0.004, rough: 0.02, nasal: true, pitch: [[0, 215], [0.16, 175], [0.48, 305]], mouth: [row(0, 'n', 0), row(0.06, 'n', 0.9), row(0.34, 'n', 1), row(0.51, 'n', 0)] },
  quack: { dur: 0.66, vibrato: 0, rough: 0.5, pitch: [[0, 330], [0.14, 250], [0.2, 340], [0.36, 250], [0.44, 340], [0.64, 230]], mouth: [[0, 800, 1750, 2900, 0, 0.1], [0.02, 950, 1800, 2900, 1, 0.1], [0.12, 700, 1500, 2900, 0, 0.1], [0.21, 700, 1500, 2900, 0, 0.1], [0.23, 950, 1800, 2900, 1, 0.1], [0.34, 700, 1500, 2900, 0, 0.1], [0.44, 700, 1500, 2900, 0, 0.1], [0.46, 950, 1800, 2900, 0.9, 0.1], [0.62, 700, 1500, 2900, 0, 0.1]] },
};

const at = (table, t) => { let i = 0; while (i < table.length - 2 && table[i + 1][0] < t) i++; const a = table[i], b = table[i + 1], k = Math.max(0, Math.min(1, (t - a[0]) / (b[0] - a[0]))), s = k * k * (3 - 2 * k); return a.map((v, j) => v + (b[j] - v) * s); };

export function synth(name, rate) {
  const v = VOICES[name], n = Math.ceil(v.dur * rate), out = new Float32Array(n), z = Array.from({ length: 4 }, () => [0, 0]), band = v.nasal ? [70, 260, 320, 400] : [95, 120, 190, 280];
  let phase = 0, prev = 0, flip = 1, m = at(v.mouth, 0), co = [], peak = 1e-6;
  for (let i = 0; i < n; i++) {
    const t = i / rate;
    if (i % 64 === 0) { m = at(v.mouth, t); co = [m[1], m[2], m[3], 3700].map((f, k) => { const r = Math.exp((-Math.PI * band[k]) / rate), b = 2 * r * Math.cos((2 * Math.PI * f) / rate); return [1 - b + r * r, b, -r * r]; }); }
    const f0 = at(v.pitch, t)[1] * (1 + v.vibrato * Math.sin(t * 39)); phase += f0 / rate; if (phase >= 1) { phase -= 1; flip = -flip; }
    // 声门脉冲：慢慢张开、很快合上，沙哑时隔一下弱一下
    const g = phase < 0.46 ? (phase / 0.46) ** 2 * (3 - 2 * (phase / 0.46)) : phase < 0.6 ? Math.cos(((phase - 0.46) / 0.14) * Math.PI / 2) : 0; let x = (g * (1 + flip * v.rough) + (Math.random() - 0.5) * m[5] * (0.4 + g)) * m[4];
    for (let k = 0; k < 4; k++) { const [a, b, c] = co[k], y = a * x + b * z[k][0] + c * z[k][1]; z[k][1] = z[k][0]; z[k][0] = y; x = y; }
    out[i] = x - prev * 0.94; prev = x; peak = Math.max(peak, Math.abs(out[i]));
  }
  for (let i = 0; i < n; i++) out[i] *= 0.9 / peak;
  return out;
}
