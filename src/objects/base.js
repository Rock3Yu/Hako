import * as THREE from 'three';
import { PALETTE } from '../core/palette.js';
import { HALF, KERB, PLAQUE, rng } from '../core/layout.js';
import { MAT } from '../core/materials.js';
import { Batch, instanced } from '../core/batch.js';

// 悬浮底座：胡桃木托盘 + 土层 + 地面（贴图按世界坐标铺）
// spec：slabs [x0,z0,x1,z1,高] 一块块地面；kerbs [x0,z0,x1,z1] 路缘石；cut(b) 断面；grass [x0,z0,x1,z1,高,数量]
export function buildBase({ slabs, kerbs = [], cut, grass = [] }) {
  const b = new Batch(), S = HALF * 2;
  b.box('wood', 'walnut', S + 1.1, 1.5, S + 1.1, 0, -2.25, 0, { r: 0.12, seg: 2 });
  b.box('wood', 'walnutDark', S + 0.5, 0.35, S + 0.5, 0, -2.55, 0, { r: 0.05 });
  b.box('matte', 'soilDark', S - 0.02, 0.5, S - 0.02, 0, -0.78, 0);
  b.box('matte', 'soil', S - 0.01, 0.2, S - 0.01, 0, -0.45, 0);
  b.box('matte', 'concrete', S, 0.24, S, 0, -0.255, 0);
  // 正面铭牌：一块薄铜板，字单独用一张高清贴图
  b.box('gloss', 'brass', PLAQUE.w + 0.06, PLAQUE.h + 0.06, 0.04, 0, PLAQUE.y - PLAQUE.h / 2 - 0.03, PLAQUE.z - 0.026);
  b.decal('plaque', 'whole', PLAQUE.w, PLAQUE.h, 0, PLAQUE.y, PLAQUE.z);

  // 路缘石：一块一块的
  for (const [x0, z0, x1, z1] of kerbs) {
    const alongX = Math.abs(x1 - x0) > Math.abs(z1 - z0), len = alongX ? x1 - x0 : z1 - z0, n = Math.round(len / 1.2);
    for (let i = 0; i < n; i++) {
      const c = (i + 0.5) * (len / n), l = len / n - 0.02;
      b.box('matte', 'curb', alongX ? l : 0.16, KERB + 0.02, alongX ? 0.16 : l, alongX ? x0 + c : x0, 0, alongX ? z0 : z0 + c, { r: 0.02 });
    }
  }
  const group = b.build('base');

  // 地面：高低几块共用一张贴图
  const merged = new Batch();
  for (const [x0, z0, x1, z1, y] of slabs) {
    const g = new THREE.PlaneGeometry(x1 - x0, z1 - z0).rotateX(-Math.PI / 2).translate((x0 + x1) / 2, y, (z0 + z1) / 2), p = g.attributes.position, uv = g.attributes.uv;
    for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / S + 0.5, 0.5 - p.getZ(i) / S);
    merged.add('ground', 'none', g);
  }
  const ground = merged.build('ground'); ground.children[0].name = 'ground'; group.add(ground);
  if (cut) { const side = new Batch(); cut(side); group.add(side.build('baseSide')); }

  // 草丛
  const N = grass.reduce((s, g) => s + g[5], 0); if (!N) return group;
  const r = rng(77), tuft = new Batch(), blade = new THREE.ConeGeometry(0.018, 0.2, 3).translate(0, 0.1, 0);
  for (let i = 0; i < 5; i++) tuft.place('matte', 'none', blade.clone(), (r() - 0.5) * 0.12, 0, (r() - 0.5) * 0.12, { rx: (r() - 0.5) * 0.9, rz: (r() - 0.5) * 0.9 });
  const mesh = instanced(tuft.build('t').children[0].geometry, MAT.figure, N, { cast: false });
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), c = new THREE.Color(), up = new THREE.Vector3(0, 1, 0), keys = ['grass', 'grassDark', 'leafLight', 'leaf'];
  let i = 0;
  for (const [x0, z0, x1, z1, y, n] of grass) for (let j = 0; j < n; j++, i++) {
    const s = 0.6 + r() * 0.9;
    m.compose(new THREE.Vector3(x0 + r() * (x1 - x0), y, z0 + r() * (z1 - z0)), q.setFromAxisAngle(up, r() * 7), new THREE.Vector3(s, s, s));
    mesh.setMatrixAt(i, m); mesh.setColorAt(i, c.set(PALETTE[keys[(r() * 4) | 0]]));
  }
  mesh.name = 'grass'; group.add(mesh);
  return group;
}
