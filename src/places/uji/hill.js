import * as THREE from 'three';
import { HALF, BANK, TERRACE, RAIL, SWEETS, TEA, rng } from './layout.js';
import { PALETTE } from '../../core/palette.js';
import { MAT } from '../../core/materials.js';
import { Batch, instanced } from '../../core/batch.js';
import { track, catenary } from '../../objects/viaduct.js';
import { stoneFace } from '../../objects/props.js';

const UP = new THREE.Vector3(0, 1, 0);

// 茶田的石坎、一垄垄茶树、铁路路基
export function buildHill() {
  const b = new Batch(), r = rng(23), S = HALF * 2;
  TERRACE.forEach(([z, y], i) => { const low = i ? TERRACE[i - 1][1] : BANK; stoneFace(b, r, -HALF + 0.02, HALF - 0.02, low, y - 0.01, z - 0.03, { rows: 1, len: 0.5, depth: 0.12 }); });
  stoneFace(b, r, -HALF + 0.02, HALF - 0.02, TERRACE.at(-1)[1], RAIL.top - 0.01, RAIL.z0 - 0.03, { rows: 1, len: 0.6, depth: 0.12 });
  // 茶垄：圆滚滚的长条，上面撒一层新芽
  const rows = [], sprouts = [];
  for (const [i, [z]] of TERRACE.entries()) {
    const back = i + 1 < TERRACE.length ? TERRACE[i + 1][0] : RAIL.z0, y = TERRACE[i][1], n = 2, step = (z - back - 0.16) / n;
    for (let k = 0; k < n; k++) for (const [xa, xb] of [[-11.8, -3.2], [-2.0, 8.7], [10.9, 11.85]]) rows.push([xa, xb, y, z - 0.1 - step * (k + 0.5), step]);
  }
  for (const [xa, xb, y, z, step] of rows) {
    const w = step * 0.86, len = xb - xa; b.box('matte', 'teaDark', len, 0.44, w, (xa + xb) / 2, y - 0.02, z, { r: Math.min(0.2, w * 0.42), seg: 3 });
    for (let x = xa + 0.1; x < xb - 0.08; x += 0.085) for (let j = 0; j < 2; j++) { const u = (r() - 0.5) * w * 0.86; sprouts.push([x + r() * 0.08, y + 0.4 - Math.pow(Math.abs(u) / (w * 0.5), 3) * 0.16, z + u]); }
  }
  // 通向轨道的石阶
  for (let i = 0; i < 6; i++) b.box('matte', i % 2 ? 'stoneLight' : 'stone', 1.5, 0.26, 0.34, 9.8, BANK + i * 0.24 - 0.02, -4.82 - i * 0.55 + (i ? 0 : 0.1));
  track(b, RAIL.z, RAIL.top, RAIL.rail); catenary(b, RAIL.z, RAIL.top, [-7.6, 0.2, 8.2]);
  // 轨道边的木栅栏
  for (let x = -11.8; x < HALF; x += 1.2) b.box('matte', 'timberLight', 0.08, 0.5, 0.08, x, RAIL.top, RAIL.z0 - 0.25); for (const h of [0.2, 0.4]) b.box('matte', 'timberLight', S - 0.2, 0.05, 0.04, 0, RAIL.top + h, RAIL.z0 - 0.2);
  // 防霜风扇的杆子（扇叶另外转）
  for (const [x, z, y] of FANS) { b.cyl('metal', 'offWhite', 0.05, 0.075, 4.1, x, y, z, { seg: 10 }); b.cyl('metal', 'metal', 0.13, 0.13, 0.4, x, y + 4.0, z + 0.05, { rx: Math.PI / 2, seg: 12 }); }
  const group = b.build('hill');

  const mesh = instanced(new THREE.OctahedronGeometry(0.085, 0), MAT.figure, sprouts.length, { cast: false }), m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), c = new THREE.Color(), keys = ['teaLeaf', 'teaLight', 'teaLeaf', 'matcha', 'teaDark'];
  sprouts.forEach((p, i) => { const k = 0.8 + r() * 0.8; mesh.setMatrixAt(i, m.compose(new THREE.Vector3(...p), q.setFromAxisAngle(UP, r() * 7), s.set(k * 1.2, k * 0.8, k))); mesh.setColorAt(i, c.set(PALETTE[keys[(r() * 5) | 0]])); });
  mesh.name = 'sprouts'; group.add(mesh);
  return group;
}

// 防霜风扇：宇治茶田里到处都有
const FANS = [[7.2, -5.6, 1.45], [3.4, -7.1, 1.95], [-3.0, -7.1, 1.95]];
export function buildFans() {
  return FANS.map(([x, z, y], i) => {
    const g = new THREE.Group(), b = new Batch(); g.name = 'fan';
    b.cyl('metal', 'metalDark', 0.07, 0.07, 0.14, 0, -0.07, 0, { rx: Math.PI / 2, seg: 10 }); for (let k = 0; k < 3; k++) b.at(0, 0, 0, 0, () => { const a = (k * Math.PI * 2) / 3; b.place('metal', 'white', new THREE.BoxGeometry(0.13, 0.62, 0.015).translate(0, 0.36, 0), 0, 0, 0, { rz: a, ry: 0.0 }); });
    g.add(b.build('fanBlade')); g.position.set(x, y + 4.0 + 0.0, z + 0.32); g.rotation.x = 0.28; g.userData.speed = 2.1 + i * 0.5; return g;
  });
}

// 轨道后面的一排竹林：竹竿和竹叶各一个 InstancedMesh
export function buildBamboo(density) {
  const group = new THREE.Group(), r = rng(52), N = Math.round(64 * density), culms = [], leaves = []; group.name = 'bamboo';
  for (let i = 0; i < N; i++) { const x = -11.7 + (i / (N - 1)) * 23.4 + (r() - 0.5) * 0.3, z = -11.15 - r() * 0.65, h = 4.2 + r() * 2.0 + Math.sin(x * 0.5) * 0.5, lean = (r() - 0.5) * 0.1; culms.push([x, z, h, lean]); const n = 17; for (let k = 0; k < n; k++) { const t = 0.38 + r() * 0.62, a = r() * 7, d = 0.12 + (1.05 - t) * 0.75 * r() + 0.15; leaves.push([Math.max(-11.85, Math.min(11.85, x - lean * h * t + Math.cos(a) * d)), RAIL.top + h * t - r() * 0.15, Math.max(-11.88, z + Math.sin(a) * d * 0.7), a]); } }
  const pole = new THREE.CylinderGeometry(0.035, 0.05, 1, 7).translate(0, 0.5, 0), stick = instanced(pole, MAT.gloss, N), m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), c = new THREE.Color(), V = (x, y, z) => new THREE.Vector3(x, y, z);
  culms.forEach(([x, z, h, lean], i) => { stick.setMatrixAt(i, m.compose(V(x, RAIL.top, z), q.setFromEuler(e.set(0, 0, lean)), V(1, h, 1))); stick.setColorAt(i, c.set(PALETTE[r() > 0.4 ? 'bamboo' : 'bambooDark'])); });
  // 一小枝：几片细长的叶子
  const sprig = new Batch(); for (let i = 0; i < 6; i++) { const g = new THREE.CircleGeometry(0.21, 3); g.scale(0.16, 1, 1).translate(0, -0.2, 0); sprig.place('petal', 'none', g, 0, 0, 0, { ry: i * 1.1, rx: 0.5 + (i % 3) * 0.35, rz: (i % 2 ? 1 : -1) * 0.5 }); }
  const leaf = instanced(sprig.build('s').children[0].geometry, MAT.petal, leaves.length);
  leaves.forEach(([x, y, z, a], i) => { const k = 0.9 + r() * 0.8; leaf.setMatrixAt(i, m.compose(V(x, y, z), q.setFromEuler(e.set((r() - 0.5) * 0.6, a, 0)), V(k, k, k))); leaf.setColorAt(i, c.set(PALETTE[['bambooLeaf', 'bamboo', 'bambooDark', 'teaLight'][(r() * 4) | 0]])); });
  stick.name = 'culms'; leaf.name = 'bambooLeaves'; group.add(stick, leaf);
  return group;
}
