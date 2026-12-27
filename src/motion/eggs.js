import * as THREE from 'three';
import { KERB } from '../core/layout.js';
import { TRAIN_LEN } from '../objects/train.js';
import { box } from './interaction.js';

// 每个沙盘都有的小彩蛋：贩卖机、猫、人、树、电车、自行车、门。沙盘自己的彩蛋由 build() 返回的 eggs 提供，格式见 interaction.js
export function commonTargets({ place, built, live, sfx, sparks, shaker, trees, marks, camera }) {
  const { cats, people, vending, run, train } = live, list = [], size = new THREE.Vector3(), mid = new THREE.Vector3();
  place.vending.machines.forEach(({ x, z, y = KERB }, i) => list.push({ vend: i, box: box(x - 0.55, y, z - 0.4, x + 0.55, y + 1.96, z + 0.42), act: () => vending.buy(i) }));
  cats.list.forEach((c, i) => list.push({ name: 'cat', live: (b) => b.setFromCenterAndSize(mid.copy(c.pos).setY(c.pos.y + 0.4), size.set(0.75, 0.95, 0.75)), act: () => cats.startle(i) }));
  people.list.forEach((p, i) => list.push({ name: 'person', live: (b) => b.setFromCenterAndSize(mid.set(p.x, p.y + 0.82 * p.h, p.z), size.set(0.6, 1.68 * p.h, 0.6)), act() { if (people.greet(i, camera.position)) sfx[place.voice ?? 'eh']({ x: p.x }, p.h < 0.8 ? 1.5 : [0.8, 1.22, 1.3, 0.86, 1.12, 0.74][i % 6]); } }));
  trees.forEach((t, i) => { const act = (at) => { shaker.shake(i); sfx.rustle(at); built.treeEgg?.(i, { sfx }); }, { crown, root, trunk } = t.userData.tree; list.push({ name: `tree${i}`, ball: crown, act }, { box: box(root.x - trunk, root.y, root.z - trunk, root.x + trunk, crown.center.y, root.z + trunk), act }); });
  list.push({ name: 'train', live: (b) => train.visible && b.setFromCenterAndSize(mid.set(train.position.x, train.position.y + 1.6, train.position.z), size.set(TRAIN_LEN, 3.1, 2.4)), act: (at) => { run.hoot(); sfx.horn(at, place.horn); } });
  for (const { kind, points: [c, bar] } of marks) if (kind === 'bike') list.push({ name: 'bike', ball: new THREE.Sphere(c, 0.72), act() { sfx.bell(bar); sparks.pop(bar); } });
  return list;
}

// 点开的门：过几秒自己关上，开着的时候再点一下就提前关。{ box, set, sound }
export function createDoors(doors, sfx) {
  const list = doors.map((d) => ({ ...d, open: 0, hold: 0 }));
  return {
    list,
    targets: list.map((d) => ({ name: d.name ?? 'door', box: box(...d.box), act(at) { d.hold = d.hold > 0 ? 0 : d.keep ?? 6; sfx[d.sound ?? 'slide'](at); d.onOpen?.(d.hold > 0, sfx, at); } })),
    update(dt) { for (const d of list) { if (d.hold > 0 && (d.hold -= dt) <= 0) { sfx[d.sound ?? 'slide']({ x: (d.box[0] + d.box[3]) / 2 }); d.onOpen?.(false, sfx); } const want = d.hold > 0 ? 1 : 0; if (d.open === want) continue; d.open += (want - d.open) * Math.min(1, dt * 4.5); if (Math.abs(d.open - want) < 0.002) d.open = want; d.set(d.open); } },
  };
}
