import * as THREE from 'three';
import { PALETTE } from '../core/palette.js';
import { KERB, HALF, rng } from '../core/layout.js';
import { MAT } from '../core/materials.js';
import { Batch, instanced } from '../core/batch.js';

// 一棵树：递归长枝，枝头挂一簇簇花或叶的卡片
// tree：{ x, z, y 地面高, s 大小, seed, bark, colors, count, spread }，fallen：地上落叶 { n, spots:[[x0,z0,x1,z1]…], groundY }
export function buildTree(density, tree, fallen) {
  const { x: TX, z: TZ, y: TY = KERB, s: K = 1, seed = 1234, bark = 'bark', colors, count = 2900, up = 0 } = tree;
  const r = rng(seed), b = new Batch(), tips = [];
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const limb = (p, dir, len, rad, depth) => {
    const n = 4, pts = [p.clone()], d = dir.clone();
    for (let i = 0; i < n; i++) { d.add(V((r() - 0.5) * 0.42, (r() - 0.42) * 0.3, (r() - 0.5) * 0.42)).normalize(); pts.push(pts.at(-1).clone().addScaledVector(d, len / n)); }
    for (let i = 0; i < n; i++) {
      const a = pts[i], c = pts[i + 1], ra = rad * (1 - i * 0.11), rb = rad * (1 - (i + 1) * 0.11), mid = a.clone().add(c).multiplyScalar(0.5), seg = c.clone().sub(a);
      b.add('matte', bark, new THREE.CylinderGeometry(rb, ra, seg.length() * 1.06, depth > 2 ? 5 : 8), new THREE.Matrix4().compose(mid, new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), seg.normalize()), V(1, 1, 1)));
      if (depth >= 2) tips.push(c);
    }
    if (depth >= 4) return;
    const kids = depth === 0 ? 5 : 3;
    for (let k = 0; k < kids; k++) {
      const a = (k / kids) * Math.PI * 2 + r() * 1.1, spread = depth === 0 ? 0.95 : 0.8;
      limb(pts[depth === 0 ? n - (k % 2) : n - ((k + 1) % 3)], V(Math.cos(a) * spread, 0.5 + up + r() * 0.4, Math.sin(a) * spread).add(d.clone().multiplyScalar(0.55)).normalize(), len * (0.68 + r() * 0.14), rad * 0.56, depth + 1);
    }
  };
  const root = V(TX, TY - 0.05, TZ);
  limb(root, V(0.1, 1, -0.06).normalize(), 2.15 * K, 0.26 * K, 0);
  for (let i = 0; i < 5; i++) { const a = i * 1.3; b.strut('matte', bark, [TX, TY + 0.22 * K, TZ], [TX + Math.cos(a) * 0.5 * K, TY - 0.03, TZ + Math.sin(a) * 0.5 * K], 0.07 * K, 6); }
  const group = b.build('tree');

  const N = Math.round(count * density), crown = V(TX + 0.2 * K, TY + 3.96 * K, TZ - 0.2 * K), an = new Float32Array(N * 4);
  const flowers = instanced(new THREE.PlaneGeometry(1, 1), MAT.blossom, N);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), c = new THREE.Color(), n = V(0, 0, 0);
  for (let i = 0; i < N; i++) {
    const t = tips[(r() * tips.length) | 0], p = t.clone().add(V(r() - 0.5, r() - 0.4, r() - 0.5).multiplyScalar(0.95 * K));
    p.x = Math.max(-HALF + 0.1, Math.min(HALF - 0.1, p.x)); p.z = Math.max(-HALF + 0.1, Math.min(HALF - 0.1, p.z));
    const s = (0.32 + r() * 0.28) / Math.sqrt(density);
    flowers.setMatrixAt(i, m.compose(p, q.setFromEuler(e.set(r() * 7, r() * 7, r() * 7)), V(s, s, s)));
    n.copy(p).sub(crown); const depth = Math.min(1, n.length() / (2.6 * K)); n.y += 0.7; n.normalize();
    an.set([n.x, n.y, n.z, 0.7 + r() * 0.8], i * 4);
    flowers.setColorAt(i, c.set(PALETTE[colors[(r() * colors.length) | 0]]).multiplyScalar(0.72 + 0.28 * depth));
  }
  flowers.geometry.setAttribute('aCrown', new THREE.InstancedBufferAttribute(an, 4));
  flowers.name = 'blossom'; group.add(flowers);
  // 给点选用：树冠大致是个球，摇晃时绕着树根转
  { const c0 = V(0, 0, 0), p = V(0, 0, 0); for (let i = 0; i < N; i += 7) c0.add(p.setFromMatrixPosition(flowers.getMatrixAt(i, m) ?? m)); c0.divideScalar(Math.ceil(N / 7)); let d = 0; for (let i = 0; i < N; i += 7) { flowers.getMatrixAt(i, m); d += p.setFromMatrixPosition(m).distanceTo(c0); } group.userData.tree = { crown: new THREE.Sphere(c0, (d / Math.ceil(N / 7)) * 1.3), root: V(TX, TY, TZ), colors, trunk: 0.35 * K }; }

  if (!fallen) return group;
  // 落在地上的花瓣、叶子：七成在树下，其余散在 spots 里
  const F = fallen.n, ground = instanced(petalGeometry(fallen.kind), MAT.petal, F, { cast: false });
  for (let i = 0; i < F; i++) {
    const near = r() < 0.72, a = r() * 7, d = Math.sqrt(r()) * 3.4 * K, [x0, z0, x1, z1] = fallen.spots[(r() * fallen.spots.length) | 0];
    const x = THREE.MathUtils.clamp(near ? TX + Math.cos(a) * d : x0 + r() * (x1 - x0), -11.9, 11.9), z = THREE.MathUtils.clamp(near ? TZ + Math.sin(a) * d : z0 + r() * (z1 - z0), -11.9, 11.9);
    const y = fallen.groundY(x, z), s = y === null ? 0 : 0.75 + r() * 0.6;
    ground.setMatrixAt(i, m.compose(V(x, (y ?? 0) + 0.012, z), q.setFromEuler(e.set(-Math.PI / 2, 0, r() * 7)), V(s, s, s)));
    ground.setColorAt(i, c.set(PALETTE[colors[(r() * colors.length) | 0]]));
  }
  ground.name = 'fallen'; group.add(ground);
  return group;
}

// 单片：花瓣、枫叶、银杏叶、梧桐叶
export function petalGeometry(kind = 'sakura') {
  const s = new THREE.Shape();
  if (kind === 'sakura') { s.moveTo(0, -0.05); s.bezierCurveTo(0.055, -0.02, 0.05, 0.05, 0.012, 0.06); s.lineTo(0, 0.045); s.lineTo(-0.012, 0.06); s.bezierCurveTo(-0.05, 0.05, -0.055, -0.02, 0, -0.05); }
  if (kind === 'ginkgo') { s.moveTo(0, -0.07); s.quadraticCurveTo(0.03, 0, 0.09, 0.03); s.quadraticCurveTo(0.05, 0.09, 0.005, 0.075); s.lineTo(0, 0.04); s.lineTo(-0.005, 0.075); s.quadraticCurveTo(-0.05, 0.09, -0.09, 0.03); s.quadraticCurveTo(-0.03, 0, 0, -0.07); }
  if (kind === 'maple' || kind === 'plane') { const n = kind === 'maple' ? 7 : 5, w = kind === 'maple' ? 0.62 : 0.78, deep = kind === 'maple' ? 0.032 : 0.058, R = kind === 'maple' ? 0.095 : 0.11; s.moveTo(0, -0.02); for (let i = 0; i < n; i++) { const a = (i - (n - 1) / 2) * w, l = R * (1 - Math.abs(i - (n - 1) / 2) * 0.13); if (i) s.lineTo(Math.sin(a - w / 2) * deep, Math.cos(a - w / 2) * deep); s.lineTo(Math.sin(a) * l, Math.cos(a) * l); } s.lineTo(0, -0.02); }
  return new THREE.ShapeGeometry(s, 3);
}
