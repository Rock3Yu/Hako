import * as THREE from 'three';
import { PALETTE } from '../core/palette.js';
import { KERB, rng } from '../core/layout.js';
import { MAT, U } from '../core/materials.js';
import { instanced } from '../core/batch.js';

const N = 6, R = 0.062;

// 悬停变亮，点一下闪两下、掉出一罐饮料
// machines：[{ x, z, y 地面高, key }] 两台；drinks 罐子颜色
export function createVending({ machines: VENDING, drinks: DRINKS }, onDrop) {
  const r = rng(8), geo = new THREE.CylinderGeometry(R, R, 0.19, 14).rotateZ(Math.PI / 2), mesh = instanced(geo, MAT.figure, N);
  mesh.name = 'cans';
  const cans = Array.from({ length: N }, () => ({ t: -1 })), hover = [0, 0], flash = [0, 0], cool = [0, 0];
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p = new THREE.Vector3(), s = new THREE.Vector3(), c = new THREE.Color();
  let next = 0, base = 0.2;
  return {
    mesh, hover,
    set base(v) { base = v; },
    buy(i) {
      if (cool[i] > 0) return; cool[i] = 0.9; flash[i] = 1;
      const k = next++ % N, can = cans[k];
      Object.assign(can, { t: 0, i, x: VENDING[i].x + (r() - 0.5) * 0.3, roll: 0.75 + r() * 0.75, yaw: (r() - 0.5) * 0.7, hit: false });
      mesh.setColorAt(k, c.set(PALETTE[DRINKS[(r() * DRINKS.length) | 0]])); mesh.instanceColor.needsUpdate = true;
    },
    update(dt, pointed) {
      for (const i of [0, 1]) {
        hover[i] += ((pointed === i ? 1 : 0) - hover[i]) * Math.min(1, dt * 9); flash[i] = Math.max(0, flash[i] - dt * 1.3); cool[i] -= dt;
        const f = flash[i] > 0 ? 0.5 + 0.5 * Math.cos(flash[i] * 19) : 0;
        U[i ? 'uVendB' : 'uVendA'].value = base + hover[i] * 0.55 + f * 0.9;
      }
      cans.forEach((a, k) => {
        if (a.t < 0) { mesh.setMatrixAt(k, m.makeScale(0, 0, 0)); return; }
        a.t += dt;
        const z0 = VENDING[a.i].z + 0.3, t = a.t - 0.35, floor = VENDING[a.i].y ?? KERB, ground = floor + R;
        if (t < 0) p.set(a.x, floor + 0.76, z0 - 0.2);
        else {
          if (!a.hit) { a.hit = true; onDrop?.(p.set(a.x, floor + 0.16, z0)); }
          const out = 1 - Math.exp(-t * 2.4), y = t < 0.32 ? floor + 0.28 - (floor + 0.28 - ground) * (t / 0.32) ** 2 : ground + Math.max(0, Math.sin(Math.min(1, (t - 0.32) / 0.26) * Math.PI)) * 0.09;
          p.set(a.x + Math.sin(a.yaw) * out * 0.3, y, z0 + 0.1 + out * a.roll);
        }
        const gone = Math.max(0, Math.min(1, (a.t - 7) * 2)), k1 = t < 0 ? 0 : 1 - gone;
        e.set((p.z - z0) / R, a.yaw, 0, 'YXZ');
        mesh.setMatrixAt(k, m.compose(p, q.setFromEuler(e), s.set(k1, k1, k1)));
        if (gone >= 1) a.t = -1;
      });
      mesh.instanceMatrix.needsUpdate = true;
    },
  };
}
