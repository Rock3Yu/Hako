import * as THREE from 'three';
import { PALETTE } from '../core/palette.js';
import { rng } from '../core/layout.js';
import { buildPeopleParts } from '../objects/figures.js';

// walk：nodes 路口 {名: [x, z]}，edges 连线，looks 每个人的样子，door(p) 判断要不要开门，pause 会停久一点的点
// s 开头的点是躲雨处，in 开头的在店里；clerk 是店员的位置 [x, z, 朝向]
function network({ nodes, edges }) {
  const links = {}; for (const [a, b] of edges) { (links[a] ??= []).push(b); (links[b] ??= []).push(a); }
  const isShelter = (k) => /^s\d/.test(k);
  return {
    isShelter, shelters: Object.keys(nodes).filter(isShelter),
    route(from, to) {
      const prev = { [from]: null }, q = [from];
      while (q.length) { const n = q.shift(); if (n === to) break; for (const k of links[n]) if (!(k in prev) && (!isShelter(k) || k === to)) { prev[k] = n; q.push(k); } }
      const path = []; for (let n = to; n && n !== from; n = prev[n]) path.unshift(n);
      return path;
    },
  };
}

const HALT = 1.9; // 被点到后停多久
export function createPeople(walk, groundY) {
  const { nodes: NODES, looks: LOOKS, clerk, turned = {} } = walk, { route, isShelter, shelters: SHELTERS } = network(walk);
  const r = rng(99), n = LOOKS.length, parts = buildPeopleParts(n), group = new THREE.Group();
  group.name = 'people';
  for (const m of Object.values(parts)) group.add(m);
  const col = new THREE.Color(), set = (m, i, k) => m.setColorAt(i, col.set(PALETTE[k]));
  const list = LOOKS.map((L, i) => {
    set(parts.torso, i, L.coat); set(parts.head, i, 'skin'); set(parts.hair, i, L.hair); set(parts.bag, i, L.bag ?? 'timber');
    for (const s of [0, 1]) { set(parts.legs, i * 2 + s, L.pants); set(parts.shoes, i * 2 + s, i % 2 ? 'white' : 'timberDark'); set(parts.arms, i * 2 + s, L.coat); set(parts.hands, i * 2 + s, 'skin'); }
    const [x, z] = L.clerk ? clerk : NODES[L.at];
    return { ...L, i, x, z, y: groundY(x, z), yaw: L.clerk ? clerk[2] : 0, node: L.at, path: [], wait: L.clerk ? 1e9 : r() * 3, phase: r() * 7, swing: 0, speed: 0.8 + r() * 0.25, halt: 0, face: 0, hand: 0, off: (i - 2) * 0.13, shelter: SHELTERS[i % SHELTERS.length] };
  });

  const root = new THREE.Matrix4(), m = new THREE.Matrix4(), t = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1), ZERO = new THREE.Matrix4().makeScale(0, 0, 0);
  const put = (mesh, idx, x, y, z, rx = 0, rz = 0) => mesh.setMatrixAt(idx, m.multiplyMatrices(root, t.compose(v.set(x, y, z), q.setFromEuler(e.set(rx, 0, rz)), one)));

  let raining = false;
  const update = (dt, time, wantsShelter) => {
    if (wantsShelter !== raining) {
      raining = wantsShelter;
      for (const p of list) if (!p.clerk) { p.path = raining ? route(p.node, p.shelter) : []; p.wait = raining ? r() * 0.8 : 1 + r() * 5; }
    }
    let door = 0;
    for (const p of list) {
      let moving = false;
      if (p.halt > 0) { p.halt -= dt; p.yaw += Math.atan2(Math.sin(p.face - p.yaw), Math.cos(p.face - p.yaw)) * Math.min(1, dt * 9); } // 被点到：停下来，转身看过来
      else if (p.wait > 0) p.wait -= dt;
      else if (p.path.length) {
        const key = p.path[0], [nx, nz] = NODES[key], sheltering = isShelter(key) || key.startsWith('in');
        const tx = nx + (sheltering ? 0 : p.off), tz = nz + (sheltering ? 0 : p.off * 0.8), dx = tx - p.x, dz = tz - p.z, d = Math.hypot(dx, dz), sp = p.speed * (raining ? 2.1 : 1);
        if (d < sp * dt + 0.02) {
          p.node = key; p.path.shift();
          if (!p.path.length) p.wait = raining ? 0 : key === 'in2' ? 4 + r() * 5 : r() < 0.45 ? 1.5 + r() * 5 : 0;
        } else {
          p.x += (dx / d) * sp * dt; p.z += (dz / d) * sp * dt; moving = true;
          const want = Math.atan2(dx, dz); p.yaw += Math.atan2(Math.sin(want - p.yaw), Math.cos(want - p.yaw)) * Math.min(1, dt * 7);
        }
      } else if (!raining) {
        const keys = Object.keys(NODES).filter((k) => !isShelter(k) && k !== p.node && k !== 'in'); p.path = route(p.node, keys[(r() * keys.length) | 0]);
      } else if (!p.clerk) { const want = Math.sin(time * 0.3 + p.i * 2) * 0.35 + (turned[p.node] ?? 0); p.yaw += Math.atan2(Math.sin(want - p.yaw), Math.cos(want - p.yaw)) * Math.min(1, dt * 2); }
      p.y += (groundY(p.x, p.z) - p.y) * Math.min(1, dt * 12);
      p.swing += ((moving ? 1 : 0) - p.swing) * Math.min(1, dt * 8);
      p.phase += dt * p.speed * (raining ? 11 : 6.6);
      if (!p.clerk && walk.door?.(p)) door = 1;

      const s = Math.sin(p.phase) * p.swing, up = (p.hand += ((p.halt > 0.25 ? 1 : 0) - p.hand) * Math.min(1, dt * 10)), start = p.halt > 0 ? Math.max(0, Math.sin((HALT - p.halt) * 9)) * Math.max(0, 1 - (HALT - p.halt) * 3) * 0.1 : 0, bob = Math.abs(Math.cos(p.phase)) * 0.025 * p.swing + start, idle = Math.sin(time * 1.4 + p.i) * 0.006;
      root.compose(v.set(p.x, p.y + bob, p.z), q.setFromEuler(e.set(raining ? 0.12 * p.swing : 0, p.yaw, 0)), new THREE.Vector3(p.h, p.h, p.h));
      put(parts.torso, p.i, 0, 0.66, 0); put(parts.head, p.i, 0, 1.44 + idle, 0.015); put(parts.hair, p.i, 0, 1.45 + idle, 0.01);
      put(parts.legs, p.i * 2, -0.085, 0.73, 0, s * 0.55); put(parts.legs, p.i * 2 + 1, 0.085, 0.73, 0, -s * 0.55);
      put(parts.shoes, p.i * 2, -0.085, 0.73, 0, s * 0.55); put(parts.shoes, p.i * 2 + 1, 0.085, 0.73, 0, -s * 0.55);
      put(parts.arms, p.i * 2, -0.215, 1.2, 0, -s * 0.5 - up * 2.2, -0.13 + up * 0.3); put(parts.arms, p.i * 2 + 1, 0.215, 1.2, 0, s * 0.5, 0.13);
      put(parts.hands, p.i * 2, -0.215, 1.2, 0, -s * 0.5 - up * 2.2, -0.13 + up * 0.3); put(parts.hands, p.i * 2 + 1, 0.215, 1.2, 0, s * 0.5, 0.13);
      if (p.bag) put(parts.bag, p.i, 0.27, 1.2, 0, s * 0.25); else parts.bag.setMatrixAt(p.i, ZERO);
    }
    for (const mesh of Object.values(parts)) mesh.instanceMatrix.needsUpdate = true;
    return door;
  };
  const greet = (i, eye) => { const p = list[i]; if (p.halt > 0.4) return false; p.halt = HALT; p.face = Math.atan2(eye.x - p.x, eye.z - p.z); return true; };
  return { group, update, list, greet };
}
