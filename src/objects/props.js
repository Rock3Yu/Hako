import * as THREE from 'three';
import { KERB } from '../core/layout.js';

// 几个沙盘都用得到的小道具，往传进来的 Batch 里添东西
export function bicycle(b, frame) {
  b.mark('bike', [[0, 0.5, 0], [0.36, 0.98, 0]]);
  for (const x of [-0.52, 0.52]) { b.torus('matte', 'rubber', 0.31, 0.022, x, 0.33, 0, { seg: 24 }); b.torus('metal', 'metal', 0.285, 0.01, x, 0.33, 0, { seg: 24 }); for (let i = 0; i < 4; i++) { const a = (i * Math.PI) / 4; b.strut('metal', 'metal', [x - 0.28 * Math.cos(a), 0.33 - 0.28 * Math.sin(a), 0], [x + 0.28 * Math.cos(a), 0.33 + 0.28 * Math.sin(a), 0], 0.005, 3); } b.cyl('metal', 'metalDark', 0.03, 0.03, 0.12, x, 0.27, 0, { rx: Math.PI / 2, seg: 8 }); }
  const P = (p, q, r = 0.02) => b.strut('gloss', frame, p, q, r);
  P([-0.52, 0.33, 0], [-0.08, 0.3, 0]); P([-0.08, 0.3, 0], [-0.2, 0.78, 0]); P([-0.08, 0.3, 0], [0.36, 0.66, 0], 0.026); P([-0.52, 0.33, 0], [-0.19, 0.7, 0], 0.012); P([0.52, 0.33, 0], [0.36, 0.86, 0]);
  b.box('matte', 'ink', 0.26, 0.06, 0.15, -0.22, 0.8, 0, { r: 0.02 }); b.strut('metal', 'metal', [0.36, 0.86, 0], [0.33, 0.98, 0], 0.014); b.strut('metal', 'metal', [0.3, 0.98, -0.27], [0.3, 0.98, 0.27], 0.012);
  b.box('metal', 'metal', 0.3, 0.02, 0.32, 0.6, 0.66, 0); for (const s of [-1, 1]) { b.box('metal', 'metal', 0.3, 0.22, 0.012, 0.6, 0.67, s * 0.16); b.box('metal', 'metal', 0.012, 0.22, 0.32, 0.6 + s * 0.15, 0.67, 0); }
  b.box('metal', 'metalDark', 0.34, 0.02, 0.14, -0.52, 0.68, 0);
}

export function plant(b, r, x, z, s, pot, kind, y = KERB) {
  b.cyl('matte', pot, 0.17 * s, 0.12 * s, 0.26 * s, x, y, z, { seg: 10 }); b.cyl('matte', 'soilDark', 0.15 * s, 0.15 * s, 0.02, x, y + 0.25 * s, z, { seg: 10 });
  const n = kind === 'bush' ? 9 : 11;
  for (let i = 0; i < n; i++) {
    const a = r() * 7, k = ['leaf', 'leafDark', 'leafLight'][(r() * 3) | 0];
    if (kind === 'bush') b.ball('matte', k, (0.08 + r() * 0.07) * s, x + Math.cos(a) * 0.12 * s, y + (0.34 + r() * 0.24) * s, z + Math.sin(a) * 0.12 * s, { seg: 6, seg2: 5 });
    else b.place('matte', k, new THREE.ConeGeometry(0.035 * s, 0.55 * s, 4).translate(0, 0.27 * s, 0), x, y + 0.24 * s, z, { ry: a, rx: 0.15 + r() * 0.75, sz: 0.4 });
  }
  if (kind === 'bush') for (let i = 0; i < 6; i++) { const a = r() * 7; b.ball('matte', r() > 0.5 ? 'pink' : 'white', 0.03 * s, x + Math.cos(a) * 0.2 * s, y + (0.42 + r() * 0.2) * s, z + Math.sin(a) * 0.2 * s, { seg: 6, seg2: 4 }); }
}

// 啤酒、汽水筐
export const crate = (b, k, x, y, z, ry) => b.at(x, y, z, ry, () => { b.box('matte', k, 0.5, 0.03, 0.36, 0, 0, 0); for (const s of [-1, 1]) { for (const yy of [0.02, 0.17]) { b.box('matte', k, 0.5, 0.1, 0.025, 0, yy, s * 0.17); b.box('matte', k, 0.025, 0.1, 0.36, s * 0.24, yy, 0); } for (const t of [-1, 1]) b.box('matte', k, 0.04, 0.28, 0.04, s * 0.23, 0, t * 0.16); } for (let i = 0; i < 6; i++) b.cyl('gloss', 'olive', 0.045, 0.05, 0.2, -0.16 + (i % 3) * 0.16, 0.03, i < 3 ? -0.08 : 0.08, { seg: 7 }); });

export const bench = (b, x, y, z, ry, wood = 'timberLight') => b.at(x, y, z, ry, () => { for (const s of [-1, 1]) b.box('matte', 'concrete', 0.14, 0.42, 0.42, s * 0.62, 0, 0); for (let i = 0; i < 3; i++) b.box('wood', wood, 1.7, 0.05, 0.13, 0, 0.42, -0.15 + i * 0.15); });

export const stoneLantern = (b, x, y, z, ry = 0, s = 1) => b.at(x, y, z, ry, () => {
  const box = (m, k, w, h, d, px, py, pz, o) => b.box(m, k, w * s, h * s, d * s, px * s, py * s, pz * s, o), cyl = (m, k, a, c, h, px, py, pz, o) => b.cyl(m, k, a * s, c * s, h * s, px * s, py * s, pz * s, o);
  box('matte', 'concreteDark', 0.62, 0.14, 0.62, 0, 0, 0, { r: 0.03 * s }); cyl('matte', 'concrete', 0.11, 0.14, 0.55, 0, 0.14, 0, { seg: 8 }); box('matte', 'concrete', 0.44, 0.1, 0.44, 0, 0.69, 0, { r: 0.02 * s }); box('lamp', 'lampWarm', 0.2, 0.22, 0.2, 0, 0.79, 0);
  for (const [px, pz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) box('matte', 'concrete', 0.07, 0.24, 0.07, px * 0.12, 0.79, pz * 0.12);
  cyl('matte', 'concreteDark', 0.1, 0.42, 0.2, 0, 1.03, 0, { seg: 4, ry: Math.PI / 4 }); b.ball('matte', 'concrete', 0.08 * s, 0, 1.28 * s, 0);
});

// 垂下来的线：两端固定，中段随风摆
export function wire(b, a, z, sag, r = 0.016, key = 'ink') {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...z), pts = []; b.mark('wire', [a, z], { sag });
  for (let i = 0; i <= 14; i++) { const t = i / 14, p = A.clone().lerp(B, t); p.y -= sag * 4 * t * (1 - t); pts.push(p); }
  const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 18, r, 4), uv = g.attributes.uv;
  g.setAttribute('aSway', new THREE.BufferAttribute(Float32Array.from({ length: uv.count }, (_, i) => { const t = uv.getX(i); return 4 * t * (1 - t) * Math.min(1.4, sag * 2.2); }), 1));
  b.add('wire', key, g);
}

// 贩卖机的箱体，正面的画在图集里
export const vendingBody = (b, { x, z, y = KERB, key }, color, skin = 'gloss') => { b.box(skin, color, 1.04, 1.86, 0.74, x, y + 0.05, z, { r: 0.05, seg: 2 }); b.box('matte', 'concreteDark', 1.0, 0.06, 0.66, x, y, z); b.decal(key, key, 0.98, 1.78, x, y + 0.98, z + 0.374); };

// 电线杆：两层横担、脚钉、警示带。turn 让横担转 90 度
export function utilityPole(b, x, y, z, { H = 7.6, key = 'concrete', turn = false, band = true, arms = [H - 0.9, H - 0.35] } = {}) {
  b.cyl('matte', key, 0.1, 0.16, H, x, y, z, { seg: 12 });
  for (const h of arms) { if (turn) b.box('metal', 'steel', 1.5, 0.08, 0.08, x, y + h, z); else b.box('metal', 'steel', 0.08, 0.08, 1.5, x, y + h, z); for (const s of [-0.62, 0, 0.62]) b.cyl('gloss', 'offWhite', 0.05, 0.065, 0.16, x + (turn ? s : 0), y + h + 0.08, z + (turn ? 0 : s), { seg: 8 }); }
  for (let k = 0; k < 8; k++) b.strut('metal', 'metalDark', [x - 0.23, y + 2.2 + k * 0.5, z], [x + 0.23, y + 2.2 + k * 0.5, z], 0.014, 5);
  if (band) for (let k = 0; k < 5; k++) b.cyl('matte', k % 2 ? 'ink' : 'yellow', 0.165, 0.168, 0.16, x, y + 0.35 + k * 0.16, z, { seg: 12, open: true });
}
// 杆上伸出来的路灯，朝 (dx, dz)
export const poleLamp = (b, x, y, z, dx, dz) => { b.strut('metal', 'steel', [x, y, z], [x + dx, y + 0.35, z + dz], 0.035); b.at(x + dx, y + 0.27, z + dz, Math.atan2(dx, dz), () => { b.box('gloss', 'offWhite', 0.24, 0.1, 0.6, 0, 0.03, 0.12, { r: 0.03 }); b.box('lamp', 'lampWarm', 0.18, 0.03, 0.5, 0, 0.005, 0.12); }); };
// 两根同向电线杆之间的六根主线
export const mainLines = (b, [ax, ay, az], [bx, by, bz], arms, sag = 0.42) => { for (const h of arms) for (const s of [-0.62, 0, 0.62]) wire(b, [ax, ay + h + 0.2, az + s], [bx, by + h + 0.2, bz + s], sag + (s + 0.6) * 0.1); };

// 门口的长条旗
export const flagPole = (b, art, x, y, z, h = 2.35) => { b.cyl('matte', 'concrete', 0.17, 0.2, 0.14, x, y, z); b.cyl('metal', 'white', 0.018, 0.018, h, x, y, z, { seg: 6 }); b.strut('metal', 'white', [x, y + h - 0.05, z], [x + 0.56, y + h - 0.05, z], 0.012); b.decal('cloth', art, 0.52, 1.7, x + 0.29, y + h - 0.92, z, { segX: 3, segY: 8 }); };

// 圆灯笼：上下两个黑圈
export const lantern = (b, x, y, z, { r = 0.2, key = 'lampRed', tall = 1.3, cap = 'ink' } = {}) => { b.ball('lamp', key, r, x, y, z, { sy: tall }); for (const s of [-1, 1]) b.cyl('matte', cap, r * 0.5, r * 0.5, 0.05, x, y + s * r * tall * 0.94 - 0.025, z); };

// 石墙：一块块圆角石头错缝垒起来，朝 +z。返回后墙面在 z 处
export function stoneFace(b, r, x0, x1, y0, y1, z, { rows = 3, len = 0.62, keys = ['stone', 'stoneDark', 'stoneLight'], depth = 0.14 } = {}) {
  const h = (y1 - y0) / rows;
  b.box('matte', keys[1], x1 - x0, y1 - y0 - 0.02, 0.1, (x0 + x1) / 2, y0, z - 0.06);
  for (let k = 0; k < rows; k++) for (let x = x0 + 0.01; x < x1 - 0.05;) { let w = len * (0.7 + r() * 0.7); if (x + w > x1 - 0.25) w = x1 - x - 0.01; b.box('matte', keys[(r() * keys.length) | 0], w - 0.025, h - 0.025, depth, x + w / 2, y0 + k * h, z + r() * 0.03, { r: 0.035 }); x += w; }
}
