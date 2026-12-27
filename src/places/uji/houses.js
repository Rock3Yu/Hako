import { TEA, SWEETS, BANK as F, rng } from './layout.js';
import { Batch } from '../../core/batch.js';
import { gableRoof, tileSlope } from '../../objects/roof.js';
import { glassFront, createGoods, slidingDoors } from '../../objects/store.js';
import { latticeDoor } from '../../objects/doors.js';
import { lantern, plant, flagPole } from '../../objects/props.js';

const TINS = ['matcha', 'matchaDeep', 'cream', 'teaLight', 'redDeep', 'brandCream', 'navy', 'gold', 'terracotta', 'white'];

// 茶舗「みどり月」：町家，玻璃推门，店里一整面茶罐
export function buildTeaShop() {
  const { x0, x1, z0, z1, eave, ridge, doorX } = TEA, b = new Batch(), cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, w = x1 - x0, d = z1 - z0, y2 = F + 2.75;
  // 一楼三面墙，正面留给玻璃；二楼整箱
  b.box('matte', 'concrete', w + 0.08, 0.16, d + 0.06, cx, F, cz);
  b.box('matte', 'plasterWarm', w, y2 - F - 0.18, 0.16, cx, F + 0.17, z0 + 0.08); for (const x of [x0 + 0.08, x1 - 0.08]) b.box('matte', 'plasterWarm', 0.16, y2 - F - 0.18, d - 0.2, x, F + 0.17, cz - 0.1);
  b.box('matte', 'plasterWarm', w, eave - y2, d, cx, y2, cz);
  for (const x of [x0, x1]) { const s = Math.sign(x - cx); for (let i = 0; i <= 3; i++) b.box('matte', 'timberDark', 0.1, eave - F - 0.2, 0.18, x + s * 0.02, F + 0.17, z0 + 0.08 + ((d - 0.16) * i) / 3); for (const y of [y2 - 0.1, eave - 0.2]) b.box('matte', 'timberDark', 0.1, 0.18, d + 0.06, x + s * 0.03, y, cz); for (let i = 0; i < 8; i++) b.box('matte', i % 2 ? 'timber' : 'timberDark', 0.04, 0.115, d - 0.04, x + s * 0.02, F + 0.3 + i * 0.12, cz); }
  gableRoof(b, { x0, x1, z0, z1, eave, ridge, over: 0.8, side: 0.45, wall: 'plasterWarm' });
  // 二楼：虫笼窗
  for (const y of [y2 + 0.02, eave - 0.2]) b.box('matte', 'timberDark', w + 0.06, 0.16, 0.1, cx, y, z1 + 0.03);
  for (const x of [x0 + 1.55, cx, x1 - 1.55]) { b.box('matte', 'timberDark', 1.75, 0.92, 0.08, x, y2 + 0.62, z1 + 0.02); b.decal('window', 'shoji', 1.6, 0.78, x, y2 + 1.08, z1 + 0.066); for (let i = 0; i < 9; i++) b.box('matte', 'timber', 0.055, 0.82, 0.06, x - 0.72 + i * 0.18, y2 + 0.67, z1 + 0.1); }
  // 层间披檐，下面挂大招牌和暖帘
  tileSlope(b, x0 - 0.25, x1 + 0.25, z1, y2 + 0.42, z1 + 1.25, y2 + 0.0, 4);
  for (let i = 0; i <= 4; i++) { const x = x0 + 0.1 + ((w - 0.2) * i) / 4; b.box('matte', 'timberDark', 0.15, y2 - F - 0.05, 0.13, x, F + 0.02, z1 + 0.02); b.strut('matte', 'timber', [x, y2 - 0.5, z1 + 0.05], [x, y2 - 0.08, z1 + 0.95], 0.04); }
  b.box('matte', 'timberDark', 3.5, 0.68, 0.1, x0 + 2.2, y2 + 0.5, z1 + 0.62, { rx: -0.12 }); b.decal('sign', 'board', 3.36, 0.56, x0 + 2.2, y2 + 0.84, z1 + 0.682, { rx: -0.12 });
  b.strut('matte', 'timber', [doorX - 1.15, y2 - 0.42, z1 + 0.3], [doorX + 1.15, y2 - 0.42, z1 + 0.3], 0.028); b.decal('cloth', 'chaNoren', 2.1, 0.6, doorX, y2 - 0.73, z1 + 0.3, { segX: 12, segY: 4 });
  // 玻璃门面，木框
  const wood = { mat: 'matte', key: 'timber', step: 1.05, h: 2.35, bar: 1.9 };
  glassFront(b, x0 + 0.1, z1 - 0.1, doorX - 0.92, z1 - 0.1, F + 0.1, wood); glassFront(b, doorX + 0.92, z1 - 0.1, x1 - 0.1, z1 - 0.1, F + 0.1, { ...wood, step: 0.6 });
  b.box('matte', 'timberDark', 1.95, 0.16, 0.16, doorX, F + 2.28, z1 - 0.1); b.box('matte', 'stoneLight', 2.0, 0.09, 0.7, doorX, F, z1 + 0.32);
  ['poster1', 'poster2', 'poster3'].forEach((p, i) => b.decal('poster', p, 0.46, 0.63, x0 + 0.68 + i * 1.05, F + 0.78, z1 - 0.03));

  // 店内
  const y0 = F + 0.17;
  b.box('interior', 'timberLight', w - 0.36, 0.02, d - 0.3, cx, y0, cz); b.box('interior', 'cream', w - 0.36, 2.4, 0.02, cx, y0, z0 + 0.18);
  for (const x of [x0 + 0.18, x1 - 0.18]) b.box('interior', 'cream', 0.02, 2.4, d - 0.4, x, y0, cz); b.box('interior', 'timber', w - 0.34, 0.03, d - 0.3, cx, y2 - 0.06, cz);
  const goods = createGoods(41);
  goods.wall(b, x0 + 0.4, x1 - 0.4, z0 + 0.24, y0, { levels: 5, rise: 0.4, frame: 'timber', keys: TINS, w: 0.17, h: 0.25, gap: 0.23, round: 2 });
  goods.shelf(b, x0 + 2.0, -1.35, 2.7, y0, { levels: 3, frame: 'timber', board: 'timberLight', keys: TINS });
  // 柜台：茶叶罐、秤、茶碗
  b.box('interior', 'timber', 0.75, 0.9, 2.6, doorX + 0.75, y0, -1.2); b.box('interior', 'timberLight', 0.88, 0.05, 2.74, doorX + 0.75, y0 + 0.9, -1.2);
  for (let i = 0; i < 5; i++) goods.item(doorX + 0.7, y0 + 0.95, -2.3 + i * 0.3, 0.2, 0.3, 0.2, TINS[i]); b.box('interior', 'metal', 0.3, 0.14, 0.3, doorX + 0.7, y0 + 0.95, -0.5); b.box('interior', 'matchaPale', 0.24, 0.02, 0.24, doorX + 0.7, y0 + 1.11, -0.5);
  // 临窗的台子上摆茶碗和点心
  b.box('interior', 'timber', 3.3, 0.55, 0.5, x0 + 2.0, y0, z1 - 0.62); for (let i = 0; i < 12; i++) goods.item(x0 + 0.55 + i * 0.265, y0 + 0.55, z1 - 0.62 + (i % 2 ? 0.1 : -0.1), 0.15, 0.09 + (i % 3) * 0.05, 0.15, TINS[(i * 3) % TINS.length]);
  for (const [x, z] of [[x0 + 1.4, 0.2], [x0 + 3.4, 0.2], [doorX + 0.3, 0.2], [x0 + 2.4, -2.6], [doorX + 0.3, -2.4]]) { b.strut('matte', 'ink', [x, y2 - 0.06, z], [x, y2 - 0.45, z], 0.012, 4); b.ball('lamp', 'lampWarm', 0.13, x, y2 - 0.55, z, { sy: 0.8 }); }

  // 侧墙：吊牌、空调外机、门牌、落水管
  b.strut('metal', 'ink', [x1 + 0.05, y2 + 1.05, z1 - 0.2], [x1 + 0.72, y2 + 1.05, z1 - 0.2], 0.025); b.box('matte', 'timberDark', 0.6, 0.86, 0.09, x1 + 0.42, y2 + 0.1, z1 - 0.2); for (const s of [0, 1]) b.decal('sign', 'hangCha', 0.52, 0.76, x1 + 0.42, y2 + 0.53, z1 - 0.2 + (s ? -0.052 : 0.052), { ry: s * Math.PI });
  b.box('gloss', 'offWhite', 0.34, 0.6, 0.84, x1 + 0.24, F, -2.2, { r: 0.03 }); b.decal('poster', 'fan', 0.52, 0.52, x1 + 0.414, F + 0.31, -2.3, { ry: Math.PI / 2 }); b.box('matte', 'timber', 0.5, 0.05, 1.06, x1 + 0.3, F + 0.68, -2.2);
  for (const z of [-3.0, -0.9]) { b.box('matte', 'timberDark', 0.08, 1.06, 1.2, x1 + 0.03, y2 + 0.45, z); b.decal('window', 'frosted', 1.04, 0.9, x1 + 0.076, y2 + 0.98, z, { ry: Math.PI / 2 }); }
  b.decal('poster', 'address', 0.22, 0.7, x1 + 0.085, F + 1.85, 0.6, { ry: Math.PI / 2 }); b.strut('metal', 'rust', [x1 + 0.12, F, z0 + 0.14], [x1 + 0.12, eave - 0.2, z0 + 0.14], 0.045);
  // 背面、小巷一侧的窗
  for (const x of [x0 + 1.4, cx, x1 - 1.4]) { b.box('matte', 'timberDark', 1.3, 1.0, 0.08, x, y2 + 0.45, z0 - 0.02); b.decal('window', 'shoji', 1.14, 0.84, x, y2 + 0.95, z0 - 0.066, { ry: Math.PI }); }
  b.box('matte', 'timber', 0.95, 2.0, 0.08, cx + 1.8, F + 0.1, z0 - 0.03);
  for (const [y, z] of [[y2 + 0.95, -1.5], [F + 1.7, -2.6]]) { b.box('matte', 'timberDark', 0.08, 0.86, 1.06, x0 - 0.03, y - 0.43, z); b.decal('window', 'frosted', 0.9, 0.7, x0 - 0.076, y, z, { ry: -Math.PI / 2 }); }

  const group = b.build('shop'); group.add(goods.build());
  const door = slidingDoors(doorX, F + 0.1, z1 - 0.19, (p) => { p.box('glass', 'none', 0.84, 2.1, 0.02, 0, 0.06, 0); for (const e of [-1, 0, 1]) p.box('matte', 'timber', 0.055, 2.18, 0.05, e * 0.43, 0, 0); for (const y of [0, 0.62, 2.1]) p.box('matte', 'timber', 0.9, y ? 0.07 : 0.32, 0.046, 0, y, 0); }, { slide: 0.8 });
  group.add(door.group); group.userData.setDoor = door.set;
  return group;
}

// 甘味处「つきみ堂」：平房，门口红毯长凳和大伞
export function buildSweets() {
  const { x0, x1, z0, z1, eave, ridge } = SWEETS, b = new Batch(), r = rng(6), cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, w = x1 - x0, d = z1 - z0;
  b.box('matte', 'concrete', w + 0.08, 0.2, d + 0.08, cx, F, cz); b.box('matte', 'plaster', w, eave - F, d, cx, F, cz);
  for (let i = 0; i <= 5; i++) b.box('matte', 'timberDark', 0.14, eave - F - 0.02, 0.1, x0 + 0.06 + ((w - 0.12) * i) / 5, F, z1 + 0.02);
  for (let i = 0; i <= 3; i++) for (const s of [-1, 1]) b.box('matte', 'timberDark', 0.1, eave - F - 0.02, 0.16, (s > 0 ? x1 : x0) + s * 0.02, F, z0 + 0.07 + ((d - 0.14) * i) / 3);
  for (const y of [F + 2.2, eave - 0.18]) { b.box('matte', 'timberDark', w + 0.06, 0.15, 0.1, cx, y, z1 + 0.032); for (const s of [-1, 1]) b.box('matte', 'timberDark', 0.1, 0.15, d + 0.06, (s > 0 ? x1 : x0) + s * 0.032, y, cz); }
  gableRoof(b, { x0, x1, z0, z1, eave, ridge, over: 1.05, side: 0.4, rows: 8 });
  // 门面：格子门 + 暖帘 + 大圆窗
  b.box('matte', 'timberDark', 1.95, 2.12, 0.08, -8.0, F + 0.05, z1 + 0.03);
  b.strut('matte', 'timber', [-9.0, F + 2.12, z1 + 0.3], [-7.0, F + 2.12, z1 + 0.3], 0.025); b.decal('cloth', 'sweetNoren', 1.8, 0.56, -8.0, F + 1.83, z1 + 0.3, { segX: 12, segY: 4 });
  b.box('matte', 'timberDark', 1.5, 1.3, 0.09, -10.2, F + 0.7, z1 + 0.03); b.decal('window', 'shoji', 1.34, 1.14, -10.2, F + 1.35, z1 + 0.08); for (let i = 0; i < 7; i++) b.box('matte', 'timber', 0.05, 1.2, 0.05, -10.74 + i * 0.18, F + 0.75, z1 + 0.12);
  b.box('gloss', 'timberDark', 0.42, 1.24, 0.11, -6.78, F + 0.95, z1 + 0.35); for (const s of [0, 1]) b.decal('sign', 'sweetBoard', 0.36, 1.12, -6.78, F + 1.57, z1 + 0.35 + (s ? -0.06 : 0.06), { ry: s * Math.PI });
  b.strut('metal', 'metalDark', [-6.78, F + 2.22, z1], [-6.78, F + 2.22, z1 + 0.4], 0.02);
  lantern(b, -9.2, F + 2.0, z1 + 0.42, { key: 'lampWarm', r: 0.17 }); lantern(b, -6.25, F + 2.0, z1 + 0.42, { key: 'lampWarm', r: 0.17 });
  b.box('matte', 'timber', 0.48, 0.7, 0.05, -9.42, F, z1 + 0.8, { rx: -0.2 }); b.decal('poster', 'menu', 0.4, 0.54, -9.42, F + 0.4, z1 + 0.845, { rx: -0.2 });
  // 侧墙和背面
  for (const [z, art] of [[-2.4, 'frosted'], [-0.2, 'shoji']]) for (const s of [-1, 1]) { const x = s > 0 ? x1 : x0; b.box('matte', 'timberDark', 0.08, 0.86, 1.06, x + s * 0.03, F + 1.1, z); b.decal('window', art, 0.92, 0.72, x + s * 0.076, F + 1.53, z, { ry: (s * Math.PI) / 2 }); }
  for (const x of [-9.6, -5.6]) { b.box('matte', 'timberDark', 1.36, 1.0, 0.08, x, F + 1.0, z0 - 0.02); b.decal('window', 'shoji', 1.2, 0.84, x, F + 1.5, z0 - 0.066, { ry: Math.PI }); }

  // 红毯长凳和野点伞
  for (const x of [-10.6, -9.0]) { b.box('matte', 'red', 1.25, 0.05, 0.6, x, F + 0.41, 2.95); b.box('matte', 'redDeep', 1.262, 0.2, 0.612, x, F + 0.25, 2.95); for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.box('matte', 'timberDark', 0.07, 0.4, 0.07, x + sx * 0.5, F, 2.95 + sz * 0.2); }
  b.cyl('gloss', 'matchaDeep', 0.07, 0.05, 0.07, -8.75, F + 0.46, 2.9); b.cyl('matte', 'timber', 0.13, 0.13, 0.015, -10.85, F + 0.46, 2.95); for (let i = 0; i < 3; i++) b.ball('matte', ['pink', 'white', 'matcha'][i], 0.04, -10.92 + i * 0.075, F + 0.5, 2.95, { seg: 7, seg2: 5 });
  b.cyl('matte', 'timberDark', 0.035, 0.045, 2.5, -9.8, F, 2.35); b.cyl('matte', 'timberDark', 0.24, 0.26, 0.1, -9.8, F, 2.35);
  b.cyl('matte', 'vermilion', 0.06, 1.42, 0.42, -9.8, F + 2.18, 2.5, { seg: 18, open: false, rx: 0.1 }); b.cyl('matte', 'vermilionDeep', 1.43, 1.43, 0.09, -9.8, F + 2.115, 2.47, { seg: 18, open: true, rx: 0.1 });
  const door = latticeDoor(-8.0, F + 1.09, z1 + 0.07, 1.76, 1.94); // 点一下会拉开
  flagPole(b, 'flagB', -6.95, F, 3.35); flagPole(b, 'flagA', -0.75, F, 3.35);
  plant(b, r, -7.0, 1.75, 1, 'navy', 'bush', F); plant(b, r, -11.0, 1.75, 0.9, 'terracotta', 'spike', F);
  const group = b.build('house'); group.add(door.group); group.userData.doors = [{ box: [-8.95, F, z1 - 0.1, -7.05, F + 2.2, z1 + 0.35], set: door.set }];
  return group;
}
