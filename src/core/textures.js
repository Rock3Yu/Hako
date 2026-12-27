import * as THREE from 'three';
import { PALETTE as P } from './palette.js';
import { HALF, rng } from './layout.js';

export function canvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return [c, c.getContext('2d', { willReadFrequently: true })]; // 这个选项让画布留在内存里，不占显存
}

// 上传到显卡后就把画布缩到 1 像素，不然每张都要白占一份内存
export function canvasTexture(c) {
  const t = new THREE.CanvasTexture(c);
  t.onUpdate = () => { t.onUpdate = null; requestAnimationFrame(() => { c.width = c.height = 1; }); };
  return t;
}

export const alpha = (key, a) => {
  const n = parseInt(P[key].slice(1), 16);
  return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`;
};

// 可平铺的多层值噪声，做表面颗粒、水渍、木纹
export function noiseTexture(size = 256) {
  const data = new Uint8Array(size * size), r = rng(7);
  const layers = [8, 16, 32, 64, 128].map((n) => ({ n, v: Float32Array.from({ length: n * n }, r) }));
  const s = (t) => t * t * (3 - 2 * t);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    let sum = 0, amp = 0.5, tot = 0;
    for (const { n, v } of layers) {
      const fx = (x / size) * n, fy = (y / size) * n, x0 = fx | 0, y0 = fy | 0, x1 = (x0 + 1) % n, y1 = (y0 + 1) % n;
      const tx = s(fx - x0), ty = s(fy - y0);
      sum += amp * ((v[y0 * n + x0] * (1 - tx) + v[y0 * n + x1] * tx) * (1 - ty) + (v[y1 * n + x0] * (1 - tx) + v[y1 * n + x1] * tx) * ty);
      tot += amp; amp *= 0.62;
    }
    data[y * size + x] = 255 * Math.min(1, Math.max(0, (sum / tot - 0.5) * 1.9 + 0.5));
  }
  const t = new THREE.DataTexture(data, size, size, THREE.RedFormat);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = true; t.needsUpdate = true;
  return t;
}

// 整块地面一张图，按世界坐标铺。画什么由各沙盘的 ground() 决定，p 是一套按米作画的画笔
export function groundTexture(size, place) {
  const [c, g] = canvas(size, size), k = size / (HALF * 2), r = rng(21);
  const X = (x) => (x + HALF) * k, Z = (z) => (z + HALF) * k;
  const rect = (key, x0, z0, x1, z1, a = 1) => { g.fillStyle = alpha(key, a); g.fillRect(X(x0), Z(z0), (x1 - x0) * k, (z1 - z0) * k); };
  // 错缝铺的砖石：w、d 是一块的长宽，[面, 亮块, 缝] 三个颜色
  const pave = (x0, z0, x1, z1, w, d, [face, light, line] = ['paving', 'curb', 'pavingLine']) => {
    rect(face, x0, z0, x1, z1);
    let row = 0;
    for (let z = z0; z < z1 - 0.01; z += d, row++) for (let x = x0 - (row % 2) * w / 2; x < x1; x += w) {
      const a = Math.max(x, x0), b = Math.min(x + w, x1), e = Math.min(z + d, z1);
      g.fillStyle = alpha(r() > 0.5 ? light : line, r() * 0.32); g.fillRect(X(a), Z(z), (b - a) * k, (e - z) * k);
      g.strokeStyle = alpha(line, 0.9); g.lineWidth = 0.022 * k; g.strokeRect(X(a), Z(z), (b - a) * k, (e - z) * k);
    }
  };
  // 沥青：麻点、轮迹、裂缝
  const asphalt = (x0, z0, x1, z1) => {
    rect('asphalt', x0, z0, x1, z1);
    for (let i = 0, n = (x1 - x0) * (z1 - z0) * 15; i < n; i++) { g.fillStyle = alpha(r() > 0.5 ? 'white' : 'ink', 0.05 + r() * 0.07); const s = 0.02 + r() * 0.035; g.fillRect(X(x0 + r() * (x1 - x0 - s)), Z(z0 + r() * (z1 - z0 - s)), s * k, s * k); }
  };
  const turf = (x0, z0, x1, z1) => {
    rect('grass', x0, z0, x1, z1);
    for (let i = 0, n = (x1 - x0) * (z1 - z0) * 88; i < n; i++) { g.fillStyle = alpha(['grassDark', 'leafLight', 'grass'][(r() * 3) | 0], 0.55); g.fillRect(X(x0 + r() * (x1 - x0 - 0.03)), Z(z0 + r() * (z1 - z0 - 0.15)), 0.03 * k, (0.05 + r() * 0.1) * k); }
  };
  const manhole = (x, z) => {
    g.fillStyle = alpha('metalDark', 1); g.beginPath(); g.arc(X(x), Z(z), 0.36 * k, 0, 7); g.fill();
    g.strokeStyle = alpha('ink', 0.6); g.lineWidth = 0.03 * k; g.stroke();
    for (let i = 0; i < 5; i++) { g.save(); g.translate(X(x), Z(z)); g.rotate((i / 5) * Math.PI * 2); g.fillStyle = alpha('metal', 0.75); g.beginPath(); g.ellipse(0, -0.17 * k, 0.065 * k, 0.12 * k, 0, 0, 7); g.fill(); g.restore(); }
  };
  place.ground({ g, k, r, X, Z, rect, pave, asphalt, turf, manhole, alpha });
  // 贴墙的暗边，让建筑落在地上
  g.filter = `blur(${0.14 * k}px)`; g.fillStyle = alpha('ink', 0.35);
  for (const { x0, z0, x1, z1 } of place.footprints) g.fillRect(X(x0 - 0.08), Z(z0 - 0.08), (x1 - x0 + 0.16) * k, (z1 - z0 + 0.16) * k);
  g.filter = 'none';

  const t = canvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}

// 红通道：先积水的地方；绿通道：草地（不反光）
export function puddleTexture(place, size = 512) {
  const [c, g] = canvas(size, size), k = size / (HALF * 2), r = rng(5);
  g.fillStyle = '#000'; g.fillRect(0, 0, size, size);
  const blob = (x, z, rad) => {
    const cx = (x + HALF) * k, cz = (z + HALF) * k, gr = g.createRadialGradient(cx, cz, 0, cx, cz, rad * k);
    gr.addColorStop(0, 'rgba(255,0,0,.95)'); gr.addColorStop(1, 'rgba(255,0,0,0)');
    g.fillStyle = gr; g.fillRect(0, 0, size, size);
  };
  for (const [n, x0, z0, x1, z1, s = 1.3] of place.puddles.areas) for (let i = 0; i < n; i++) blob(x0 + r() * (x1 - x0), z0 + r() * (z1 - z0), 0.5 + r() * s);
  for (const p of place.puddles.at ?? []) blob(...p);
  g.globalCompositeOperation = 'lighter'; g.fillStyle = '#0f0';
  for (const [x0, z0, x1, z1] of place.turf ?? []) g.fillRect((x0 + HALF) * k, (z0 + HALF) * k, (x1 - x0) * k, (z1 - z0) * k);
  return canvasTexture(c);
}

// 一簇叶子或花，灰度图，颜色由每片的实例色决定。kind：sakura maple ginkgo plane
const SPRIG = {
  sakura: [26, 17, 13, (g, s, tone) => {
    for (let p = 0; p < 5; p++) {
      g.rotate((Math.PI * 2) / 5);
      g.fillStyle = tone; g.beginPath(); g.ellipse(0, -s * 0.55, s * 0.36, s * 0.52, 0, 0, 7); g.fill();
      g.fillStyle = 'rgba(150,150,150,.35)'; g.beginPath(); g.ellipse(0, -s * 0.2, s * 0.1, s * 0.22, 0, 0, 7); g.fill();
    }
    g.fillStyle = 'rgba(190,150,110,.9)'; g.beginPath(); g.arc(0, 0, s * 0.13, 0, 7); g.fill();
  }],
  maple: [30, 26, 14, (g, s) => { g.beginPath(); for (let i = 0; i < 7; i++) { const a = (i - 3) * 0.62, l = s * [0.55, 0.85, 1.05, 1.2, 1.05, 0.85, 0.55][i]; if (i) g.lineTo(Math.sin(a - 0.31) * s * 0.38, -Math.cos(a - 0.31) * s * 0.38); else g.moveTo(0, s * 0.15); g.lineTo(Math.sin(a) * l, -Math.cos(a) * l); } g.closePath(); g.fill(); g.lineWidth = 2; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, s * 0.6); g.stroke(); }],
  ginkgo: [30, 24, 13, (g, s) => { g.beginPath(); g.moveTo(0, s * 0.4); g.quadraticCurveTo(-s * 0.35, -s * 0.05, -s * 0.85, -s * 0.35); g.quadraticCurveTo(-s * 0.5, -s * 0.95, -s * 0.06, -s * 0.85); g.lineTo(0, -s * 0.5); g.lineTo(s * 0.06, -s * 0.85); g.quadraticCurveTo(s * 0.5, -s * 0.95, s * 0.85, -s * 0.35); g.quadraticCurveTo(s * 0.35, -s * 0.05, 0, s * 0.4); g.fill(); g.lineWidth = 2.5; g.beginPath(); g.moveTo(0, s * 0.35); g.lineTo(0, s * 0.95); g.stroke(); }],
  plane: [24, 30, 15, (g, s) => { g.beginPath(); for (let i = 0; i < 5; i++) { const a = (i - 2) * 0.72, l = s * [0.8, 1.0, 1.15, 1.0, 0.8][i]; if (i) g.lineTo(Math.sin(a - 0.36) * s * 0.55, -Math.cos(a - 0.36) * s * 0.55); else g.moveTo(-s * 0.15, s * 0.3); g.lineTo(Math.sin(a - 0.13) * l * 0.86, -Math.cos(a - 0.13) * l * 0.86); g.lineTo(Math.sin(a) * l, -Math.cos(a) * l); g.lineTo(Math.sin(a + 0.13) * l * 0.86, -Math.cos(a + 0.13) * l * 0.86); } g.lineTo(s * 0.15, s * 0.3); g.closePath(); g.fill(); }],
};
export function leafTexture(kind) {
  const [c, g] = canvas(256, 256), r = rng(3), [n, base, vary, draw] = SPRIG[kind];
  for (let i = 0; i < n; i++) {
    const a = r() * 7, d = Math.sqrt(r()) * 92, s = base + r() * vary;
    g.save(); g.translate(128 + Math.cos(a) * d, 128 + Math.sin(a) * d); g.rotate(r() * 7);
    const shade = 215 + (r() * 40 | 0);
    g.fillStyle = `rgb(${shade},${shade},${shade})`; g.strokeStyle = 'rgba(150,150,150,1)'; draw(g, s, g.fillStyle);
    g.restore();
  }
  const t = canvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}
