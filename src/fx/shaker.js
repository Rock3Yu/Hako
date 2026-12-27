import * as THREE from 'three';
import { PALETTE } from '../core/palette.js';
import { MAT } from '../core/materials.js';
import { instanced } from '../core/batch.js';
import { petalGeometry } from '../objects/tree.js';

// 点一下树：树身晃几下，抖落一阵叶子或花瓣。平时整个隐藏
const N = 72, EACH = 30, AXIS = new THREE.Vector3(0.35, 0, 1).normalize();
export function createShaker(trees, kind, groundY) {
  const mesh = instanced(petalGeometry(kind), MAT.petal, N, { cast: false }), list = Array.from({ length: N }, () => ({ t: -1, p: new THREE.Vector3(), v: new THREE.Vector3() })), wobble = trees.map(() => 0);
  mesh.name = 'shaken'; mesh.visible = false; let next = 0;
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), s = new THREE.Vector3(), c = new THREE.Color(), back = new THREE.Matrix4(), ZERO = new THREE.Matrix4().makeScale(0, 0, 0);
  for (let i = 0; i < N; i++) { mesh.setMatrixAt(i, ZERO); mesh.setColorAt(i, c.set(PALETTE.white)); }
  return {
    mesh,
    shake(i) {
      const { crown, colors } = trees[i].userData.tree; wobble[i] = 1; mesh.visible = true;
      for (let k = 0; k < EACH; k++) {
        const n = next++ % N, o = list[n], a = Math.random() * 6.28, r = Math.sqrt(Math.random()) * crown.radius * 0.85;
        o.p.set(crown.center.x + Math.cos(a) * r, crown.center.y + (Math.random() - 0.65) * crown.radius, crown.center.z + Math.sin(a) * r); o.v.set((Math.random() - 0.3) * 0.9, -0.5 - Math.random() * 0.6, (Math.random() - 0.5) * 0.9);
        Object.assign(o, { t: 0, wait: Math.random() * 0.7, spin: Math.random() * 9, rate: 2 + Math.random() * 3, land: 0, size: 1.2 + Math.random() * 0.7 }); mesh.setColorAt(n, c.set(PALETTE[colors[(Math.random() * colors.length) | 0]]));
      }
      mesh.instanceColor.needsUpdate = true;
    },
    update(dt) {
      if (!mesh.visible) return; let busy = false;
      trees.forEach((tree, i) => {
        if (wobble[i] <= 0) return; wobble[i] = Math.max(0, wobble[i] - dt / 1.3); busy = true;
        const { root } = tree.userData.tree, w = wobble[i], a = Math.sin(w * 26) * 0.022 * w * w; m.makeRotationAxis(AXIS, a).premultiply(back.makeTranslation(root.x, root.y, root.z)).multiply(back.makeTranslation(-root.x, -root.y, -root.z));
        for (const o of tree.children) if (o.name !== 'fallen') { o.matrix.copy(m); o.matrixWorldNeedsUpdate = true; }
      });
      list.forEach((o, i) => {
        if (o.t < 0) return; busy = true; o.t += dt; const t = o.t - o.wait; if (t < 0) { mesh.setMatrixAt(i, ZERO); return; }
        const out = Math.abs(o.p.x) > 12 || Math.abs(o.p.z) > 12, floor = out ? -4 : groundY(o.p.x, o.p.z) + 0.02;
        if (!o.land) { o.p.x += (o.v.x + Math.sin(t * o.rate + o.spin) * 0.8) * dt; o.p.z += (o.v.z + Math.cos(t * o.rate * 0.8 + o.spin) * 0.5) * dt; o.v.y = Math.max(-1.7, o.v.y - dt * 0.9); o.p.y += o.v.y * dt; if (o.p.y <= floor) { o.p.y = floor; o.land = t; } }
        const gone = o.land ? Math.max(0, (t - o.land - 2.5) / 0.6) : 0, k = o.size * Math.min(1, t * 6) * Math.max(0, 1 - gone);
        if (o.land) e.set(-Math.PI / 2, 0, o.spin); else e.set(t * o.rate + o.spin, t * o.rate * 0.7, o.spin);
        mesh.setMatrixAt(i, m.compose(o.p, q.setFromEuler(e), s.set(k, k, k))); if (gone >= 1) { o.t = -1; mesh.setMatrixAt(i, ZERO); }
      });
      mesh.instanceMatrix.needsUpdate = true; if (!busy) mesh.visible = false;
    },
  };
}
