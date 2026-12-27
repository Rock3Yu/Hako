import * as THREE from 'three';
import { PALETTE as P } from './palette.js';
import { canvas, canvasTexture, alpha } from './textures.js';

// 一个沙盘的招牌、海报、窗户画在一张图里，少切换材质。店名全部虚构。
export const FONT = '"Hiragino Maru Gothic ProN","Hiragino Sans","Yu Gothic","Noto Sans CJK JP",sans-serif';
export const MINCHO = '"Hiragino Mincho ProN","Yu Mincho","Noto Serif CJK JP",serif';
const W = 2048, H = 1024;
let regions = {};
export const region = (name) => regions[name];

export const fill = (g, key, x, y, w, h, r = 0) => { g.fillStyle = P[key]; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
export const text = (g, key, s, x, y, size, o = {}) => {
  g.fillStyle = P[key]; g.font = `${o.weight ?? 700} ${size}px ${o.font ?? FONT}`;
  g.textAlign = o.align ?? 'center'; g.textBaseline = 'middle'; g.fillText(s, x, y, o.max);
};
export const vtext = (g, key, s, x, y, size, step, o) => [...s].forEach((ch, i) => text(g, key, ch, x, y + i * step, size, o));
export const house = (g, key, x, y, s) => { g.fillStyle = P[key]; g.beginPath(); g.moveTo(x - s, y); g.lineTo(x, y - s * 0.8); g.lineTo(x + s, y); g.lineTo(x + s * 0.72, y); g.lineTo(x + s * 0.72, y + s * 0.75); g.lineTo(x - s * 0.72, y + s * 0.75); g.lineTo(x - s * 0.72, y); g.fill(); };

function windowPane(g, w, h, kind) {
  fill(g, 'windowWarm', 0, 0, w, h);
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, alpha('white', 0.45)); gr.addColorStop(1, alpha('orange', 0.28)); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  if (kind === 'curtain') { for (const s of [0, 1]) for (let i = 0; i < 6; i++) { g.fillStyle = alpha(i % 2 ? 'cream' : 'terracotta', 0.5); g.fillRect(s ? w - (i + 1) * w * 0.045 : i * w * 0.045, 0, w * 0.045, h); } fill(g, 'timber', w * 0.44, h * 0.62, w * 0.14, h * 0.38); g.fillStyle = P.leafDark; g.beginPath(); g.arc(w * 0.51, h * 0.55, w * 0.11, 0, 7); g.fill(); }
  if (kind === 'shoji') { g.fillStyle = alpha('white', 0.55); g.fillRect(0, 0, w, h); g.fillStyle = P.timber; for (let i = 1; i < 4; i++) g.fillRect((w * i) / 4 - 1.5, 0, 3, h); for (let i = 1; i < 6; i++) g.fillRect(0, (h * i) / 6 - 1.5, w, 3); }
  if (kind === 'lattice') { fill(g, 'timberDark', 0, h * 0.72, w, h * 0.28); g.fillStyle = P.timberDark; for (let i = 0; i <= 14; i++) g.fillRect((w * i) / 14 - 2, 0, 5, h); g.fillRect(0, h * 0.34, w, 6); g.fillRect(w / 2 - 5, 0, 10, h); }
  g.strokeStyle = P.offWhite; g.lineWidth = 7; if (kind !== 'lattice') { g.strokeRect(0, 0, w, h); g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(w / 2, h); g.stroke(); }
}

// 每个沙盘都有的：窗、风扇、白板
const COMMON = {
  curtain: [170, 170, (g, w, h) => windowPane(g, w, h, 'curtain')],
  shoji: [170, 170, (g, w, h) => windowPane(g, w, h, 'shoji')],
  frosted: [120, 90, (g, w, h) => windowPane(g, w, h, 'plain')],
  lattice: [260, 260, (g, w, h) => windowPane(g, w, h, 'lattice')],
  fan: [120, 120, (g, w, h) => { fill(g, 'offWhite', 0, 0, w, h); g.fillStyle = P.rubber; g.beginPath(); g.arc(60, 60, 50, 0, 7); g.fill(); g.strokeStyle = P.metal; g.lineWidth = 3; for (let i = 1; i < 6; i++) { g.beginPath(); g.arc(60, 60, i * 10, 0, 7); g.stroke(); } for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(60, 60); g.lineTo(60 + 50 * Math.cos(i * 1.57 + 0.4), 60 + 50 * Math.sin(i * 1.57 + 0.4)); g.stroke(); } }],
  blank: [16, 16, (g, w, h) => fill(g, 'white', 0, 0, w, h)],
};

export function buildAtlas(art) {
  regions = { whole: [0, 0, 1, 1] };
  const [c, g] = canvas(W, H), pad = 6;
  let x = pad, y = pad, row = 0;
  for (const [name, [w, h, draw]] of Object.entries({ ...COMMON, ...art }).sort((a, b) => b[1][1] - a[1][1])) {
    if (x + w + pad > W) { x = pad; y += row + pad; row = 0; }
    g.save(); g.translate(x, y); g.beginPath(); g.rect(0, 0, w, h); g.clip(); draw(g, w, h); g.restore();
    regions[name] = [x / W, 1 - (y + h) / H, (x + w) / W, 1 - y / H];
    x += w + pad; row = Math.max(row, h);
  }
  if (y + row > H) console.warn('atlas overflow', y + row);
  const t = canvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}

// 铭牌单独一张高清贴图，拉近了看字也清楚
export function plaqueTexture([left, right]) {
  const w = 2048, h = 410, [c, g] = canvas(w, h);
  fill(g, 'brass', 0, 0, w, h);
  g.strokeStyle = P.walnutDark; g.lineWidth = 9; g.strokeRect(30, 30, w - 60, h - 60);
  g.lineJoin = 'round'; g.lineWidth = 5; g.font = `700 250px ${MINCHO}`; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = P.ink; g.strokeStyle = P.ink; // 描一圈边，明朝体的细横画远看才不会断
  for (const [s, x] of [[left, w * 0.29], [right, w * 0.71]]) { g.strokeText(s, x, h * 0.52); g.fillText(s, x, h * 0.52); }
  const t = canvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16;
  return t;
}
