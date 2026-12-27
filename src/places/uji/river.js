import * as THREE from 'three';
import { HALF, RIVER, BRIDGE, BANK, SOUTH, deckY, rng } from './layout.js';
import { Batch } from '../../core/batch.js';
import { stoneFace, lantern } from '../../objects/props.js';

// 河面单独一块，倒影里要把它藏起来
export function buildWater() {
  const b = new Batch(), n = 1;
  const g = new THREE.PlaneGeometry(HALF * 2 - 0.02, RIVER.z1 - RIVER.z0 + 0.3, n, n).rotateX(-Math.PI / 2).translate(0, RIVER.y, (RIVER.z0 + RIVER.z1) / 2);
  b.add('water', 'water', g);
  const group = b.build('river');
  // 水在沙盘断面处也有厚度
  const side = new Batch(); for (const s of [-1, 1]) side.box('gloss', 'water', 0.03, RIVER.y + 0.01, RIVER.z1 - RIVER.z0, s * (HALF - 0.017), 0, (RIVER.z0 + RIVER.z1) / 2);
  group.add(side.build('riverSide'));
  return group;
}

// 两岸石墙、河里的石头、朱红拱桥
export function buildBridge() {
  const b = new Batch(), r = rng(15);
  stoneFace(b, r, -HALF + 0.02, HALF - 0.02, 0, BANK - 0.1, RIVER.z0 - 0.02, { rows: 3, len: 0.75 }); b.box('matte', 'stoneLight', HALF * 2, 0.11, 0.3, 0, BANK - 0.1, RIVER.z0 - 0.04, { r: 0.02 });
  b.at(0, 0, RIVER.z1 + 0.05, Math.PI, () => stoneFace(b, r, -HALF + 0.02, HALF - 0.02, 0, SOUTH - 0.02, 0, { rows: 2, len: 0.7 }));
  for (let i = 0; i < 26; i++) { const near = r() < 0.6, x = -11.6 + r() * 23.2, z = near ? RIVER.z1 - 0.15 - r() * 0.7 : RIVER.z0 + 0.2 + r() * 0.5, s = 0.14 + r() * 0.2; if (Math.abs(x - BRIDGE.x) < 1.5) continue; b.ball('matte', ['stone', 'stoneDark', 'stoneLight'][(r() * 3) | 0], s, x, 0.05 + s * 0.2, z, { seg: 8, seg2: 6, sy: 0.65, sx: 1.3, ry: r() * 7 }); }

  const { x, half, z0, z1 } = BRIDGE, N = 26, at = (i) => z0 + ((z1 - z0) * i) / N;
  // 桥板：一块块横铺；下面两根弯梁
  for (let i = 0; i < N; i++) {
    const za = at(i), zb = at(i + 1), ya = deckY(za), yb = deckY(zb), ang = -Math.atan2(yb - ya, zb - za), zc = (za + zb) / 2, yc = (ya + yb) / 2, len = Math.hypot(zb - za, yb - ya);
    b.box('wood', i % 2 ? 'timberLight' : 'timber', half * 2, 0.07, len - 0.015, x, yc - 0.07, zc, { rx: ang });
    for (const s of [-1, 1]) { b.box('matte', 'vermilionDeep', 0.16, 0.26, len + 0.02, x + s * (half - 0.2), yc - 0.35, zc, { rx: ang }); b.box('matte', 'vermilion', 0.09, 0.1, len + 0.02, x + s * (half - 0.03), yc + 0.02, zc, { rx: ang }); }
    for (const [h, t] of [[0.44, 0.06], [0.82, 0.1]]) for (const s of [-1, 1]) b.box('gloss', 'vermilion', t, t, len + 0.03, x + s * (half - 0.05), yc + h, zc, { rx: ang });
  }
  // 栏杆柱，大柱顶上是铜宝珠
  for (let i = 0; i <= N; i += 2) for (const s of [-1, 1]) {
    const big = i % 13 === 0 || i === 0 || i === N || i === 6 || i === 20, z = at(i), y = deckY(z), px = x + s * (half - 0.05);
    if (big) { b.cyl('gloss', 'vermilion', 0.085, 0.085, 1.08, px, y - 0.05, z, { seg: 10 }); b.cyl('metal', 'gold', 0.095, 0.095, 0.07, px, y + 1.0, z, { seg: 10 }); b.ball('metal', 'gold', 0.095, px, y + 1.14, z, { sy: 1.1 }); b.place('metal', 'gold', new THREE.ConeGeometry(0.035, 0.12, 8), px, y + 1.28, z); } else b.box('gloss', 'vermilion', 0.07, 0.8, 0.07, px, y, z);
  }
  // 桥脚：两排木柱加横枋
  for (const t of [0.34, 0.66]) { const z = z0 + (z1 - z0) * t, y = deckY(z) - 0.35; for (const s of [-1, 1]) { b.cyl('matte', 'vermilionDeep', 0.13, 0.14, y, x + s * (half - 0.2), 0, z, { seg: 10 }); b.cyl('matte', 'stoneDark', 0.24, 0.28, 0.2, x + s * (half - 0.2), 0, z, { seg: 10 }); } b.box('matte', 'vermilionDeep', half * 2 + 0.3, 0.16, 0.16, x, y - 0.12, z); b.box('matte', 'vermilionDeep', half * 2 - 0.3, 0.1, 0.1, x, y * 0.5, z); }
  b.decal('sign', 'bridgeName', 0.16, 0.46, x - half - 0.02, deckY(z0) + 0.5, z0, { ry: Math.PI }); b.decal('sign', 'bridgeName', 0.15, 0.44, x - half + 0.05, deckY(z1) + 0.5, z1 + 0.09);
  return b.build('bridge');
}

// 一条带篷的木船，慢慢地来回漂；几只鸭子跟着
export function buildBoat() {
  const g = new THREE.Group(); g.name = 'boat'; const b = new Batch(), hull = [[-0.5, 0.42], [0.5, 0.42], [0.36, 0], [-0.36, 0]];
  b.extrudeX('wood', 'timber', hull, -1.7, 1.7);
  for (const s of [-1, 1]) { b.box('wood', 'timberDark', 3.9, 0.078, 0.07, 0, 0.4, s * 0.5); b.place('wood', 'timber', new THREE.CylinderGeometry(0.02, 0.5, 0.95, 4, 1).rotateY(Math.PI / 4).rotateZ((-s * Math.PI) / 2), s * 2.12, 0.27, 0, { sy: 0.42, sz: 1.35 }); }
  b.box('wood', 'timberLight', 3.3, 0.03, 0.82, 0, 0.4, 0);
  for (const x of [-1.05, 0, 1.05]) for (const s of [-1, 1]) b.box('matte', 'timberDark', 0.05, 0.86, 0.05, x, 0.42, s * 0.42);
  b.box('matte', 'timberDark', 2.6, 0.06, 1.12, 0, 1.26, 0); b.extrudeX('matte', 'kawaraDark', [[-0.64, 1.3], [0.64, 1.3], [0, 1.52]], -1.4, 1.4);
  for (const x of [-0.95, -0.3, 0.35, 1.0]) lantern(b, x, 1.1, 0.5, { r: 0.085, key: 'lampWarm', tall: 1.25 });
  for (const x of [-0.55, 0.55]) b.box('matte', 'red', 0.5, 0.05, 0.6, x, 0.43, 0);
  // 船尾的船夫和竹篙单独成组，点到船时会撑起来
  const man = new THREE.Group(), rod = new THREE.Group(), body = new Batch(), pole = new Batch(); man.name = 'boatman'; rod.name = 'pole'; man.position.set(-1.45, 0.42, 0); rod.position.set(0.17, 0.62, 0.36);
  body.at(1.45, -0.42, 0, 0, (b) => {
    b.cyl('matte', 'navy', 0.13, 0.19, 0.58, -1.45, 0.72, 0, { seg: 10 }); b.box('matte', 'ink', 0.2, 0.32, 0.24, -1.45, 0.42, 0); b.ball('matte', 'skin', 0.13, -1.45, 1.43, 0); b.place('matte', 'straw', new THREE.ConeGeometry(0.27, 0.16, 14), -1.45, 1.56, 0); b.strut('matte', 'navy', [-1.45, 1.2, 0.12], [-1.28, 1.02, 0.36], 0.05);
  });
  pole.strut('matte', 'bamboo', [-0.32, -0.92, 0.26], [0.33, 1.33, -0.16], 0.022); man.add(body.build('manBody'), rod); rod.add(pole.build('poleBody')); g.add(man); g.userData = { man, rod };
  g.add(b.build('boatBody')); g.traverse((o) => { o.frustumCulled = false; });
  return g;
}
export function buildDucks() {
  const g = new THREE.Group(); g.name = 'ducks'; const b = new Batch();
  for (const [x, z, s, body, head] of [[0, 0, 1, 'timberLight', 'matchaDeep'], [-0.62, 0.2, 0.95, 'timber', 'timber'], [-1.05, -0.12, 0.55, 'yellow', 'yellow'], [-1.35, 0.12, 0.55, 'yellow', 'yellow'], [-1.66, -0.04, 0.55, 'yellow', 'yellow']]) {
    b.ball('matte', body, 0.17 * s, x, 0.05 * s, z, { sx: 1.45, sy: 0.75 }); b.ball('matte', head, 0.085 * s, x + 0.22 * s, 0.26 * s, z); b.cyl('matte', head, 0.045 * s, 0.06 * s, 0.17 * s, x + 0.19 * s, 0.08 * s, z, { seg: 8 }); b.box('matte', 'orange', 0.1 * s, 0.025 * s, 0.06 * s, x + 0.33 * s, 0.235 * s, z); b.box('matte', 'offWhite', 0.12 * s, 0.04 * s, 0.1 * s, x - 0.25 * s, 0.1 * s, z, { rz: -0.4 });
  }
  g.add(b.build('duckBody')); return g;
}
