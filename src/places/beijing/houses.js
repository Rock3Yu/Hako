import { COURT, GATE, STORE, KERB as F, rng } from './layout.js';
import { Batch } from '../../core/batch.js';
import { gableRoof } from '../../objects/roof.js';
import { glassFront, createGoods, slidingDoors } from '../../objects/store.js';
import { hingedDoor } from '../../objects/doors.js';
import { lantern, plant, flagPole, crate } from '../../objects/props.js';

const ROOF = { tile: 'tileGrey', dark: 'tileGreyDark', under: 'timberDark', gap: 0.25, r: 0.055 }, SNACKS = ['haw', 'orange', 'yellow', 'white', 'mint', 'blue', 'cream', 'pink', 'gold', 'beamGreen', 'terracotta'];

// 砖墙：整块灰墙加几道错缝，近看有砖的样子
function brickWall(b, x0, x1, y0, y1, z, face = 1) {
  for (let y = y0 + 0.22, k = 0; y < y1; y += 0.22, k++) b.box('matte', 'brickDark', x1 - x0, 0.012, 0.012, (x0 + x1) / 2, y, z + face * 0.002);
  for (let y = y0, k = 0; y < y1 - 0.1; y += 0.22, k++) for (let x = x0 + 0.24 + (k % 2) * 0.24; x < x1 - 0.05; x += 0.48) b.box('matte', 'brickDark', 0.012, Math.min(0.21, y1 - y), 0.01, x, y + 0.006, z + face * 0.0015);
}
const brickSide = (b, z0, z1, y0, y1, x, face) => b.at(x, 0, 0, (face * Math.PI) / 2, () => brickWall(b, face > 0 ? -z1 : z0, face > 0 ? -z0 : z1, y0, y1, 0));
// 花脊：两头翘起的正脊
const ridgeTips = (b, x0, x1, y, z) => { for (const [x, s] of [[x0, -1], [x1, 1]]) { b.box('matte', 'tileGreyDark', 0.5, 0.12, 0.2, x - s * 0.1, y + 0.3, z, { rz: s * 0.35 }); b.box('matte', 'tileGreyDark', 0.3, 0.1, 0.16, x + s * 0.2, y + 0.47, z, { rz: s * 0.75 }); } };

// 四合院临街的一面：倒座房和大门
export function buildCourtyard() {
  const b = new Batch(), r = rng(9);
  { const { x0, x1, z0, z1, eave, ridge } = COURT, w = x1 - x0, d = z1 - z0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
    b.box('matte', 'stone', w + 0.1, 0.42, d + 0.1, cx, F, cz); b.box('matte', 'brick', w, eave - F, d, cx, F, cz);
    brickWall(b, x0, x1, F + 0.42, eave - 0.3, z1); brickWall(b, x0, x1, F + 0.42, eave - 0.3, z0, -1); brickSide(b, z0, z1, F + 0.42, eave, x0, -1);
    b.box('matte', 'brickLight', w + 0.04, 0.2, 0.14, cx, eave - 0.3, z1 + 0.03); b.box('matte', 'brickDark', w + 0.06, 0.08, 0.2, cx, eave - 0.12, z1 + 0.05);
    gableRoof(b, { x0, x1, z0, z1, eave, ridge, over: 0.5, side: 0.22, rows: 8, wall: 'brick', style: ROOF }); ridgeTips(b, x0 - 0.3, x1 + 0.2, ridge, cz);
    for (const x of [-10.1, -7.9]) { b.box('matte', 'stoneLight', 1.24, 0.08, 0.16, x, F + 1.52, z1 + 0.05); b.box('matte', 'timberDark', 1.1, 0.92, 0.08, x, F + 1.6, z1 + 0.02); b.decal('window', 'hutongWin', 1.0, 0.82, x, F + 2.06, z1 + 0.066); }
    for (const x of [-10, -8]) { b.box('matte', 'timberDark', 1.3, 1.3, 0.08, x, F + 1.0, z0 - 0.02); b.decal('window', 'lattice2', 1.0, 1.24, x, F + 1.65, z0 - 0.066, { ry: Math.PI }); }
    b.box('matte', 'timberDark', 0.08, 0.92, 1.1, x0 - 0.02, F + 1.6, -1.2); b.decal('window', 'hutongWin', 1.0, 0.82, x0 - 0.066, F + 2.06, -1.2, { ry: -Math.PI / 2 });
    b.decal('poster', 'sheet', 0.75, 0.4, -7.05, F + 2.4, z1 + 0.012); b.box('metal', 'metalDark', 0.36, 0.5, 0.16, -9.0, F + 1.5, z1 + 0.08); b.strut('metal', 'metalDark', [-9.0, F + 2.0, z1 + 0.06], [-9.0, eave - 0.3, z1 + 0.06], 0.02);
    // 门前台阶边的自行车位、花盆、石墩
    plant(b, r, -10.75, 1.6, 1.05, 'terracotta', 'bush'); plant(b, r, -9.0, 1.58, 0.85, 'brickDark', 'spike'); }
  { const { x0, x1, z0, z1, eave, ridge } = GATE, w = x1 - x0, d = z1 - z0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, zd = z1 - 0.75;
    b.box('matte', 'stoneLight', w + 0.03, 0.3, d + 0.03, cx, F, cz); b.box('matte', 'stoneLight', 1.9, 0.15, 0.34, cx, F, z1 + 0.18); b.box('matte', 'stone', 1.5, 0.3, 0.1, cx, F - 0.012, z1 + 0.02);
    for (const s of [-1, 1]) { const x = s > 0 ? x1 - 0.22 : x0 + 0.22; b.box('matte', 'brick', 0.44, eave - F, d, x, F, cz); b.box('matte', 'brickLight', 0.5, 0.5, 0.26, x, eave - 0.62, z1 + 0.02, { r: 0.02 }); b.box('matte', 'stone', 0.48, 0.55, 0.5, x, F, z1 - 0.2); }
    b.box('matte', 'brick', w - 0.88, eave - F - 0.32, d - 2.3, cx, F + 0.3, z0 + (d - 2.3) / 2); b.box('matte', 'brick', w - 0.88, eave - F - 3.09, 1.2, cx, F + 3.05, z1 - 1.7);
    // 门里：影壁上一个福字，脚下两盆花
    b.box('matte', 'plaster', 1.5, 1.85, 0.06, cx, F + 0.42, z1 - 2.27); b.box('matte', 'tileGreyDark', 1.7, 0.1, 0.16, cx, F + 2.27, z1 - 2.24); b.decal('sign', 'tuan', 0.72, 0.72, cx, F + 1.5, z1 - 2.232, { rz: Math.PI / 4 }); for (const s of [-1, 1]) plant(b, r, cx + s * 0.5, z1 - 2.0, 0.8, 'beamBlue', 'bush', F + 0.3);
    brickSide(b, z0, z1, F + 0.4, eave, x1, 1);
    gableRoof(b, { x0, x1, z0, z1, eave, ridge, over: 0.55, side: 0.14, rows: 8, wall: 'brick', style: ROOF }); ridgeTips(b, x0 - 0.22, x1 + 0.22, ridge, cz);
    // 彩画梁、匾、朱门、门钉、门环
    b.box('matte', 'beamGreen', w - 0.88, 0.4, 0.14, cx, eave - 0.55, z1 - 0.14); b.decal('poster', 'beam', w - 0.9, 0.34, cx, eave - 0.35, z1 - 0.064); b.box('matte', 'palaceRedDeep', w - 0.88, 0.12, 0.12, cx, eave - 0.72, z1 - 0.14);
    for (const s of [-1, 1]) b.box('matte', 'palaceRedDeep', 0.17, 2.75, 0.1, cx + s * 0.885, F + 0.3, zd - 0.1); b.box('matte', 'palaceRedDeep', 1.6, 0.51, 0.1, cx, F + 2.54, zd - 0.1); b.box('matte', 'palaceRedDeep', 1.6, 0.11, 0.12, cx, F + 0.3, zd - 0.02); b.box('gloss', 'gateBlack', 1.0, 0.32, 0.06, cx, F + 2.62, zd + 0.02); b.decal('poster', 'gateBoard', 0.94, 0.28, cx, F + 2.78, zd + 0.056);
    for (const s of [-1, 1]) {
      b.decal('poster', s < 0 ? 'coupletB' : 'coupletA', 0.26, 1.43, cx + s * 1.18, F + 1.55, z1 + 0.012);
      // 门墩石鼓、门口的灯笼
      b.at(cx + s * 0.72, F + 0.3, zd + 0.3, 0, () => { b.box('matte', 'stone', 0.24, 0.24, 0.5, 0, 0, 0, { r: 0.02 }); b.cyl('matte', 'stoneLight', 0.24, 0.24, 0.17, 0, 0.36, 0.06, { rz: Math.PI / 2, seg: 18 }); b.cyl('matte', 'stoneDark', 0.13, 0.13, 0.19, 0, 0.35, 0.06, { rz: Math.PI / 2, seg: 12 }); });
      lantern(b, cx + s * 0.92, eave - 1.0, z1 + 0.28, { r: 0.22, tall: 0.95, cap: 'gold' }); b.strut('matte', 'gold', [cx + s * 0.92, eave - 1.22, z1 + 0.28], [cx + s * 0.92, eave - 1.45, z1 + 0.28], 0.025); b.strut('matte', 'ink', [cx + s * 0.92, eave - 0.8, z1 + 0.28], [cx + s * 0.92, eave - 0.1, z1 + 0.28], 0.01, 4);
    }
    b.box('matte', 'timber', 1.0, 2.0, 0.08, cx, F + 0.3, z0 - 0.03); }
  // 朱门：点一下朝里打开
  const cx = (GATE.x0 + GATE.x1) / 2, zd = GATE.z1 - 0.75, door = hingedDoor(cx, F + 0.42, zd, 0.785, (p, s) => {
    p.box('gloss', 'palaceRed', 0.775, 2.1, 0.08, -s * 0.39, 0, 0); for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) p.ball('metal', 'gold', 0.028, -s * (0.655 - j * 0.18), 0.53 + i * 0.34, 0.045, { seg: 7, seg2: 5 });
    p.cyl('metal', 'gold', 0.075, 0.075, 0.03, -s * 0.655, 0.86, 0.055, { rx: Math.PI / 2, seg: 12 }); p.torus('metal', 'gold', 0.07, 0.013, -s * 0.655, 0.78, 0.085, { seg: 14 });
  }, { swing: -1.42 }), group = b.build('house'); group.add(door.group);
  group.userData.doors = [{ box: [cx - 0.85, F, zd - 0.2, cx + 0.85, F + 2.6, GATE.z1 + 0.1], set: door.set, sound: 'creak' }];
  return group;
}

// 胡同口小卖部
export function buildStore() {
  const { x0, x1, z0, z1, eave, ridge, doorX } = STORE, b = new Batch(), w = x1 - x0, d = z1 - z0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, top = 2.75;
  b.box('matte', 'stone', w + 0.08, 0.14, d + 0.06, cx, F, cz);
  b.box('matte', 'brick', w, eave - F - 0.14, 0.2, cx, F + 0.14, z0 + 0.1); for (const s of [-1, 1]) b.box('matte', 'brick', 0.2, eave - F - 0.14, d - 0.2, s > 0 ? x1 - 0.1 : x0 + 0.1, F + 0.14, cz + 0.1);
  b.box('matte', 'brick', w, eave - top, 0.24, cx, top, z1 - 0.12); b.box('matte', 'brick', 0.5, top - F - 0.14, 0.3, x0 + 0.25, F + 0.14, z1 - 0.15); b.box('matte', 'brick', 0.5, top - F - 0.14, 0.3, x1 - 0.25, F + 0.14, z1 - 0.15);
  brickSide(b, z0, z1, F + 0.2, eave, x1, 1); brickSide(b, z0, z1, F + 0.2, eave, x0, -1); brickWall(b, x0, x1, F + 0.2, eave, z0, -1);
  gableRoof(b, { x0, x1, z0, z1, eave, ridge, over: 0.55, side: 0.22, rows: 8, wall: 'brick', style: ROOF }); ridgeTips(b, x0 - 0.3, x1 + 0.3, ridge, cz);
  // 招牌和条纹雨篷
  b.box('gloss', 'palaceRedDeep', w - 0.5, 0.72, 0.14, cx, top + 0.06, z1 + 0.09); b.decal('sign', 'sign', w - 0.6, 0.66, cx, top + 0.42, z1 + 0.166);
  const n = 14, aw = w - 0.3; for (let i = 0; i < n; i++) { const x = x0 + 0.15 + (aw * (i + 0.5)) / n, k = i % 2 ? 'white' : 'beamGreen'; b.box('matte', k, aw / n, 0.03, 1.16, x, top - 0.23, z1 + 0.6, { rx: 0.24 }); b.box('matte', k, aw / n, 0.2, 0.02, x, top - 0.55, z1 + 1.16); }
  for (const x of [x0 + 0.2, x1 - 0.2]) { b.strut('metal', 'metalDark', [x, top - 0.9, z1 + 0.02], [x, top - 0.4, z1 + 1.12], 0.02); }
  const wood = { mat: 'matte', key: 'beamGreen', step: 1.15, h: 2.5, bar: 1.95 };
  glassFront(b, x0 + 0.5, z1 - 0.12, doorX - 0.95, z1 - 0.12, F + 0.1, wood); glassFront(b, doorX + 0.95, z1 - 0.12, x1 - 0.5, z1 - 0.12, F + 0.1, { ...wood, step: 0.6 }); b.box('matte', 'beamGreen', 1.98, 0.2, 0.18, doorX, F + 2.42, z1 - 0.12);
  ['poster1', 'poster2', 'poster3'].forEach((p, i) => b.decal('poster', p, 0.48, 0.66, x0 + 1.0 + i * 1.12, F + 0.95, z1 - 0.05)); b.decal('poster', 'tuan', 0.33, 0.33, x1 - 0.25, F + 1.75, z1 + 0.012, { rz: Math.PI / 4 });
  // 店内
  const y0 = F + 0.15; b.box('interior', 'cream', w - 0.42, 0.02, d - 0.4, cx, y0, cz); b.box('interior', 'white', w - 0.42, 2.5, 0.02, cx, y0, z0 + 0.22); for (const s of [-1, 1]) b.box('interior', 'white', 0.02, 2.5, d - 0.5, s > 0 ? x1 - 0.22 : x0 + 0.22, y0, cz); b.box('interior', 'offWhite', w - 0.4, 0.03, d - 0.4, cx, top + 0.02, cz);
  b.box('interior', 'beamGreen', w - 0.44, 0.02, 0.012, cx, y0 + 1.0, z0 + 0.236);
  const goods = createGoods(33); goods.wall(b, x0 + 0.5, doorX - 0.3, z0 + 0.28, y0, { levels: 5, rise: 0.4, frame: 'timber', keys: SNACKS, w: 0.12, h: 0.27, gap: 0.17, round: 3 });
  goods.shelf(b, x0 + 2.1, -1.1, 3.0, y0, { levels: 4, keys: SNACKS });
  // 玻璃柜台、收音机、糖罐，右边立式冰柜
  b.box('interior', 'timber', 0.7, 0.85, 2.4, doorX + 1.0, y0, -1.6); b.box('interior', 'white', 0.8, 0.05, 2.5, doorX + 1.0, y0 + 0.85, -1.6); for (let i = 0; i < 6; i++) goods.item(doorX + 0.92, y0 + 0.9, -2.6 + i * 0.28, 0.19, 0.27, 0.19, SNACKS[i]); b.box('interior', 'haw', 0.18, 0.24, 0.4, doorX + 1.05, y0 + 0.9, -0.75);
  b.box('interior', 'offWhite', 1.5, 2.0, 0.6, doorX + 0.75, y0, z0 + 0.6); b.box('lamp', 'lampCool', 1.36, 1.7, 0.02, doorX + 0.75, y0 + 0.16, z0 + 0.91); for (let lv = 0; lv < 4; lv++) for (let i = 0; i < 8; i++) goods.item(doorX + 0.16 + i * 0.168, y0 + 0.22 + lv * 0.42, z0 + 0.96, 0.1, 0.3, 0.07, ['orange', 'yellow', 'white', 'haw'][lv]);
  b.box('interior', 'timber', 3.4, 0.6, 0.46, x0 + 2.2, y0, z1 - 0.62); for (let i = 0; i < 14; i++) goods.item(x0 + 0.72 + i * 0.23, y0 + 0.6, z1 - 0.62 + (i % 2 ? 0.1 : -0.1), 0.17, 0.14 + (i % 3) * 0.06, 0.15, SNACKS[(i * 4) % SNACKS.length]);
  for (const x of [x0 + 1.5, x0 + 4.0, doorX + 0.6]) b.box('lamp', 'lampCool', 0.12, 0.03, d - 1.8, x, top - 0.02, cz);
  // 门口：冰柜、汽水筐、糖葫芦草靶子、小黑板、马扎
  b.box('gloss', 'white', 1.5, 0.75, 0.66, x0 + 1.35, F, z1 + 0.62, { r: 0.05 }); b.box('gloss', 'blue', 1.51, 0.2, 0.67, x0 + 1.35, F + 0.4, z1 + 0.62); b.box('gloss', 'metalDark', 1.4, 0.04, 0.56, x0 + 1.35, F + 0.74, z1 + 0.62);
  crate(b, 'haw', x0 + 2.65, F, z1 + 0.55, 0); crate(b, 'yellow', x0 + 2.65, F + 0.29, z1 + 0.55, 0.06); crate(b, 'beamGreen', x0 + 3.25, F, z1 + 0.55, 0.04);
  flagPole(b, 'flagA', 0.9, F, 3.75);
  b.at(2.35, F, 3.35, 0, () => { b.cyl('matte', 'timber', 0.03, 0.035, 1.35, 0, 0, 0, { seg: 8 }); for (const a of [0, 2.1, 4.2]) b.strut('matte', 'timber', [Math.cos(a) * 0.32, 0, Math.sin(a) * 0.32], [0, 0.4, 0], 0.02, 5); b.cyl('matte', 'straw', 0.16, 0.18, 0.72, 0, 1.2, 0, { seg: 14 }); for (let i = 0; i < 3; i++) b.cyl('matte', 'timber', 0.186, 0.186, 0.03, 0, 1.32 + i * 0.24, 0, { seg: 14 });
    for (let i = 0; i < 15; i++) { const a = i * 2.4, h = 1.3 + (i % 5) * 0.13, dx = Math.cos(a), dz = Math.sin(a), o = 0.14, L = 0.5; b.strut('matte', 'straw', [dx * o, h, dz * o], [dx * (o + L * 0.85), h + L * 0.6, dz * (o + L * 0.85)], 0.008, 4); for (let k = 0; k < 5; k++) { const t = 0.32 + k * 0.17; b.ball('gloss', 'haw', 0.048, dx * (o + L * 0.85 * t), h + L * 0.6 * t, dz * (o + L * 0.85 * t), { seg: 7, seg2: 6 }); } } });
  b.box('matte', 'timber', 0.62, 0.46, 0.04, 5.3, F + 0.2, z1 + 0.72, { rx: -0.18 }); b.decal('poster', 'chalk', 0.6, 0.44, 5.3, F + 0.43, z1 + 0.745, { rx: -0.18 }); for (const s of [-1, 1]) b.strut('matte', 'timber', [5.3 + s * 0.26, F, z1 + 0.86], [5.3 + s * 0.26, F + 0.66, z1 + 0.66], 0.018);
  // 侧墙的窗、空调；背面的门
  b.box('matte', 'timberDark', 0.08, 0.98, 1.24, x1 + 0.02, F + 1.35, -2.2); b.decal('window', 'hutongWin', 1.1, 0.88, x1 + 0.066, F + 1.84, -2.2, { ry: Math.PI / 2 }); b.box('gloss', 'offWhite', 0.34, 0.6, 0.84, x0 - 0.22, F + 1.9, -1.4, { r: 0.03 }); b.decal('poster', 'fan', 0.52, 0.52, x0 - 0.396, F + 2.2, -1.5, { ry: -Math.PI / 2 });
  b.box('matte', 'timber', 0.95, 2.05, 0.08, 0.6, F + 0.12, z0 - 0.03); b.box('matte', 'timberDark', 1.24, 0.98, 0.08, 3.2, F + 1.35, z0 - 0.02); b.decal('window', 'hutongWin', 1.1, 0.88, 3.2, F + 1.84, z0 - 0.066, { ry: Math.PI });
  const group = b.build('shop'); group.add(goods.build());
  const door = slidingDoors(doorX, F + 0.12, z1 - 0.22, (p) => { p.box('glass', 'none', 0.86, 2.15, 0.02, 0, 0.06, 0); for (const e of [-1, 1]) p.box('matte', 'beamGreen', 0.07, 2.25, 0.05, e * 0.42, 0, 0); for (const y of [0, 0.75, 2.17]) p.box('matte', 'beamGreen', 0.9, y ? 0.08 : 0.3, 0.046, 0, y, 0); }, { slide: 0.8 });
  group.add(door.group); group.userData.setDoor = door.set;
  return group;
}
