import { PLANE } from '../../core/palette.js';
import { HALF, KERB, ROAD, LANE, CORNER, DECK, VENDING, TREES, POLES, groundY } from './layout.js';
import { ART } from './art.js';
import { ground } from './ground.js';
import { buildBase } from '../../objects/base.js';
import { buildViaduct } from '../../objects/viaduct.js';
import { buildTrain } from '../../objects/train.js';
import { buildTree } from '../../objects/tree.js';
import { buildLane, buildCorner } from './houses.js';
import { createTowerShow } from './eggs.js';
import { buildSkyline } from './city.js';
import { buildStreet, buildPoles } from './street.js';

// 上海：石库门弄堂、转角老公寓、梧桐、高架轨交、天际线
const S = HALF * 2;
const BASE = {
  slabs: [[-HALF, -HALF, HALF, HALF, 0], [-HALF, -HALF, ROAD.sideX, ROAD.z0, KERB], [-HALF, ROAD.z1, HALF, HALF, KERB]],
  kerbs: [[-HALF, ROAD.z0, ROAD.sideX, ROAD.z0], [ROAD.sideX, -HALF, ROAD.sideX, ROAD.z0 + 0.08], [-HALF, ROAD.z1, HALF, ROAD.z1]],
  grass: [[-11.85, 11.3, 4.4, 11.9, KERB, 110]],
  cut(b) {
    const h = KERB - 0.004;
    b.box('matte', 'concrete', ROAD.sideX + HALF, h, 0.05, (ROAD.sideX - HALF) / 2, 0, -HALF + 0.025); b.box('matte', 'concrete', 0.05, h, ROAD.z0 + HALF, -HALF + 0.025, 0, (ROAD.z0 - HALF) / 2);
    for (const s of [-1, 1]) b.box('matte', 'concrete', 0.05, h, HALF - ROAD.z1 - 0.05, s * (HALF - 0.025), 0, (HALF + ROAD.z1 - 0.05) / 2);
    b.box('matte', 'concrete', S, h, 0.05, 0, 0, HALF - 0.025);
  },
};
const S1 = 2.5;

export default {
  id: 'shanghai', label: '上海', title: '上海弄堂', plaque: ['上海', '弄堂'],
  art: ART, ground, groundY, cat: 'laowu', voice: 'ng', horn: 'metro',
  footprints: [LANE, CORNER],
  puddles: { areas: [[26, -11, 4.8, 10, 9], [9, 8.7, -7, 11.7, 4, 0.9]], at: [[1.5, 5.4, 1.9], [-4.6, 5.5, 1.8], [9.9, 5.8, 1.8], [-2.8, -0.8, 0.8], [2.6, 3.7, 0.7]] },
  turf: [[-HALF, 11.2, 4.5, HALF]],
  leaves: { kind: 'plane', from: [TREES[0].x, 3.4, TREES[0].z], box: [4.6, 3], fall: ['planeB', 'planeC'] },
  steam: [[0.0, KERB + 1.1, CORNER.z1 + 0.95, 0.8]],
  lamps: [
    ['shop', 'lampWarm', 2.2, 2.0, 3.3, 9],
    ['street', 'lampWarm', POLES[1][0], 4.4, 5.5, 14],
    ['street', 'lampWarm', POLES[2][0] + 0.9, 4.4, 5.4, 14],
    ['small', 'lampCool', -5.35, 1.5, 3.1, 5.5],
    ['small', 'lampRed', -1.4, 4.9, 3.1, 5, 0.7], ['small', 'windowWarm', -2.8, 2.3, -1.6, 6, 0.9], ['street', 'lampCool', 3.6, 3.6, -7.5, 11, 0.4],
  ],
  vending: { machines: VENDING, drinks: ['metroBlue', 'mint', 'orange', 'white', 'decoDeep', 'cream'] },
  solids: [[LANE.x0, 0, LANE.z0, LANE.x1, 6.9, LANE.z1], [CORNER.x0, 0, CORNER.z0, CORNER.x1, CORNER.top, CORNER.z1], [-12, DECK.under, DECK.z - DECK.half, 12, DECK.top + 0.8, DECK.z + DECK.half]],
  views: { full: { az: 33, el: 23, d: 50, t: [0, 2.7, 0] }, shop: { az: 17, el: 13, d: 21, t: [2.6, 2.3, 1.8] }, close: { az: 20, el: 13, d: 11.5, t: [-4.4, 1.9, 1.8] } },
  sounds: { bells: 1 }, timetable: { every: 24 },
  cats: {
    spots: [[-3.9, KERB, 2.6, 0], [-1.6, KERB, 3.1, 0], [-8.35, KERB, 2.3, 0], [-2.7, KERB, 0.0, 0], [-4.75, KERB + 1.91, 1.72, 0], [2.3, KERB, S1, 1], [5.0, KERB, S1, 1], [-3.4, KERB + 0.47, 10.6, 0], [-1.1, KERB, 2.75, 1], [-9.55, KERB + 0.12, 1.45, 0]],
    cats: [{ fur: ['catGinger', 'catWhite', 'catPink', 'ink'], at: 0, dry: 8 }, { fur: ['catGrey', 'catWhite', 'catPink', 'ink'], at: 1, dry: 5 }],
  },
  walk: {
    nodes: {
      w: [-11.2, 2.3], w2: [-6.2, 3.4], m: [-2.8, 3.3], c: [CORNER.doorX, 3.6], k: [6.2, 4.2], k2: [6.2, 9.75], v: [0.6, 9.8], v2: [-10, 9.8], v3: [10.9, 9.65],
      al: [-2.8, -0.9], al2: [-2.8, -4.8], bk: [3.2, -4.8], r: [7.55, -4.6], e: [7.55, 1.9], in: [CORNER.doorX, 0.9], in2: [CORNER.doorX - 0.1, -0.6],
      s1: [1.9, S1], s2: [2.75, S1], s3: [5.4, S1], s4: [-0.7, S1], s5: [-3.6, -7.3], s6: [3.2, -7.3],
    },
    edges: [['w', 'w2'], ['w2', 'm'], ['m', 'c'], ['c', 'k'], ['k', 'k2'], ['k2', 'v'], ['v', 'v2'], ['k2', 'v3'], ['m', 'al'], ['al', 'al2'], ['al2', 'bk'], ['bk', 'r'], ['r', 'e'], ['e', 'k'], ['c', 'in'], ['in', 'in2'], ['c', 's1'], ['c', 's2'], ['c', 's3'], ['m', 's4'], ['al2', 's5'], ['bk', 's6']],
    looks: [
      { coat: 'shutter', pants: 'ink', hair: 'hairBlack', bag: 'timber', at: 'w2', h: 1.02 },
      { coat: 'yellow', pants: 'metroBlue', hair: 'hairBlack', bag: 'haw', at: 'v', h: 0.74 },
      { coat: 'pink', pants: 'cream', hair: 'hairBrown', bag: 'offWhite', at: 'c', h: 0.97 },
      { coat: 'offWhite', pants: 'navy', hair: 'hairGrey', bag: null, at: 'al', h: 0.93 },
      { coat: 'metroBlue', pants: 'rubber', hair: 'hairBrown', bag: 'ink', at: 'e', h: 1.03 },
      { coat: 'white', pants: 'ink', hair: 'hairBlack', bag: null, clerk: true, h: 0.98 },
    ],
    clerk: [4.9, -2.5, 0], turned: { s5: 0.2, s6: 0.2 },
    door: (p) => Math.abs(p.x - CORNER.doorX) < 1.05 && p.z < 3.75 && p.z > 0.4 && !/^s/.test(p.node),
  },
  build(q) {
    const base = buildBase(BASE), shop = buildCorner(), lane = buildLane(), tower = createTowerShow();
    return {
      base, fixed: [base, shop, lane, buildViaduct({ ...DECK, trim: 'metroWhite', extras: false }), buildSkyline(), buildStreet()], loose: [buildPoles()],
      trees: [buildTree(q.trees, { ...TREES[0], s: 1.1, seed: 17, bark: 'barkPlane', colors: PLANE, count: 2300, up: 0.15 }, { n: 260, kind: 'plane', groundY, spots: [[-11.5, 6.4, 4, ROAD.z1], [-11.5, 9.4, 2, 11.9]] }), buildTree(q.trees, { ...TREES[1], s: 0.72, seed: 5, bark: 'barkPlane', colors: PLANE, count: 1000 }, null)],
      train: buildTrain({ z: DECK.z, rail: DECK.rail, body: 'metroWhite', stripe: 'metroBlue', roof: 'metal' }),
      setDoor: shop.userData.setDoor, moving: [tower.group], doorAt: { x: CORNER.doorX, y: KERB, z: CORNER.z1 }, doors: lane.userData.doors, eggs: tower.eggs,
      update(dt, time) { tower.update(dt, time); },
    };
  },
};
