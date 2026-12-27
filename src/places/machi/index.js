import { SAKURA } from '../../core/palette.js';
import { HALF, KERB, ROAD, SHOP, HOUSE, DECK, VENDING, TREE, POLES, groundY } from './layout.js';
import { ART } from './art.js';
import { ground } from './ground.js';
import { buildBase } from '../../objects/base.js';
import { buildViaduct } from '../../objects/viaduct.js';
import { buildTrain } from '../../objects/train.js';
import { buildTree } from '../../objects/tree.js';
import { buildShop } from './shop.js';
import { buildHouse } from './house.js';
import { buildStreet } from './street.js';
import { buildPoles } from './poles.js';

// 日本街角：便利店、老屋喫茶、小巷、高架、樱花
const S = HALF * 2;
const BASE = {
  slabs: [[-HALF, -HALF, HALF, HALF, 0], [-HALF, -HALF, ROAD.sideX, ROAD.z0, KERB], [-HALF, ROAD.z1, HALF, HALF, KERB]],
  kerbs: [[-HALF, ROAD.z0, ROAD.sideX, ROAD.z0], [ROAD.sideX, -HALF, ROAD.sideX, ROAD.z0 + 0.08], [-HALF, ROAD.z1, HALF, ROAD.z1], [-HALF, 10.35, HALF, 10.35]],
  grass: [[-11.85, 10.5, 11.85, 11.9, KERB, 420]],
  // 人行道侧面在沙盘断面处露出来
  cut(b) {
    const h = KERB - 0.004;
    b.box('matte', 'concrete', ROAD.sideX + HALF, h, 0.05, (ROAD.sideX - HALF) / 2, 0, -HALF + 0.025); b.box('matte', 'concrete', 0.05, h, ROAD.z0 + HALF, -HALF + 0.025, 0, (ROAD.z0 - HALF) / 2);
    for (const s of [-1, 1]) b.box('matte', 'concrete', 0.05, h, HALF - ROAD.z1 - 0.05, s * (HALF - 0.025), 0, (HALF + ROAD.z1 - 0.05) / 2);
    b.box('matte', 'soil', S, h, 0.05, 0, 0, HALF - 0.025);
  },
};

export default {
  id: 'machi', label: '街角', title: '日本街角', plaque: ['箱庭町', '一丁目'],
  art: ART, ground, groundY, voice: 'eh', horn: 'tram',
  footprints: [SHOP, HOUSE],
  puddles: { areas: [[26, -11, 4.7, 10, 9], [9, 8.7, -7, 11.7, 4, 0.9]], at: [[1.5, 5.3, 1.9], [3.2, 5.6, 1.5], [-4.6, 5.4, 1.7], [10, 5.8, 1.8], [-2.3, 1.2, 0.8], [-2, -2.6, 0.9], [0.4, 3.6, 0.7]] },
  turf: [[-HALF, 10.35, HALF, HALF]],
  leaves: { kind: 'sakura', from: [TREE.x, 3, TREE.z], box: [4.6, 3.6], fall: ['sakuraA', 'sakuraC'] },
  lamps: [
    ['shop', 'lampWarm', 3.2, 2.0, 2.98, 9],
    ['street', 'lampWarm', POLES[1][0], 5.2, POLES[1][1] + 1.9, 14],
    ['street', 'lampWarm', POLES[2][0] + 1.3, 5.2, POLES[2][1] + 1.8, 14],
    ['small', 'lampCool', -5.3, 1.5, 3.3, 5.5],
    ['small', 'windowWarm', -8, 1.9, 2.7, 5, 0.8], ['small', 'lampRed', HOUSE.x1 + 0.9, 2.3, 0.3, 4.5, 0.32], ['street', 'lampCool', 3.6, 4.2, -7.9, 11, 0.4],
  ],
  vending: { machines: VENDING, drinks: ['blue', 'yellow', 'brandTeal', 'red', 'orange', 'white'] },
  solids: [[SHOP.x0, 0, SHOP.z0, SHOP.x1, SHOP.top, SHOP.z1], [HOUSE.x0, 0, HOUSE.z0, HOUSE.x1, 6.6, HOUSE.z1], [-12, DECK.under, DECK.z - DECK.half, 12, 6.8, DECK.z + DECK.half]],
  views: { shop: { az: 14, el: 13, d: 21, t: [1.6, 2.1, 2] }, close: { az: 24, el: 15, d: 10.5, t: [-4.4, 1.35, 2.4] } },
  cats: {
    spots: [
  [-3.95, KERB, 3.0, 0], [-1.5, KERB, 2.75, 0], [-0.4, KERB, 3.45, 0], [-5.35, KERB, 2.72, 1], [-7.2, KERB, 3.0, 0], [-4.75, 2.1, 2.02, 0], [-3.6, 0.63, 10.75, 0], [-2.1, KERB, 0.2, 0], [0.75, KERB, 2.75, 1], [4.0, KERB, 2.75, 1], [-9.6, KERB, 2.35, 1],
],
    cats: [{ fur: ['catGinger', 'catWhite', 'catPink', 'ink'], at: 0, dry: 8 }, { fur: ['catGrey', 'catWhite', 'catPink', 'ink'], at: 6, dry: 3 }],
  },
  walk: {
    nodes: {
  w: [-11.2, 3.6], w2: [-6.2, 3.55], m: [-2.2, 3.45], c: [5.2, 3.3], k: [6.3, 4.0], k2: [6.3, 9.75], v: [0.4, 9.85], v2: [-6, 9.85], v3: [10.8, 9.85],
  al: [-2.2, -1.8], al2: [-2.2, -5.6], bk: [3.4, -5.6], e: [7.58, 1.6], r: [7.58, -5.6], in: [5.2, 0.55], in2: [5.2, -0.2],
  s1: [1.55, 2.72], s2: [2.6, 2.7], s3: [3.7, 2.72], s4: [-9.05, 2.3], s5: [-3.6, -7.9], s6: [3.7, -7.9],
},
    edges: [['w', 'w2'], ['w2', 'm'], ['m', 'c'], ['c', 'k'], ['k', 'k2'], ['k2', 'v'], ['v', 'v2'], ['k2', 'v3'], ['m', 'al'], ['al', 'al2'], ['al2', 'bk'], ['bk', 'r'], ['r', 'e'], ['e', 'c'], ['c', 'in'], ['in', 'in2'],
  ['m', 's1'], ['s1', 'c'], ['c', 's2'], ['c', 's3'], ['w2', 's4'], ['w', 's4'], ['al2', 's5'], ['bk', 's6']],
    looks: [
  { coat: 'navy', pants: 'ink', hair: 'hairBlack', bag: 'timber', at: 'w2', h: 1.04 },
  { coat: 'yellow', pants: 'blueDeep', hair: 'hairBrown', bag: null, at: 'v', h: 0.74 },
  { coat: 'offWhite', pants: 'pink', hair: 'hairBlack', bag: 'cream', at: 'c', h: 0.97 },
  { coat: 'olive', pants: 'timber', hair: 'hairGrey', bag: null, at: 'al', h: 0.93 },
  { coat: 'redDeep', pants: 'rubber', hair: 'hairBrown', bag: 'brandTeal', at: 'e', h: 1.0 },
  { coat: 'brandTeal', pants: 'ink', hair: 'hairBlack', bag: null, clerk: true, h: 0.98 },
],
    clerk: [0.3, -0.25, Math.PI / 2], turned: { s5: 0.2, s6: 0.2 },
    door: (p) => Math.abs(p.x - 5.2) < 1.1 && p.z < 3.45 && p.z > 0.3 && p.node !== 's3',
  },
  build(q) {
    const base = buildBase(BASE), shop = buildShop(), house = buildHouse();
    return {
      base, fixed: [base, shop, house, buildViaduct(DECK), buildStreet()], loose: [buildPoles()],
      trees: [buildTree(q.trees, { x: TREE.x, z: TREE.z, colors: SAKURA }, { n: 620, kind: 'sakura', spots: [[-11.5, 6.2, 7.5, ROAD.z1], [-11.5, 2.85, 7.5, 4.45]], groundY })],
      train: buildTrain({ z: DECK.z, rail: DECK.rail, body: 'trainCream', stripe: 'trainStripe' }),
      setDoor: shop.userData.setDoor, doorAt: { x: SHOP.doorX, y: KERB, z: SHOP.z1 }, doors: house.userData.doors,
    };
  },
};
