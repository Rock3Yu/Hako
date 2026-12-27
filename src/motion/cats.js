import * as THREE from 'three';
import { rng } from '../core/layout.js';
import { buildCat } from '../objects/cat.js';

// spots：[x, y, z, 雨天能待吗]；cats：毛色、起始位置 at、躲雨位置 dry
export function createCats({ spots: SPOTS, cats: CATS }, onMeow) {
  const r = rng(31), group = new THREE.Group();
  group.name = 'cats';
  const list = CATS.map((c, i) => {
    const [x, y, z] = SPOTS[c.at], model = buildCat(c.fur);
    model.mixer.update(i * 0.6); group.add(model.root);
    return { ...c, ...model, i, pos: new THREE.Vector3(x, y, z), yaw: 0.5, spot: c.at, mode: 'sit', wait: 4 + r() * 5, stand: 0, weight: { sit: 1, idle: 0, walk: 0, leap: 0 }, from: new THREE.Vector3(), to: new THREE.Vector3(), hopT: 0, hopH: 0, cool: 0, rest: model.head.quaternion.clone(), gaze: 0, aim: 0, next: r() * 3 };
  });
  const turn = (c, want, k) => { c.yaw += Math.atan2(Math.sin(want - c.yaw), Math.cos(want - c.yaw)) * Math.min(1, k); };
  const taken = (i) => list.some((c) => c.spot === i);
  const goto = (c, i, jump) => {
    c.spot = i; const [x, y, z] = SPOTS[i]; c.to.set(x, y, z);
    // 高低落差大，或者被吓到，就用跳的；其他时候走过去
    if (jump || Math.abs(y - c.pos.y) > 0.2 || Math.abs(z - c.pos.z) > 4) { c.mode = 'hop'; c.from.copy(c.pos); c.hopT = 0; const d = c.from.distanceTo(c.to); c.hopD = 0.42 + d * 0.085; c.hopH = 0.55 + d * 0.13 + Math.max(0, y - c.pos.y) * 0.35; } else c.mode = 'walk';
  };
  const pick = (c, test) => { const ok = SPOTS.map((s, i) => i).filter((i) => !taken(i) && test(SPOTS[i], i)); return ok.length ? ok[(r() * ok.length) | 0] : -1; };

  const startle = (i) => {
    const c = list[i]; if (c.mode === 'hop' || c.cool > 0) return;
    c.cool = 0.5;
    const near = pick(c, (s) => { const d = Math.hypot(s[0] - c.pos.x, s[2] - c.pos.z); return d > 0.8 && d < 4.2 && (!wet || s[3]); });
    const to = near >= 0 ? near : pick(c, (s) => !wet || s[3]);
    if (to >= 0) { goto(c, to, true); onMeow?.(c.pos); }
  };

  const look = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0), parent = new THREE.Quaternion();
  let wet = false;
  const update = (dt, time, rain) => {
    if (rain !== wet) { wet = rain; for (const c of list) if (wet && !SPOTS[c.spot][3]) { c.wait = r() * 0.5; } else if (!wet) c.wait = 2 + r() * 5; }
    for (const c of list) {
      c.cool -= dt;
      if (c.mode === 'sit') {
        if (!(wet && SPOTS[c.spot][3])) c.wait -= dt;
        if (c.wait <= 0) { const to = pick(c, (s) => (wet ? s[3] : true)); if (to >= 0) goto(c, wet && !taken(c.dry) ? c.dry : to, wet); c.wait = 6 + r() * 9; }
        else turn(c, 0.45 + Math.sin(time * 0.17 + c.i * 3) * 0.6, dt * 1.5);
      } else if (c.mode === 'walk') {
        const dx = c.to.x - c.pos.x, dz = c.to.z - c.pos.z, d = Math.hypot(dx, dz), sp = 0.75 * dt;
        if (d < sp + 0.02) { c.pos.copy(c.to); c.mode = 'sit'; c.stand = 1 + r() * 2; } else { c.pos.x += (dx / d) * sp; c.pos.z += (dz / d) * sp; turn(c, Math.atan2(dx, dz), dt * 8); }
      } else {
        c.hopT += dt / c.hopD; const k = Math.min(1, c.hopT); c.pos.lerpVectors(c.from, c.to, k); c.pos.y += Math.sin(Math.PI * k) * c.hopH;
        turn(c, Math.atan2(c.to.x - c.from.x, c.to.z - c.from.z), dt * 14); if (k >= 1) { c.mode = 'sit'; c.stand = 0.5; c.wait = 5 + r() * 8; }
      }
      // 四套动作按权重混合：落地或走到后先站一会儿，再坐下
      c.stand -= dt;
      const on = c.mode === 'hop' ? 'leap' : c.mode === 'walk' ? 'walk' : c.stand > 0 ? 'idle' : 'sit', k = Math.min(1, dt * (on === 'leap' ? 14 : 5));
      for (const n in c.weight) { c.weight[n] += ((n === on ? 1 : 0) - c.weight[n]) * k; c.actions[n].setEffectiveWeight(c.weight[n]); }
      // 动画的值没变时混合器不会重写骨骼，所以先还原头的姿势，不然下面的转头会一帧帧累加，脖子越拧越多
      c.head.quaternion.copy(c.rest); c.mixer.update(dt * (on === 'walk' ? 1.35 : 1)); c.rest.copy(c.head.quaternion);
      const s = c.weight.sit, breathe = 1 + Math.sin(time * 2 + c.i) * 0.008 * s, pitch = c.mode === 'hop' ? -Math.cos(Math.PI * Math.min(1, c.hopT)) * 0.45 : 0;
      c.root.position.copy(c.pos); c.root.rotation.set(pitch, c.yaw, 0, 'YXZ'); c.root.scale.set(1, breathe, 1); c.root.updateMatrixWorld(true);
      // 坐着时隔几秒扭头看向一边，左右各不超过 40 度
      if ((c.next -= dt) <= 0) { c.next = 1.8 + r() * 3.5; c.aim = r() < 0.3 ? 0 : (r() - 0.5) * 1.4; } c.gaze += (c.aim - c.gaze) * Math.min(1, dt * 4);
      c.head.parent.getWorldQuaternion(parent); look.setFromAxisAngle(UP, c.gaze * s); c.head.quaternion.premultiply(parent.clone().invert().multiply(look).multiply(parent));
    }
  };
  return { group, update, list, startle };
}
