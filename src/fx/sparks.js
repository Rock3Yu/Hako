import * as THREE from 'three';
import { PALETTE } from '../core/palette.js';
import { MAT, U } from '../core/materials.js';
import { instanced } from '../core/batch.js';

// 发光的小点：电流沿着电线跑、车铃和信号灯溅出的火花。没有在动的时候整个隐藏，不花显卡
const N = 90, TAIL = 7, UP = new THREE.Vector3(0, 1, 0), ZERO = new THREE.Matrix4().makeScale(0, 0, 0);
const curve = (w, t, out) => { out.lerpVectors(w.points[0], w.points[1], t); out.y -= w.sag * 4 * t * (1 - t); return out; };

export function createSparks(wires) {
  const mesh = instanced(new THREE.SphereGeometry(1, 8, 6), MAT.spark, N, { cast: false, receive: false }), runs = [], pops = [];
  mesh.name = 'sparks'; mesh.visible = false; for (let i = 0; i < N; i++) mesh.setMatrixAt(i, ZERO);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), a = new THREE.Vector3(), s = new THREE.Vector3(), d = new THREE.Vector3(), c = new THREE.Color();
  for (let i = 0; i < N; i++) mesh.setColorAt(i, c.set(PALETTE.spark)); // 先建好颜色缓冲，编译出来的着色器才对得上
  // 和 materials.js 里电线的摆动用同一个公式，光点才贴着线走
  const swayed = (w, t, out) => { curve(w, t, out); const k = 4 * t * (1 - t) * Math.min(1.4, w.sag * 2.2) * U.uWind.value, u = U.uTime.value * 1.3 + out.x * 0.25 + out.z * 0.2; out.z += k * (Math.sin(u) * 0.09 + Math.sin(u * 2.3) * 0.035); out.y += k * Math.sin(u * 1.7) * 0.025; return out; };
  const launch = (w, t, dir, seen, hop) => { if (runs.length < 10) runs.push({ w, t, dir, seen, hop, len: w.points[0].distanceTo(w.points[1]), end: 0 }); };
  return {
    mesh, curve,
    // 从点中的位置往两头跑，跑到头再接到连着的下一段
    run(w, t) { const seen = new Set([w]); launch(w, t, 1, seen, 0); launch(w, t, -1, seen, 0); mesh.visible = true; },
    pop(at, key = 'sparkGold', n = 7) { for (let i = 0; i < n; i++) { const g = (i / n) * Math.PI * 2 + Math.random(); pops.push({ p: at.clone(), v: new THREE.Vector3(Math.cos(g) * 0.9, 1.5 + Math.random() * 0.9, Math.sin(g) * 0.9), t: 0, key }); } mesh.visible = true; },
    update(dt) {
      if (!mesh.visible) return; let i = 0;
      const put = (k, r, key) => { if (i >= N) return; mesh.setMatrixAt(i, m.compose(p, q, s.set(r, r * k, r))); mesh.setColorAt(i++, c.set(PALETTE[key]).multiplyScalar(3.2)); };
      for (let n = runs.length - 1; n >= 0; n--) {
        const r = runs[n]; if (r.end) r.end += dt; else r.t += (r.dir * dt * 11) / r.len;
        if (!r.end && (r.t > 1 || r.t < 0)) {
          r.end = 0.001; r.t = r.t > 1 ? 1 : 0; const tip = r.w.points[r.t];
          if (r.hop < 3) for (const w of wires) { if (r.seen.has(w)) continue; const e = w.points[0].distanceTo(tip) < 0.06 ? 0 : w.points[1].distanceTo(tip) < 0.06 ? 1 : -1; if (e >= 0) { r.seen.add(w); launch(w, e, e ? -1 : 1, r.seen, r.hop + 1); } }
        }
        if (r.end > 0.25) { runs.splice(n, 1); continue; }
        for (let k = 0; k < TAIL; k++) { const t = r.t - (r.dir * (k * 0.13 - r.end * 4)) / r.len; if (t < 0 || t > 1 || (r.dir > 0 ? t > r.t : t < r.t)) continue; swayed(r.w, t, p); swayed(r.w, Math.min(1, t + 0.01), a); q.setFromUnitVectors(UP, d.subVectors(a, p).lengthSq() > 1e-9 ? d.normalize() : UP); const j = k ? 0.05 : 0; p.x += (Math.random() - 0.5) * j; p.y += (Math.random() - 0.5) * j * 2; p.z += (Math.random() - 0.5) * j; put(1.9, (0.075 - k * 0.008) * (0.75 + Math.random() * 0.5), k % 3 === 1 ? 'white' : 'spark'); }
      }
      q.identity();
      for (let n = pops.length - 1; n >= 0; n--) { const o = pops[n]; o.t += dt; if (o.t > 0.6) { pops.splice(n, 1); continue; } o.v.y -= dt * 5; p.copy(o.p.addScaledVector(o.v, dt)); put(1, 0.04 * (1 - o.t / 0.6), o.key); }
      const live = i; for (; i < N; i++) mesh.setMatrixAt(i, ZERO);
      mesh.count = Math.max(1, live); mesh.instanceMatrix.needsUpdate = true; mesh.instanceColor.needsUpdate = true; if (!live && !runs.length) mesh.visible = false;
    },
  };
}
