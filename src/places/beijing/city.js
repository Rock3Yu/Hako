import * as THREE from 'three';
import { HALF, KERB, RAIL, WALL, TOWER, SIGNAL, STORE, COURT, GATE, rng } from './layout.js';
import { PALETTE } from '../../core/palette.js';
import { MAT } from '../../core/materials.js';
import { Batch, instanced } from '../../core/batch.js';
import { track } from '../../objects/viaduct.js';
import { sweptRoof, tileSlope } from '../../objects/roof.js';

// 砖拱铁路：一排拱洞，上面单线铁轨
export function buildRailway() {
  const b = new Batch(), { z, half, top, rail } = RAIL, S = HALF * 2, N = 6, w = S / N, y0 = KERB, r = 1.35, spring = 0.85;
  const face = new THREE.Shape(); const e = HALF - 0.012, yb = y0 - 0.1; face.moveTo(-e, yb); face.lineTo(e, yb); face.lineTo(e, top - 0.12); face.lineTo(-e, top - 0.12); face.closePath();
  for (let i = 0; i < N; i++) { const cx = -HALF + w * (i + 0.5), h = new THREE.Path(); h.moveTo(cx - r, yb + 0.02); h.lineTo(cx - r, y0 + spring); h.absellipse(cx, y0 + spring, r, 1.15, Math.PI, 0, true); h.lineTo(cx + r, yb + 0.02); h.closePath(); face.holes.push(h); }
  b.add('matte', 'brick', new THREE.ExtrudeGeometry(face, { depth: half * 2 - 0.1, bevelEnabled: false, curveSegments: 10 }).translate(0, 0, z - half + 0.05));
  // 拱券的一圈立砖、墩子、压顶
  for (let i = 0; i < N; i++) { const cx = -HALF + w * (i + 0.5); for (let k = 0; k <= 12; k++) { const a = (k / 12) * Math.PI; b.box('matte', k % 2 ? 'brickLight' : 'brickDark', 0.2, 0.28, 0.06, cx - Math.cos(a) * (r + 0.12), y0 + spring + Math.sin(a) * 1.27 - 0.14, z + half - 0.03, { rz: Math.PI / 2 - a }); } }
  for (let i = 0; i <= N; i++) { const x = Math.max(-HALF + 0.18, Math.min(HALF - 0.18, -HALF + w * i)); b.box('matte', 'brickLight', 0.36, top - y0 - 0.2, 0.12, x, y0, z + half); b.box('matte', 'stone', 0.44, 0.3, 0.2, x, y0, z + half); }
  b.box('matte', 'stoneLight', S, 0.12, half * 2 + 0.16, 0, top - 0.12, z); for (let y = y0 + 0.24; y < top - 0.2; y += 0.24) for (let i = 0; i <= N; i++) { const x = Math.max(-HALF + 0.5, Math.min(HALF - 0.5, -HALF + w * i)); b.box('matte', 'brickDark', 0.9, 0.012, 0.012, x, y, z + half - 0.048); }
  track(b, z, top, rail);
  // 路边的铁栏杆
  for (const s of [-1, 1]) { for (let x = -HALF + 0.1; x <= HALF; x += 1.18) b.strut('metal', 'beamGreen', [x, top, z + s * (half - 0.05)], [x, top + 0.75, z + s * (half - 0.05)], 0.025, 5); for (const h of [0.4, 0.72]) b.strut('metal', 'beamGreen', [-HALF + 0.05, top + h, z + s * (half - 0.05)], [HALF - 0.05, top + h, z + s * (half - 0.05)], 0.018, 5); }
  // 信号灯的杆子和灯箱，两盏灯在 eggs.js
  { const { x, z: sz, y } = SIGNAL; b.cyl('metal', 'steel', 0.05, 0.065, y - top - 0.05, x, top, sz, { seg: 8 }); b.box('gloss', 'ink', 0.42, 1.0, 0.18, x, y - 0.5, sz, { r: 0.06, seg: 2 }); for (const s of [-1, 1]) b.cyl('gloss', 'rubber', 0.155, 0.155, 0.14, x, y + s * 0.23 - 0.07, sz + 0.14, { rx: Math.PI / 2, seg: 14, open: true }); b.box('gloss', 'white', 0.2, 0.26, 0.03, x, top + 0.85, sz + 0.07); }
  return b.build('viaduct');
}

// 城墙和角楼
export function buildWall() {
  const b = new Batch(), r = rng(61), { z0, z1, top } = WALL, S = HALF * 2, cz = (z0 + z1) / 2, d = z1 - z0;
  // 墙身略往里收
  const body = (x0, x1, zf, y1) => { b.extrudeX('matte', 'wallGrey', [[z0, KERB], [zf + 0.28, KERB], [zf, y1], [z0 + 0.12, y1]], x0, x1); };
  body(-HALF, HALF, z1 - 0.28, top); body(TOWER.x - 3.1, TOWER.x + 3.1, z1 + 0.0, top + 0.004);
  b.box('matte', 'wallGreyDark', S, 0.1, d - 0.45, 0, top, cz - 0.14); b.box('matte', 'wallGreyDark', 6.3, 0.12, d - 0.1, TOWER.x, top + 0.004, cz + 0.02);
  const front = (x) => (Math.abs(x - TOWER.x) < 3.1 ? z1 : z1 - 0.28);
  // 砖缝：横向长条加零星的深浅砖块
  // 按格子抽着铺，砖块之间不会互相压住（压住的地方会闪）
  const bricks = (odds, draw) => { for (let row = 0; row < 21; row++) for (let k = 0; k < 51; k++) if (r() < odds) draw(-HALF + 0.42 + (row % 2) * 0.23 + k * 0.46, KERB + 0.1 + row * 0.21, ['wallGreyDark', 'brickLight', 'brickDark', 'stoneLight'][(r() * 4) | 0]); };
  bricks(0.42, (x, y, key) => { const t = (y - KERB) / (top - KERB); if (x > HALF - 0.3 || y > top - 0.15 || Math.abs(Math.abs(x - TOWER.x) - 3.1) < 0.3) return; b.box('matte', key, 0.42, 0.17, 0.03, x, y, front(x) + 0.28 * (1 - t) - 0.012, { rx: -0.061 }); });
  bricks(0.2, (x, y, key) => { const t = (y - KERB) / (top - KERB); if (x > HALF - 0.3 || y > top - 0.15) return; b.box('matte', key, 0.42, 0.17, 0.03, x, y, z0 + 0.12 * t + 0.003, { rx: 0.026 }); });
  // 垛口
  for (let x = -HALF + 0.3; x < HALF; x += 0.78) { const zf = front(x); if (Math.abs(Math.abs(x - TOWER.x) - 3.1) < 0.28 || Math.abs(x - TOWER.x) < 0.39) continue; /* 正中那扇窗前空出一个垛口 */ b.box('matte', 'wallGrey', 0.5, 0.55, 0.26, x, top + 0.05, zf - 0.18); b.box('matte', 'wallGreyDark', 0.56, 0.07, 0.32, x, top + 0.6, zf - 0.18); }
  for (let x = -HALF + 0.3; x < HALF; x += 0.78) { b.box('matte', 'wallGrey', 0.5, 0.45, 0.22, x, top + 0.05, z0 + 0.24); }

  // 角楼：红柱、格扇、彩画，两重檐，上面歇山顶
  b.at(TOWER.x, 0, TOWER.z, 0, () => {
    const y0 = top + 0.12, w = 4.5, dd = 1.55, story = (y, W, D, H, cols, gap = -1) => {
      b.box('matte', 'palaceRedDeep', W - 0.16, H, D - 0.16, 0, y, 0);
      for (let i = 0; i <= cols; i++) for (const s of [-1, 1]) b.cyl('gloss', 'palaceRed', 0.075, 0.08, H, -W / 2 + (W * i) / cols, y, (s * D) / 2, { seg: 10 });
      const step = W / cols; for (let i = 0; i < cols; i++) for (const s of [0, 1]) if (s || i !== gap) b.decal('window', 'lattice2', step - 0.22, H - 0.5, (s ? -1 : 1) * (-W / 2 + step * (i + 0.5)), y + (H - 0.5) / 2 + 0.03, (s ? -1 : 1) * (D / 2 - 0.07), { ry: s * Math.PI });
      for (const s of [-1, 1]) for (const z of [-0.36, 0.36]) b.decal('window', 'lattice2', 0.56, H - 0.5, s * (W / 2 - 0.07), y + (H - 0.5) / 2 + 0.03, z * (D / 1.55), { ry: (s * Math.PI) / 2 });
      b.box('matte', 'beamGreen', W + 0.1, 0.34, D + 0.1, 0, y + H - 0.4, 0); for (const s of [0, 1]) { b.decal('poster', 'beam', W + 0.06, 0.3, 0, y + H - 0.23, (s ? -1 : 1) * (D / 2 + 0.057), { ry: s * Math.PI }); b.decal('poster', 'beam', D + 0.06, 0.3, (s ? -1 : 1) * (W / 2 + 0.057), y + H - 0.23, 0, { ry: ((s ? -1 : 1) * Math.PI) / 2 }); }
      // 斗拱：檐下一排小方块
      for (let i = 0; i < cols * 3; i++) for (const s of [-1, 1]) b.box('matte', i % 2 ? 'beamBlue' : 'beamGreen', 0.16, 0.16, 0.3, -W / 2 + (W * (i + 0.5)) / (cols * 3), y + H - 0.06, s * (D / 2 + 0.08));
    };
    b.box('matte', 'stoneLight', w + 0.7, 0.16, dd + 0.55, 0, y0 - 0.04, 0);
    story(y0 + 0.12, w, dd, 1.75, 5, 2); /* 正中那扇窗能打开，在 eggs.js */ sweptRoof(b, THREE, 0, 0, w + 1.3, dd + 1.15, w - 0.35, dd - 0.35, y0 + 1.95, 0.62);
    story(y0 + 2.5, w - 0.7, dd - 0.35, 1.25, 5); const yr = y0 + 3.9; sweptRoof(b, THREE, 0, 0, w + 0.75, dd + 0.95, w - 0.75, 0.95, yr, 0.6, { lift: 0.4 });
    // 歇山的上半截
    const style = { tile: 'tileGrey', dark: 'tileGreyDark', under: 'palaceRedDeep', gap: 0.26, r: 0.05 }, hw = (w - 0.75) / 2 - 0.05, yt = yr + 1.35;
    for (const s of [-1, 1]) tileSlope(b, -hw, hw, 0, yt, s * 0.5, yr + 0.58, 3, style); b.extrudeX('matte', 'palaceRedDeep', [[-0.42, yr + 0.55], [0.42, yr + 0.55], [0, yt - 0.12]], -hw + 0.12, hw - 0.12);
    b.box('matte', 'tileGreyDark', hw * 2 + 0.16, 0.24, 0.17, 0, yt - 0.02, 0, { r: 0.03 }); for (const s of [-1, 1]) { b.box('matte', 'tileGreyDark', 0.2, 0.42, 0.16, s * (hw + 0.02), yt, 0, { r: 0.04 }); b.box('matte', 'tileGreyDark', 0.22, 0.12, 0.14, s * (hw - 0.1), yt + 0.36, 0, { r: 0.03, rz: s * 0.5 }); }
    b.box('gloss', 'gateBlack', 0.44, 0.66, 0.05, 0, y0 + 2.72, dd / 2 + 0.03, { rx: 0.12 }); b.decal('sign', 'towerBoard', 0.38, 0.58, 0, y0 + 3.05, dd / 2 + 0.062, { rx: 0.12 });
    for (const x of [-1.35, 1.35]) { b.ball('lamp', 'lampRed', 0.17, x, y0 + 1.25, dd / 2 + 0.32, { sy: 0.9 }); for (const s of [-1, 1]) b.cyl('metal', 'gold', 0.08, 0.08, 0.04, x, y0 + 1.23 + s * 0.15, dd / 2 + 0.32); }
  });
  return b.build('wall');
}

// 一群鸽子：晴天绕着角楼和胡同盘旋，下雨或天黑就落在屋脊上
export function buildPigeons() {
  const N = 15, r = rng(70), group = new THREE.Group(), b = new Batch(), M = THREE.Matrix4; group.name = 'pigeons';
  b.ball('figure', 'none', 0.1, 0, 0, 0, { sz: 1.9, seg: 10 }); b.ball('figure', 'none', 0.062, 0, 0.07, 0.18, { seg: 8 }); b.box('figure', 'none', 0.12, 0.02, 0.2, 0, -0.01, -0.24);
  const body = instanced(b.build('p').children[0].geometry, MAT.figure, N), wing = instanced(new THREE.BufferGeometry().copy(new THREE.PlaneGeometry(0.34, 0.2, 2, 1)).rotateX(-Math.PI / 2).translate(0.19, 0.02, 0), MAT.petal, N * 2), c = new THREE.Color();
  const ridges = [[STORE.x0, STORE.x1, STORE.ridge + 0.38, (STORE.z0 + STORE.z1) / 2], [COURT.x0, COURT.x1, COURT.ridge + 0.38, (COURT.z0 + COURT.z1) / 2]];
  const birds = Array.from({ length: N }, (_, i) => { const [x0, x1, y, z] = ridges[i % 3 === 0 ? 1 : 0], k = i % 5 === 0 ? 'white' : r() > 0.45 ? 'pigeon' : 'pigeonDark'; body.setColorAt(i, c.set(PALETTE[k])); wing.setColorAt(i * 2, c); wing.setColorAt(i * 2 + 1, c); return { a: r() * 1.5, h: r() * 1.3, d: (r() - 0.5) * 1.9, f: 9 + r() * 3, p: r() * 7, x: x0 + 0.6 + r() * (x1 - x0 - 1.2), y, z, face: r() > 0.5 ? 0.3 : Math.PI - 0.4, late: r() * 1.5 }; });
  const pos = new THREE.Vector3(), rest = new THREE.Vector3(), q = new THREE.Quaternion(), qr = new THREE.Quaternion(), e = new THREE.Euler(), one = new THREE.Vector3(1.15, 1.15, 1.15), root = new M(), m = new M(), w = new M(); group.add(body, wing);
  let home = 0;
  return {
    group,
    update(dt, time, away) {
      home = Math.max(0, Math.min(3.5, home + (away ? dt : -dt)));
      birds.forEach((p, i) => {
        const t = Math.max(0, Math.min(1, (home - p.late) / 2)), k = t * t * (3 - 2 * t), a = time * 0.42 + p.a, R = 6.4 + p.d + Math.sin(time * 0.13) * 1.2;
        pos.set(1.5 + Math.cos(a) * R * 1.15, 9.3 + p.h + Math.sin(a * 2 + 1) * 0.7, -3 + Math.sin(a) * R * 0.78); q.setFromEuler(e.set(Math.cos(a * 2 + 1) * -0.12, Math.atan2(-Math.sin(a) * 1.15, Math.cos(a) * 0.78), -0.32, 'YXZ'));
        rest.set(p.x, p.y + 0.02, p.z); qr.setFromEuler(e.set(0, p.face + Math.sin(time * 0.4 + p.p) * 0.4, 0)); pos.lerp(rest, k); q.slerp(qr, k);
        root.compose(pos, q, one); body.setMatrixAt(i, root);
        const glide = 0.5 + 0.5 * Math.sin(time * 0.7 + p.p), flap = (Math.sin(time * p.f + p.p) * (0.35 + 0.45 * glide) + 0.12) * (1 - k), fold = 1 - 0.72 * k;
        for (const s of [0, 1]) { w.makeRotationZ(flap); if (s) w.premultiply(m.makeRotationY(Math.PI)); m.makeScale(fold, 1, 1 + k * 0.6); w.multiply(m); wing.setMatrixAt(i * 2 + s, m.multiplyMatrices(root, w)); }
      });
      body.instanceMatrix.needsUpdate = wing.instanceMatrix.needsUpdate = true;
    },
  };
}
