import * as THREE from 'three';
import { MAT, dressMaterials } from './materials.js';
import { bakeHeight } from '../fx/heightmap.js';
import { createSparks } from '../fx/sparks.js';
import { createShaker } from '../fx/shaker.js';
import { createPeople } from '../motion/people.js';
import { createCats } from '../motion/cats.js';
import { createTrainRun } from '../motion/train.js';
import { createVending } from '../motion/vending.js';
import { commonTargets, createDoors } from '../motion/eggs.js';

// 把一个沙盘（src/places/ 里的描述）搭成能动的场景。同一时间只有一个沙盘在内存里，dispose() 拆掉
export function buildStage(place, { renderer, scene, camera, q, audio }) {
  const undress = dressMaterials(q, place), world = new THREE.Group(), { sfx } = audio; world.name = 'world';
  const run = createTrainRun(place.timetable), built = place.build(q, { sfx, run }), { base, fixed, loose = [], trees = [], train, moving = [] } = built;
  world.add(...fixed, ...loose, ...trees, train, ...moving);
  // 静止的 mesh 不用每帧重算矩阵；会动的东西都放在 Group 里，只动 Group
  const marks = [];
  world.traverse((o) => { o.updateMatrix(); o.matrixAutoUpdate = !o.isMesh; if (o.userData.marks) marks.push(...o.userData.marks); });
  scene.add(world);
  const unbake = bakeHeight(renderer, scene, world, fixed);

  const people = createPeople(place.walk, place.groundY), cats = createCats(place.cats, audio.meow), vending = createVending(place.vending, audio.clunk);
  const wires = marks.filter((m) => m.kind === 'wire'), sparks = createSparks(wires), shaker = createShaker(trees, place.leaves.kind, place.groundY), doors = createDoors(built.doors ?? [], sfx);
  world.add(people.group, cats.group, vending.mesh, sparks.mesh, shaker.mesh); run.dress(train);
  train.visible = true; // 先露面，好把它的着色器一起编译了，动起来之后由 run 决定

  let door = 0, doorWas = 0, knock = 0;
  const at = built.doorAt, live = { cats, people, vending, run, train };
  const targets = [
    ...commonTargets({ place, built, live, sfx, sparks, shaker, trees, marks, camera }), ...doors.targets, ...(built.eggs?.({ sfx, sparks, run }) ?? []),
    { name: 'shop', box: new THREE.Box3(new THREE.Vector3(at.x - 0.95, at.y, at.z - 0.35), new THREE.Vector3(at.x + 0.95, at.y + 2.4, at.z + 0.25)), act() { knock = knock > 0 ? 0 : 5; } },
  ];
  return {
    place, world, people, cats, vending, run, doors, targets, wires, curve: sparks.curve,
    shock(w, t, pos) { sparks.run(w, t); sfx.zap(pos); },
    // 倒影里不用画的东西：在镜面以下或贴着镜面
    unseen: [...(place.water ? built.unseen ?? [] : [base]), ...trees.map((t) => t.getObjectByName('fallen')).filter(Boolean)],
    update(dt, time, { rainy, snowy, night, pointed, wind }) {
      knock = Math.max(0, knock - dt);
      const want = people.update(dt, time, rainy) || (knock > 0 ? 1 : 0);
      if (want && !doorWas) audio.door(at); doorWas = want;
      door += (want - door) * Math.min(1, dt * 5); built.setDoor?.(door);
      cats.update(dt, time, rainy || snowy); run.update(dt, time); vending.update(dt, pointed); doors.update(dt); sparks.update(dt); shaker.update(dt); built.update?.(dt, time, { rainy: rainy || snowy, night, wind });
    },
    dispose() {
      scene.remove(world);
      const shared = new Set(Object.values(MAT));
      world.traverse((o) => { o.geometry?.dispose(); if (o.isInstancedMesh) o.dispose(); o.skeleton?.dispose(); if (o.material && !shared.has(o.material)) o.material.dispose(); });
      unbake(); undress();
    },
  };
}
