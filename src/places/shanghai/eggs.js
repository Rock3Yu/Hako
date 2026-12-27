import * as THREE from 'three';
import { KERB } from './layout.js';
import { PALETTE, PEARLS } from '../../core/palette.js';
import { MAT } from '../../core/materials.js';
import { instanced } from '../../core/batch.js';
import { box } from '../../motion/interaction.js';

// 电视塔的球自己慢慢变色；点一下，球闪几下，往四周扫出彩色射线
const AT = [-6.35, KERB, -10.75], N = 10, LONG = 9;
export function createTowerShow() {
  const g = new THREE.CylinderGeometry(0.2, 0.035, LONG, 8, 6, true).translate(0, LONG / 2 + 0.5, 0), y = g.attributes.position, col = new Float32Array(y.count * 3), c = new THREE.Color(), next = new THREE.Color();
  for (let i = 0; i < y.count; i++) col.fill(Math.max(0, 1 - (y.getY(i) - 0.5) / LONG) ** 1.6, i * 3, i * 3 + 3); // 越远越淡
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const beams = instanced(g, MAT.beam, N, { cast: false, receive: false }), group = new THREE.Group(); beams.name = 'beams'; beams.visible = false; group.name = 'towerShow'; group.add(beams);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p = new THREE.Vector3(), s = new THREE.Vector3(); for (let i = 0; i < N; i++) beams.setColorAt(i, c.set(PALETTE.white));
  let show = 0; const hue = (t, out) => { const n = PEARLS.length, i = Math.floor(t) % n, k = t - Math.floor(t), f = Math.max(0, Math.min(1, (k - 0.55) / 0.45)); return out.set(PALETTE[PEARLS[i]]).lerp(next.set(PALETTE[PEARLS[(i + 1) % n]]), f * f * (3 - 2 * f)); };
  return {
    group,
    eggs: ({ sfx }) => [{ name: 'pearl', box: box(AT[0] - 0.95, 4.2, AT[2] - 0.95, AT[0] + 0.95, 12.6, AT[2] + 0.95), act(at) { if (show > 1.5) return; show = 6; sfx.laser(at); } }],
    update(dt, time) {
      show = Math.max(0, show - dt); hue(show > 0 ? time * 1.6 : time / 5, MAT.pearl.color); beams.visible = show > 0; if (!show) return;
      const k = Math.min(1, (6 - show) * 3) * Math.min(1, show / 0.8), pulse = 0.75 + 0.25 * Math.sin(time * 17);
      for (let i = 0; i < N; i++) { const top = i % 3 === 0, a = (i / N) * Math.PI * 2 + time * (top ? -0.9 : 0.7); p.set(AT[0], AT[1] + (top ? 8.95 : 6.0), AT[2]); beams.setMatrixAt(i, m.compose(p, q.setFromEuler(e.set(0, a, -(1.05 + Math.sin(time * 1.3 + i) * 0.35), 'YXZ')), s.set(1, k, 1))); beams.setColorAt(i, hue(time * 0.8 + i * 0.7, c).multiplyScalar(0.9 * pulse * k)); }
      beams.instanceMatrix.needsUpdate = beams.instanceColor.needsUpdate = true;
    },
  };
}
