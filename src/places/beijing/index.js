import { GINKGO } from '../../core/palette.js';
import { HALF, KERB, ROAD, COURT, GATE, STORE, RAIL, WALL, VENDING, TREES, POLES, groundY } from './layout.js';
import { ART } from './art.js';
import { ground } from './ground.js';
import { buildBase } from '../../objects/base.js';
import { buildTrain } from '../../objects/train.js';
import { buildTree } from '../../objects/tree.js';
import { buildCourtyard, buildStore } from './houses.js';
import { buildRailway, buildWall, buildPigeons } from './city.js';
import { createWallLife } from './eggs.js';
import { buildStreet, buildPoles } from './street.js';

// 北京：胡同、小卖部、城墙角楼、绿皮车、银杏、鸽群
const BASE = {
  slabs: [[-HALF, -HALF, HALF, HALF, 0], [-HALF, -HALF, HALF, ROAD.z0, KERB], [-HALF, ROAD.z1, HALF, HALF, KERB]],
  kerbs: [[-HALF, ROAD.z0, HALF, ROAD.z0], [-HALF, ROAD.z1, HALF, ROAD.z1]],
  grass: [[-11.8, -5.3, 11.8, -4.75, KERB, 170], [-7.95, 9.9, -6.4, 11.3, KERB, 30]],
  cut(b) { const h = KERB - 0.004; for (const [z0, z1] of [[-HALF, ROAD.z0], [ROAD.z1 + 0.05, HALF]]) b.box('matte', 'concrete', HALF * 2, h, z1 - z0 - 0.02, 0, 0, (z0 + z1) / 2); },
};
const S1 = 2.45;

export default {
  id: 'beijing', label: '北京', title: '北京胡同', plaque: ['北京', '胡同'],
  art: ART, ground, groundY, weather: 'snow', cat: 'laowu', voice: 'ng', horn: 'diesel',
  footprints: [STORE, COURT, GATE, { x0: -HALF, x1: HALF, z0: WALL.z0, z1: WALL.z1 }],
  puddles: { areas: [[26, -11, 4.7, 11, 8.6]], at: [[1.5, 5.3, 1.9], [-4.6, 5.4, 1.7], [9.0, 6.4, 1.8], [-2.6, 0.2, 0.9], [0.4, 3.4, 0.7]] },
  turf: [[-HALF, RAIL.z + RAIL.half + 0.1, HALF, STORE.z0 - 0.6]],
  leaves: { kind: 'ginkgo', from: [TREES[0].x, 3, TREES[0].z], box: [4.8, 3], fall: ['ginkgoB', 'ginkgoC'] },
  steam: [[9.4, KERB + 1.5, 3.3, 0.9]],
  lamps: [
    ['shop', 'lampWarm', 2.0, 2.0, 2.9, 9],
    ['street', 'lampWarm', POLES[1][0], 4.0, 5.4, 14],
    ['street', 'lampWarm', POLES[2][0] + 1.0, 4.0, 5.2, 14],
    ['small', 'lampCool', 6.95, 1.5, 2.3, 5.5],
    ['small', 'lampRed', -5.3, 3.0, 2.0, 6, 1.0], ['street', 'lampWarm', 5.6, 5.6, -8.4, 9, 0.55], ['small', 'windowWarm', -9, 1.9, 2.3, 5, 0.7],
  ],
  vending: { machines: VENDING, drinks: ['orange', 'haw', 'yellow', 'white', 'beamGreen', 'mint'] },
  solids: [[STORE.x0, 0, STORE.z0, STORE.x1, 4.4, STORE.z1], [COURT.x0, 0, COURT.z0, GATE.x1, 4.4, COURT.z1], [-12, 0, -8.6, 12, RAIL.top + 0.6, -5.5]],
  views: { full: { az: 33, el: 24, d: 48, t: [0, 2.2, 0.1] }, shop: { az: 15, el: 13, d: 20.5, t: [2.4, 1.9, 1.6] }, close: { az: 20, el: 14, d: 11, t: [-5.2, 1.8, 1.8] } },
  sounds: { pigeons: 1, bells: 0.7 }, timetable: { every: 30 },
  cats: {
    spots: [[-3.3, KERB, 2.8, 0], [-5.9, KERB, 2.6, 0], [-0.9, KERB, 3.5, 0], [-5.3, KERB + 0.3, 1.1, 1], [-7.7, KERB, 2.1, 0], [6.35, KERB + 1.91, 0.9, 0], [3.4, KERB, S1, 1], [-3.4, KERB + 0.64, 10.45, 0], [-2.9, KERB, 0.2, 0], [1.6, KERB, 3.6, 0], [4.9, KERB, 2.1, 1]],
    cats: [{ fur: ['catGinger', 'catWhite', 'catPink', 'ink'], at: 0, dry: 3 }, { fur: ['catGrey', 'catWhite', 'catPink', 'ink'], at: 1, dry: 10 }],
  },
  walk: {
    nodes: {
      w: [-11.2, 3.75], w2: [-5.4, 3.5], m: [-3.0, 3.3], c: [STORE.doorX, 3.5], e: [8.0, 3.0], k: [9.1, 4.2], k2: [9.1, 9.3], v: [0.6, 9.85], v2: [-9.8, 9.7], v3: [11.2, 10.2],
      al: [-2.9, -0.6], al2: [-2.9, -4.7], a0: [-6, -4.7], a1: [2.0, -4.7], bk: [6.8, -4.7], e2: [8.75, 0.6], in: [STORE.doorX, 0.6], in2: [STORE.doorX - 0.35, -0.4],
      s1: [1.9, S1], s2: [2.7, S1], s3: [-5.0, 1.85], s4: [5.0, S1], s5: [-6.0, -6.6], s6: [2.0, -6.6],
    },
    edges: [['w', 'w2'], ['w2', 'm'], ['m', 'c'], ['c', 'e'], ['e', 'k'], ['k', 'k2'], ['k2', 'v'], ['v', 'v2'], ['k2', 'v3'], ['m', 'al'], ['al', 'al2'], ['al2', 'a0'], ['al2', 'a1'], ['a1', 'bk'], ['bk', 'e2'], ['e2', 'e'], ['c', 'in'], ['in', 'in2'], ['c', 's1'], ['c', 's2'], ['w2', 's3'], ['c', 's4'], ['a0', 's5'], ['a1', 's6']],
    looks: [
      { coat: 'navy', pants: 'ink', hair: 'hairGrey', bag: null, at: 'w2', h: 1.0 },
      { coat: 'haw', pants: 'blueDeep', hair: 'hairBlack', bag: null, at: 'v', h: 0.74 },
      { coat: 'cream', pants: 'timber', hair: 'hairBlack', bag: 'haw', at: 'c', h: 0.97 },
      { coat: 'beamGreen', pants: 'ink', hair: 'hairGrey', bag: 'straw', at: 'al', h: 0.93 },
      { coat: 'offWhite', pants: 'rubber', hair: 'hairBrown', bag: 'beamBlue', at: 'k2', h: 1.03 },
      { coat: 'beamBlue', pants: 'ink', hair: 'hairBlack', bag: null, clerk: true, h: 0.98 },
    ],
    clerk: [STORE.doorX + 0.35, -1.7, -Math.PI / 2],
    turned: { s5: Math.PI, s6: Math.PI },
    door: (p) => Math.abs(p.x - STORE.doorX) < 1.05 && p.z < 3.3 && p.z > 0 && !/^s/.test(p.node),
  },
  build(q, { run }) {
    const base = buildBase(BASE), shop = buildStore(), court = buildCourtyard(), pigeons = buildPigeons(), life = createWallLife(run);
    return {
      base, fixed: [base, shop, court, buildRailway(), buildWall(), buildStreet()], loose: [buildPoles()],
      trees: [buildTree(q.trees, { ...TREES[0], s: 1.12, seed: 41, bark: 'bark', colors: GINKGO, count: 3000, up: 0.25 }, { n: 800, kind: 'ginkgo', groundY, spots: [[-11.5, 6.4, 5, ROAD.z1], [-11.5, 2.7, 6, 4.3], [-11.5, 9, 4, 11.9]] }), buildTree(q.trees, { ...TREES[1], s: 0.66, seed: 9, colors: ['leaf', 'planeC', 'leafDark', 'ginkgoD'], count: 750 }, null)],
      train: buildTrain({ z: RAIL.z, rail: RAIL.rail, body: 'trainGreen', stripe: 'trainYellow', door: 'trainGreen', roof: 'tileGrey', panto: false }),
      moving: [pigeons.group, ...life.groups], setDoor: shop.userData.setDoor, doorAt: { x: STORE.doorX, y: KERB, z: STORE.z1 }, doors: [...court.userData.doors, life.window], eggs: life.eggs, treeEgg: life.treeEgg,
      update(dt, time, { rainy, night }) { pigeons.update(dt, time, rainy || night); life.update(dt, time); },
    };
  },
};
