import * as THREE from 'three';
import { KERB, WALL, TOWER, SIGNAL, TREES, HALF, rng } from './layout.js';
import { PALETTE } from '../../core/palette.js';
import { MAT } from '../../core/materials.js';
import { Batch, instanced } from '../../core/batch.js';
import { hingedDoor } from '../../objects/doors.js';
import { box } from '../../motion/interaction.js';

const ease = (v, want, dt, k) => v + (want - v) * Math.min(1, dt * k), ZERO = new THREE.Matrix4().makeScale(0, 0, 0);

// 铁路信号灯：平时绿灯，点一下变红，没进站的火车会停在灯前；再点一下，或过 25 秒，变回绿灯
function createSignal(run) {
  const mesh = instanced(new THREE.SphereGeometry(0.125, 14, 10), MAT.lamp, 2, { cast: false }), group = new THREE.Group(), m = new THREE.Matrix4(), c = new THREE.Color(); let red = 0;
  group.name = 'signal'; group.add(mesh); for (const i of [0, 1]) mesh.setMatrixAt(i, m.makeTranslation(SIGNAL.x, SIGNAL.y + (i ? -0.23 : 0.23), SIGNAL.z + 0.1));
  const show = () => { mesh.setColorAt(0, c.set(PALETTE.lampRed).multiplyScalar(red > 0 ? 2.4 : 0.09)); mesh.setColorAt(1, c.set(PALETTE.lampGreen).multiplyScalar(red > 0 ? 0.09 : 2)); mesh.instanceColor.needsUpdate = true; run.stop = red > 0 ? SIGNAL.x - 0.7 : null; };
  show();
  return { group, get red() { return red > 0; }, flip() { red = red > 0 ? 0 : 25; show(); }, update(dt) { if (red > 0 && (red -= dt) <= 0) { red = 0; show(); } } };
}

// 角楼正中的窗：推开后，一位古装女子探出身来，摇着团扇左右看看
function createLady() {
  const y = WALL.top + 0.27, zf = TOWER.z + 1.55 / 2 - 0.07, H = 1.25, W = 0.7, group = new THREE.Group(), hole = new Batch(), lady = new THREE.Group(), head = new THREE.Group(), arm = new THREE.Group(); group.name = 'lady';
  hole.box('interior', 'timberDark', W, H, 0.012, TOWER.x, y, zf); group.add(hole.build('hole'));
  const win = hingedDoor(TOWER.x, y, zf + 0.03, W / 2, (p, s) => { p.box('matte', 'palaceRed', W / 2 - 0.01, H, 0.03, (-s * W) / 4, 0, 0); for (const f of [0, 1]) p.decal('window', 'lattice2', W / 2 - 0.03, H - 0.04, (-s * W) / 4, H / 2, f ? -0.021 : 0.021, { ry: f * Math.PI, part: s < 0 ? [0, 0.5] : [0.5, 1] }); }, { swing: 1.5 }); group.add(win.group);
  const L = (pts) => new THREE.LatheGeometry(pts.map(([x, h]) => new THREE.Vector2(x, h)), 14), b = new Batch(), h = new Batch(), a = new Batch();
  // 上身：交领、披帛
  b.place('matte', 'silkRose', L([[0, 0], [0.19, 0], [0.165, 0.2], [0.18, 0.38], [0.12, 0.47], [0.055, 0.51], [0, 0.51]]), 0, 0, 0, { sz: 0.8 }); b.cyl('matte', 'silkDeep', 0.172, 0.18, 0.09, 0, 0.1, 0, { seg: 14, sz: 0.82 }); for (const s of [-1, 1]) b.box('matte', 'silkPale', 0.045, 0.24, 0.02, s * 0.045, 0.26, 0.138, { rz: s * 0.42, rx: -0.12 }); b.cyl('matte', 'skin', 0.045, 0.05, 0.1, 0, 0.47, 0, { seg: 10 });
  for (const s of [-1, 1]) b.strut('matte', 'silkPale', [s * 0.15, 0.42, -0.04], [s * 0.2, 0.02, 0.1], 0.03, 6); b.strut('matte', 'silkRose', [-0.16, 0.4, 0], [-0.2, 0.16, 0.13], 0.055, 8); b.ball('matte', 'skin', 0.036, -0.18, 0.12, 0.16, { seg: 8 });
  // 头：脸、高髻、金簪、花
  h.ball('matte', 'skin', 0.14, 0, 0, 0, { seg: 18, seg2: 14, sy: 1.08 }); h.place('matte', 'hairBlack', new THREE.SphereGeometry(0.152, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.56), 0, 0.012, -0.018, { rx: -0.5 }); h.ball('matte', 'hairBlack', 0.09, 0, -0.05, -0.1, { sy: 1.5 });
  for (const s of [-1, 1]) { h.torus('matte', 'hairBlack', 0.062, 0.028, s * 0.062, 0.215, -0.03, { seg: 16, rz: s * -0.35 }); h.ball('matte', 'ink', 0.0135, s * 0.05, 0.005, 0.131, { seg: 8, sy: 1.2 }); h.box('matte', 'hairBlack', 0.045, 0.008, 0.008, s * 0.052, 0.038, 0.131, { rz: s * -0.12 }); h.ball('matte', 'blush', 0.022, s * 0.078, -0.032, 0.107, { seg: 8, sz: 0.4 }); h.strut('metal', 'gold', [s * 0.1, 0.15, 0.03], [s * 0.2, 0.17, 0.03], 0.007, 5); h.ball('metal', 'gold', 0.018, s * 0.2, 0.17, 0.03, { seg: 8 }); h.strut('metal', 'gold', [s * 0.2, 0.16, 0.03], [s * 0.2, 0.08, 0.035], 0.005, 4); }
  h.ball('matte', 'hairBlack', 0.06, 0, 0.16, -0.02, { seg: 10 }); for (let i = 0; i < 5; i++) h.ball('matte', i % 2 ? 'silkPale' : 'silkRose', 0.02, 0.085 + Math.cos(i * 1.26) * 0.024, 0.135 + Math.sin(i * 1.26) * 0.024, 0.075, { seg: 6 }); h.ball('matte', 'gold', 0.014, 0.085, 0.135, 0.092, { seg: 6 });
  h.ball('matte', 'lip', 0.015, 0, -0.062, 0.13, { seg: 8, sx: 1.4, sy: 0.7 }); h.ball('matte', 'lip', 0.009, 0, 0.062, 0.133, { seg: 6, sy: 1.5 });
  // 右臂连团扇
  a.strut('matte', 'silkRose', [0, 0, 0], [0.09, -0.12, 0.16], 0.055, 8); a.ball('matte', 'silkRose', 0.055, 0.09, -0.12, 0.16, { seg: 8 }); a.strut('matte', 'silkPale', [0.09, -0.12, 0.16], [0.07, 0.0, 0.23], 0.05, 8); a.ball('matte', 'skin', 0.034, 0.07, 0.03, 0.245, { seg: 8 }); a.strut('matte', 'timberDark', [0.07, 0.0, 0.25], [0.085, 0.14, 0.26], 0.009, 5); a.cyl('matte', 'silkPale', 0.105, 0.105, 0.01, 0.1, 0.235, 0.262, { rx: Math.PI / 2, seg: 22 }); a.torus('metal', 'gold', 0.105, 0.008, 0.1, 0.24, 0.262, { seg: 24 }); a.ball('matte', 'silkRose', 0.028, 0.1, 0.25, 0.271, { seg: 8, sz: 0.3 }); a.ball('matte', 'teaLeaf', 0.016, 0.125, 0.215, 0.271, { seg: 6, sz: 0.3 });
  head.position.set(0, 0.67, 0.01); arm.position.set(0.15, 0.4, 0.02); head.add(h.build('head')); arm.add(a.build('arm')); lady.add(b.build('body'), head, arm); lady.scale.setScalar(1.22); lady.visible = false; group.add(lady);
  let t = 0, out = 0, on = false;
  return {
    group, set: win.set, call(open) { on = open; if (open) t = 0; },
    update(dt, time) {
      t += dt; out = ease(out, on && t > 0.55 ? 1 : 0, dt, on ? 2.6 : 4.5); lady.visible = out > 0.01; if (!lady.visible) return;
      const k = out * out * (3 - 2 * out); lady.position.set(TOWER.x, y - 0.03 - (1 - k) * 0.1, zf - 0.38 + k * 0.42); lady.rotation.x = 0.2 * k; head.rotation.set(-0.12 * k + Math.sin(time * 1.1) * 0.05, Math.sin(time * 0.9) * 0.6 * k, Math.sin(time * 0.7) * 0.07); arm.rotation.set(0, Math.sin(time * 5) * 0.16, Math.sin(time * 5) * 0.1);
    },
  };
}

// 双人自行车：两个人沿着城墙上面来回骑，腿跟着脚蹬转
function createTandem() {
  const group = new THREE.Group(), b = new Batch(), P = (p, q, r = 0.022, k = 'haw') => b.strut('matte', k, p, q, r); group.name = 'tandem';
  for (const x of [-0.86, 0.86]) { b.torus('matte', 'rubber', 0.3, 0.026, x, 0.33, 0, { seg: 24 }); for (let i = 0; i < 4; i++) { const a = (i * Math.PI) / 4; b.strut('matte', 'metal', [x - 0.28 * Math.cos(a), 0.33 - 0.28 * Math.sin(a), 0], [x + 0.28 * Math.cos(a), 0.33 + 0.28 * Math.sin(a), 0], 0.006, 3); } }
  P([-0.86, 0.33, 0], [-0.36, 0.3, 0]); P([-0.36, 0.3, 0], [0.34, 0.3, 0]); P([-0.36, 0.3, 0], [-0.48, 0.8, 0]); P([0.34, 0.3, 0], [0.22, 0.8, 0]); P([-0.46, 0.72, 0], [0.7, 0.76, 0]); P([0.34, 0.3, 0], [0.7, 0.72, 0]); P([0.86, 0.33, 0], [0.7, 0.92, 0]); P([-0.86, 0.33, 0], [-0.47, 0.72, 0], 0.014);
  for (const [x, w] of [[0.66, 0.26], [0.02, 0.2]]) { b.strut('matte', 'metal', [x, 0.99, -w], [x, 0.99, w], 0.014); b.strut('matte', 'metal', [x + 0.04, x > 0.5 ? 0.92 : 0.76, 0], [x, 0.99, 0], 0.014); }
  const RIDERS = [{ x: 0.2, coat: 'pearlC', hair: 'hairBlack', hat: null }, { x: -0.5, coat: 'gold', hair: 'hairBrown', hat: 'silkRose' }];
  for (const { x, coat, hair, hat } of RIDERS) {
    b.box('matte', 'ink', 0.24, 0.05, 0.14, x, 0.8, 0, { r: 0.02 }); b.at(x, 0.86, 0, 0, () => {
      b.place('matte', coat, new THREE.CapsuleGeometry(0.135, 0.28, 4, 10), 0.05, 0.24, 0, { rz: -0.26, sz: 0.95 }); b.ball('matte', 'skin', 0.13, 0.15, 0.63, 0, { seg: 14 }); b.place('matte', hair, new THREE.SphereGeometry(0.143, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.54), 0.135, 0.645, 0, { rz: 0.35 });
      if (hat) { b.cyl('matte', hat, 0.1, 0.13, 0.09, 0.13, 0.72, 0, { seg: 14 }); b.cyl('matte', hat, 0.21, 0.21, 0.02, 0.14, 0.715, 0, { seg: 16 }); } for (const s of [-1, 1]) { b.strut('matte', coat, [0.09, 0.44, s * 0.14], [0.27, 0.27, s * 0.19], 0.045, 7); b.strut('matte', 'skin', [0.27, 0.27, s * 0.19], [0.44, 0.15, s * 0.17], 0.035, 7); }
    });
  }
  const legs = instanced(new THREE.CapsuleGeometry(0.055, 0.3, 3, 8), MAT.figure, 8), c = new THREE.Color(); legs.name = 'tandemLegs'; for (let i = 0; i < 8; i++) legs.setColorAt(i, c.set(PALETTE[i < 4 ? 'ink' : 'blueDeep'])); group.add(b.build('tandemBody'), legs);
  const UP = new THREE.Vector3(0, 1, 0), A = new THREE.Vector3(), K = new THREE.Vector3(), F = new THREE.Vector3(), q = new THREE.Quaternion(), d = new THREE.Vector3(), m = new THREE.Matrix4(), one = new THREE.Vector3(1, 1, 1), put = (i, p, r) => legs.setMatrixAt(i, m.compose(d.addVectors(p, r).multiplyScalar(0.5).clone(), q.setFromUnitVectors(UP, d.subVectors(r, p).normalize()), one));
  // 路线：两条直道加两个半圆
  const X0 = -10.6, X1 = 1.3, ZA = WALL.z0 + 1.0, R = 0.36, ZC = ZA + R, len = X1 - X0, loop = 2 * len + 2 * Math.PI * R; let s = 4, pedal = 0, dash = 0;
  return {
    group, live(b) { b.min.set(group.position.x - 1, WALL.top, group.position.z - 0.7); b.max.set(group.position.x + 1, WALL.top + 1.8, group.position.z + 0.7); return true; }, hurry() { dash = 4; },
    bar: (out) => out.set(0.66, 1.0, 0).applyMatrix4(group.matrixWorld),
    update(dt) {
      dash = Math.max(0, dash - dt); const v = 1.25 * (1 + Math.min(1, dash) * 0.8); s = (s + v * dt) % loop; pedal += v * dt * 3.4; let x, z, yaw;
      if (s < len) { x = X0 + s; z = ZC + R; yaw = 0; } else if (s < len + Math.PI * R) { const a = (s - len) / R; x = X1 + Math.sin(a) * R; z = ZC + Math.cos(a) * R; yaw = a; } else if (s < 2 * len + Math.PI * R) { x = X1 - (s - len - Math.PI * R); z = ZC - R; yaw = Math.PI; } else { const a = (s - 2 * len - Math.PI * R) / R; x = X0 - Math.sin(a) * R; z = ZC - Math.cos(a) * R; yaw = Math.PI + a; }
      group.position.set(x, WALL.top + 0.1, z); group.rotation.set(0, yaw, Math.sin(pedal * 2) * 0.004);
      RIDERS.forEach(({ x: rx }, i) => { for (const k of [0, 1]) { const a = -pedal + k * Math.PI, side = k ? 0.1 : -0.1; A.set(rx, 0.86, side); F.set(rx + 0.14 + Math.cos(a) * 0.11, 0.37 + Math.sin(a) * 0.11, side * 1.25); const D = A.distanceTo(F), l = 0.36, h = Math.sqrt(Math.max(0, l * l - (D * D) / 4)); K.addVectors(A, F).multiplyScalar(0.5); d.subVectors(F, A).normalize(); K.x += -d.y * h; K.y += d.x * h; put(i * 4 + k * 2, A, K); put(i * 4 + k * 2 + 1, K, F); } }); legs.instanceMatrix.needsUpdate = true;
    },
  };
}

// 柿子：点树会掉几个，在地上弹两下，过一会儿枝头又长出来
function createFruit() {
  const r = rng(77), T = TREES[1], N = 34, mesh = instanced(new THREE.SphereGeometry(0.085, 10, 8).scale(1, 0.85, 1), MAT.figure, N), group = new THREE.Group(), c = new THREE.Color(), m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(); group.name = 'fruit'; group.add(mesh);
  const list = Array.from({ length: N }, (_, i) => { const a = r() * 7, d = 0.5 + r() * 1.05; mesh.setColorAt(i, c.set(PALETTE[i % 4 ? 'orange' : 'haw'])); return { home: new THREE.Vector3(Math.min(11.8, T.x + Math.cos(a) * d), KERB + 1.9 + r() * 1.6, T.z + Math.sin(a) * d), p: new THREE.Vector3(), v: new THREE.Vector3(), t: -1, wait: 0, spin: 0, hits: 0 }; });
  const put = (i, p, k, a) => mesh.setMatrixAt(i, m.compose(p, q.setFromEuler(e.set(a, 0, a * 0.7)), v.setScalar(k))); list.forEach((f, i) => put(i, f.home, 1, 0)); let busy = false, sfx = null;
  return {
    group,
    drop(kit) { sfx = kit; const up = list.filter((f) => f.t < 0); for (let k = 0; k < 5 && up.length; k++) { const f = up.splice((Math.random() * up.length) | 0, 1)[0]; f.t = 0; f.wait = Math.random() * 0.5; f.hits = 0; f.spin = 0; f.p.copy(f.home); f.v.set((Math.random() - 0.6) * 0.9, 0, (Math.random() - 0.3) * 0.9); } busy = true; },
    update(dt) {
      if (!busy) return; busy = false;
      list.forEach((f, i) => {
        if (f.t < 0) return; busy = true; f.t += dt; const t = f.t - f.wait; if (t < 0) return;
        if (t < 6) { f.v.y -= 9 * dt; f.p.addScaledVector(f.v, dt); f.p.x = Math.min(HALF - 0.15, f.p.x); const y0 = KERB + 0.075; if (f.p.y < y0) { f.p.y = y0; if (f.v.y < -1 && f.hits++ < 3) sfx?.thud(f.p); f.v.y = f.v.y < -0.6 ? -f.v.y * 0.36 : 0; f.v.x *= 0.72; f.v.z *= 0.72; } f.spin += Math.hypot(f.v.x, f.v.z) * dt * 9; put(i, f.p, Math.min(1, (6 - t) * 2), f.spin); }
        else if (t < 9) put(i, f.home, 0.001, 0); else { const k = Math.min(1, (t - 9) / 2.5); put(i, f.home, k, 0); if (k >= 1) f.t = -1; }
      });
      mesh.instanceMatrix.needsUpdate = true;
    },
  };
}

export function createWallLife(run) {
  const signal = createSignal(run), lady = createLady(), tandem = createTandem(), fruit = createFruit(), bar = new THREE.Vector3();
  const y = WALL.top + 0.27, zf = TOWER.z + 1.55 / 2;
  return {
    groups: [signal.group, lady.group, tandem.group, fruit.group], signal,
    window: { name: 'window', box: [TOWER.x - 0.42, y - 0.05, zf - 0.2, TOWER.x + 0.42, y + 1.3, zf + 0.2], set: lady.set, sound: 'creak', keep: 10, onOpen(open, sfx, at) { lady.call(open); if (open) sfx.zither(at); } },
    eggs: ({ sfx, sparks }) => [
      { name: 'signal', box: box(SIGNAL.x - 0.35, SIGNAL.y - 0.65, SIGNAL.z - 0.2, SIGNAL.x + 0.35, SIGNAL.y + 0.65, SIGNAL.z + 0.35), act(at) { signal.flip(); sfx.signal(at); } },
      { name: 'tandem', live: tandem.live, act() { tandem.hurry(); sfx.bell(tandem.bar(bar)); sparks.pop(bar); } },
    ],
    treeEgg(i, { sfx }) { if (i === 1) fruit.drop(sfx); },
    update(dt, time) { signal.update(dt); lady.update(dt, time); tandem.update(dt); fruit.update(dt); },
  };
}
