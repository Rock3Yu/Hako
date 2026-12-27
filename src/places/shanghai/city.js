import * as THREE from 'three';
import { KERB } from './layout.js';
import { Batch } from '../../core/batch.js';

// 窗格由着色器画（materials.js 的 tower）：aCell 是「第几列第几行」，整数处是格子的边
const cells = (geo, nx, ny) => { const g = geo.index ? geo.toNonIndexed() : geo, uv = g.attributes.uv; g.setAttribute('aCell', new THREE.BufferAttribute(Float32Array.from({ length: uv.count * 2 }, (_, i) => (i % 2 ? uv.getY(i >> 1) * ny : uv.getX(i >> 1) * nx)), 2)); return g; };
const pane = (b, key, w, h, x, y, z, ry, nx, ny) => b.place('tower', key, cells(new THREE.PlaneGeometry(w, h), nx, ny), x, y, z, { ry });

// 高架后面的天际线，按缩小的比例做，像远景一样
export function buildSkyline() {
  const b = new Batch(), Z = -10.75, y0 = KERB;
  // 临江的一排矮楼
  for (const [x, w, h, k] of [[-10.6, 1.9, 2.6, 'deco'], [-8.5, 1.7, 3.3, 'stoneLight'], [-4.2, 1.8, 2.9, 'decoTrim'], [-2.1, 1.7, 3.6, 'stoneLight'], [7.9, 1.8, 3.1, 'deco'], [10.3, 2.0, 2.5, 'stoneLight']]) {
    b.box('matte', k, w, h, 1.5, x, y0, Z - 0.25); b.box('matte', 'stoneDark', w + 0.14, 0.12, 1.64, x, y0 + h, Z - 0.25);
    for (const s of [1, -1]) pane(b, 'steel', w - 0.3, h - 0.5, x, y0 + h / 2 + 0.05, Z - 0.25 + s * 0.756, s > 0 ? 0 : Math.PI, 7, Math.round((h - 0.5) / 0.26));
  }
  // 电视塔：三根柱子串起大小球
  b.at(-6.35, y0, Z, 0, () => {
    b.cyl('matte', 'concrete', 0.95, 1.05, 0.3, 0, 0, 0, { seg: 24 });
    for (let i = 0; i < 3; i++) { const a = (i * Math.PI * 2) / 3 + 0.5; b.cyl('matte', 'stoneLight', 0.13, 0.13, 9.0, Math.cos(a) * 0.27, 0.3, Math.sin(a) * 0.27, { seg: 12 }); b.strut('matte', 'stoneLight', [Math.cos(a) * 0.9, 0.3, Math.sin(a) * 0.9], [Math.cos(a) * 0.25, 4.6, Math.sin(a) * 0.25], 0.085, 8); }
    for (const [y, r] of [[6.0, 0.92], [8.95, 0.62]]) { b.ball('pearl', 'white', r, 0, y, 0, { seg: 26, seg2: 18 }); b.cyl('gloss', 'ink', r * 1.006, r * 1.006, 0.1, 0, y - 0.05, 0, { seg: 26, open: true }); b.cyl('metal', 'metal', r * 0.93, r * 0.93, 0.05, 0, y + r * 0.42, 0, { seg: 26 }); }
    for (const y of [7.25, 7.7, 8.1]) b.ball('pearl', 'white', 0.17, 0, y, 0.0, { seg: 12 });
    b.cyl('matte', 'stoneLight', 0.1, 0.15, 1.1, 0, 9.4, 0, { seg: 12 }); b.ball('pearl', 'white', 0.26, 0, 10.45, 0, { seg: 16, seg2: 12 }); b.cyl('metal', 'metal', 0.02, 0.07, 1.9, 0, 10.6, 0, { seg: 8 }); b.ball('lamp', 'lampRed', 0.05, 0, 12.52, 0);
  });
  // 扭转的高楼
  { const g = new THREE.CylinderGeometry(0.6, 1.0, 11.4, 30, 26, true), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), t = (y + 5.7) / 11.4, a = Math.atan2(z, x), k = 1 + 0.1 * Math.cos(3 * a), w = t * 2.0, c = Math.cos(w), s = Math.sin(w); p.setXYZ(i, (x * c - z * s) * k, y + (t > 0.99 ? 0.35 * Math.cos(a + w) : 0), (x * s + z * c) * k); }
    g.computeVertexNormals(); b.add('tower', 'metroBlue', cells(g.translate(1.0, y0 + 5.7, Z), 24, 32)); b.cyl('gloss', 'towerDeep', 0.5, 0.56, 0.08, 1.0, y0 + 11.0, Z, { seg: 20 }); }
  // 顶上开口的高楼：四棱往上收，顶部留一个倒梯形的洞
  b.at(5.5, y0, Z, 0, () => {
    const H = 9.9, s = new THREE.Shape(); s.moveTo(-0.95, 0); s.lineTo(0.95, 0); s.lineTo(0.72, H); s.lineTo(-0.72, H); s.closePath(); const h = new THREE.Path(); h.moveTo(-0.34, H - 1.55); h.lineTo(-0.48, H - 0.28); h.lineTo(0.48, H - 0.28); h.lineTo(0.34, H - 1.55); h.closePath(); s.holes.push(h);
    const g = new THREE.ExtrudeGeometry(s, { depth: 1.2, bevelEnabled: false }).translate(0, 0, -0.6), p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) { const t = p.getY(i) / H; uv.setXY(i, Math.min(1, Math.max(0, (Math.abs(p.getZ(i)) > 0.599 ? p.getX(i) / 1.9 : p.getZ(i) / 1.2) + 0.5)), Math.min(1, t)); p.setZ(i, p.getZ(i) * (1 - 0.62 * t * t)); }
    g.computeVertexNormals(); b.add('tower', 'steel', cells(g, 9, 32));
  });
  // 一节节收上去的塔楼
  b.at(3.2, y0, Z - 0.1, 0, () => { let y = 0; for (const [w, h] of [[1.5, 3.4], [1.3, 2.4], [1.08, 1.5], [0.84, 0.9], [0.56, 0.5]]) { b.box('matte', 'towerSilver', w, h, w, 0, y, 0); for (let i = 0; i < 4; i++) { const a = (i * Math.PI) / 2; pane(b, 'steel', w - 0.16, h - 0.12, Math.sin(a) * (w / 2 + 0.006), y + h / 2, Math.cos(a) * (w / 2 + 0.006), a, Math.max(3, Math.round(w / 0.19)), Math.round((h - 0.12) / 0.27)); } y += h; b.box('metal', 'metal', w + 0.06, 0.06, w + 0.06, 0, y - 0.03, 0); } b.cyl('metal', 'metal', 0.015, 0.09, 1.3, 0, y, 0, { seg: 8 }); });
  return b.build('skyline');
}
