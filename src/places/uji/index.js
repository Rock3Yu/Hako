import { MAPLE } from '../../core/palette.js';
import { HALF, BANK, SOUTH, RIVER, TEA, SWEETS, BRIDGE, TERRACE, RAIL, VENDING, MAPLES, POLES, groundY } from './layout.js';
import { ART } from './art.js';
import { ground } from './ground.js';
import { buildBase } from '../../objects/base.js';
import { buildTrain } from '../../objects/train.js';
import { buildTree } from '../../objects/tree.js';
import { buildTeaShop, buildSweets } from './houses.js';
import { buildWater, buildBridge } from './river.js';
import { createRiverLife } from './eggs.js';
import { buildHill, buildFans, buildBamboo } from './hill.js';
import { buildStreet, buildPoles } from './street.js';

// 宇治：茶舗、朱桥、宇治川、茶田和红叶
const BLOCKS = [[TERRACE[0][0], RIVER.z0 - 0.1, BANK], ...TERRACE.map(([z, y], i) => [i + 1 < TERRACE.length ? TERRACE[i + 1][0] : RAIL.z0, z, y]), [-HALF, RAIL.z0, RAIL.top], [RIVER.z1 + 0.1, HALF, SOUTH]]; // [后沿 z, 前沿 z, 高]
const BASE = {
  slabs: BLOCKS.map(([z0, z1, y]) => [-HALF, z0, HALF, z1, y]),
  grass: [[-11.85, 10.5, 5.6, 11.9, SOUTH, 330], [6.0, -4.7, 8.7, 0.7, BANK, 110], [10.8, -4.7, 11.9, 1.4, BANK, 60], [-11.8, -11.9, 11.8, -11.0, RAIL.top, 120]],
  // 每一级台地都是一整块土，断面处露出土色和一层石头
  cut(b) { for (const [z0, z1, y] of BLOCKS) { b.box('matte', 'soil', HALF * 2, y - 0.16, z1 - z0, 0, 0, (z0 + z1) / 2); b.box('matte', 'soilDark', HALF * 2 - 0.02, 0.146, z1 - z0 - 0.02, 0, y - 0.16, (z0 + z1) / 2); } },
};
const S1 = 2.45;

export default {
  id: 'uji', label: '宇治', title: '京都宇治', plaque: ['京都', '宇治'],
  art: ART, ground, groundY, water: true, voice: 'eh', horn: 'local',
  footprints: [TEA, SWEETS],
  puddles: { areas: [[16, -11, 2.2, 11, 4]], at: [[-2.6, 1.0, 0.8]] },
  turf: [[-HALF, RIVER.z1, 5.8, HALF], [-HALF, -HALF, HALF, TERRACE[0][0]], [5.95, TERRACE[0][0], 8.9, 0.9]],
  leaves: { kind: 'maple', from: [MAPLES[0].x, 3.2, MAPLES[0].z], box: [4.6, 2.6], fall: ['mapleA', 'mapleC'] },
  steam: [[5.45, BANK + 1.05, 2.45, 0.75]],
  lamps: [
    ['shop', 'lampWarm', 2.2, BANK + 1.9, 2.6, 9],
    ['street', 'lampWarm', POLES[1][0], BANK + 4.0, 2.3, 13],
    ['street', 'lampWarm', POLES[2][0] + 1.0, BANK + 4.0, 3.2, 14],
    ['small', 'lampCool', -5.0, BANK + 1.4, 3.1, 5.5],
    ['small', 'windowWarm', -8, BANK + 1.8, 2.5, 6], ['small', 'lampRed', BRIDGE.x, 3.2, 7.2, 6, 0.8], ['small', 'lampWarm', 9.8, BANK + 1.4, 0, 6, 0.8],
  ],
  vending: { machines: VENDING, drinks: ['matcha', 'teaLeaf', 'cream', 'matchaDeep', 'orange', 'white'] },
  solids: [[TEA.x0, 0, TEA.z0, TEA.x1, 6.5, TEA.z1], [SWEETS.x0, 0, SWEETS.z0, SWEETS.x1, 4.6, SWEETS.z1], [-12, 0, -12, 12, RAIL.top, RAIL.z0]],
  views: { shop: { az: 16, el: 13, d: 21, t: [2.2, 2.6, 2.2] }, close: { az: 26, el: 15, d: 11, t: [-4.8, 1.95, 2.2] } },
  sounds: { water: 0.5 },
  cats: {
    spots: [[-3.4, BANK, 3.1, 0], [-6.4, BANK, 2.9, 0], [3.2, BANK, 3.4, 0], [-2.6, BANK, 0.4, 0], [-9.0, BANK + 0.47, 2.95, 1], [1.4, BANK, S1, 1], [0.2, BANK, 3.5, 0], [-4.45, BANK + 1.96, 1.85, 0], [-3.4, SOUTH + 0.49, 11.2, 0], [-8.0, BANK, 2.2, 1], [8.3, BANK, 2.3, 0]],
    cats: [{ fur: ['catWhite', 'catWhite', 'catPink', 'ink'], at: 0, dry: 5 }, { fur: ['catGinger', 'catWhite', 'catPink', 'ink'], at: 4, dry: 4 }],
  },
  walk: {
    nodes: {
      w: [-11.3, 3.4], w2: [-6.4, 3.5], m: [-2.7, 3.2], c: [TEA.doorX, 3.45], k: [BRIDGE.x, 2.9], b1: [BRIDGE.x, 7.2], b2: [BRIDGE.x, 11.35], v: [1.0, 11.0], v2: [11.0, 11.0],
      al: [-2.6, -0.8], al2: [-2.6, -4.3], t1: [9.8, 2.6], t2: [9.8, -2.2], in: [TEA.doorX - 0.1, 0.5], in2: [TEA.doorX - 0.6, -0.5],
      s1: [-0.6, S1], s2: [0.9, S1], s3: [2.3, S1], s4: [-7.6, 2.05], s5: [-10.2, 2.1], s6: [3.35, S1],
    },
    edges: [['w', 'w2'], ['w2', 'm'], ['m', 'c'], ['c', 'k'], ['k', 'b1'], ['b1', 'b2'], ['b2', 'v'], ['b2', 'v2'], ['m', 'al'], ['al', 'al2'], ['k', 't1'], ['t1', 't2'], ['c', 'in'], ['in', 'in2'], ['m', 's1'], ['m', 's2'], ['c', 's2'], ['c', 's3'], ['c', 's6'], ['w2', 's4'], ['w', 's5']],
    looks: [
      { coat: 'mapleC', pants: 'mapleC', hair: 'hairBlack', bag: 'cream', at: 'b1', h: 0.96 },
      { coat: 'navy', pants: 'navy', hair: 'hairBlack', bag: null, at: 'm', h: 1.04 },
      { coat: 'lilac', pants: 'lilac', hair: 'hairGrey', bag: 'timber', at: 'w2', h: 0.92 },
      { coat: 'matchaPale', pants: 'timber', hair: 'hairBrown', bag: 'matchaDeep', at: 't1', h: 1.0 },
      { coat: 'yellow', pants: 'blueDeep', hair: 'hairBrown', bag: null, at: 'v', h: 0.74 },
      { coat: 'matchaDeep', pants: 'ink', hair: 'hairBlack', bag: null, clerk: true, h: 0.98 },
    ],
    clerk: [TEA.doorX + 1.2, -1.4, -Math.PI / 2],
    door: (p) => Math.abs(p.x - TEA.doorX) < 1.1 && p.z < 3.3 && p.z > 0 && p.node !== 's3' && p.node !== 's6',
  },
  build(q) {
    const base = buildBase(BASE), shop = buildTeaShop(), sweets = buildSweets(), river = createRiverLife(), water = buildWater(), fans = buildFans(), hill = buildHill(), bamboo = buildBamboo(q.trees);
    const fallen = { n: 700, kind: 'maple', groundY: (x, z) => (Math.abs(x - BRIDGE.x) < 1.3 && z < 11.1 && z > 3 ? null : z > RIVER.z0 - 0.2 && z < RIVER.z1 + 0.2 ? (z > RIVER.z0 + 0.4 && z < RIVER.z1 - 0.2 ? RIVER.y : null) : groundY(x, z)), spots: [[-11.5, 6.5, 4, 10.2], [-11.5, 10.6, 5, 11.9], [-11, 2.6, 6, 3.9]] };
    return {
      base, fixed: [base, shop, sweets, buildBridge(), hill, buildStreet(), water], loose: [buildPoles(), bamboo], unseen: [water, hill, bamboo], // 茶田和竹林在倒影里本来就被房子挡住
      trees: [buildTree(q.trees, { ...MAPLES[0], y: SOUTH, s: 1.02, seed: 77, colors: MAPLE, count: 3000 }, fallen), buildTree(q.trees, { ...MAPLES[1], y: BANK, s: 0.72, seed: 12, colors: ['mapleC', 'ginkgoC', 'mapleB', 'mapleC'], count: 1500 }, null)],
      train: buildTrain({ z: RAIL.z, rail: RAIL.rail, body: 'trainMossPale', stripe: 'trainMoss', roof: 'metal' }),
      moving: [river.boat, river.ducks, ...fans], setDoor: shop.userData.setDoor, doorAt: { x: TEA.doorX, y: BANK, z: TEA.z1 }, doors: sweets.userData.doors, eggs: river.eggs,
      update(dt, time, { wind }) {
        river.update(dt, time);
        for (const f of fans) f.rotation.z -= dt * f.userData.speed * (0.4 + wind);
      },
    };
  },
};
