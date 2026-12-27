import { HOUSE, KERB } from './layout.js';
import { Batch } from '../../core/batch.js';
import { gableRoof, tileSlope } from '../../objects/roof.js';
import { latticeDoor } from '../../objects/doors.js';

// 两层木造老屋，一楼是喫茶「まどろみ」
export function buildHouse() {
  const { x0, x1, z0, z1 } = HOUSE, F = KERB, b = new Batch();
  const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, w = x1 - x0, d = z1 - z0, y2 = 3.05, eave = 5.75;

  b.box('matte', 'concrete', w + 0.08, 0.3, d + 0.08, cx, F, cz);
  b.box('matte', 'plaster', w, eave - F, d, cx, F, cz);
  // 露出的木柱和横梁
  for (let i = 0; i <= 4; i++) b.box('matte', 'timberDark', 0.16, eave - F - 0.02, 0.1, x0 + 0.07 + ((w - 0.14) * i) / 4, F, z1 + 0.02);
  for (let i = 0; i <= 3; i++) b.box('matte', 'timberDark', 0.1, eave - F - 0.02, 0.16, x1 + 0.02, F, z0 + 0.07 + ((d - 0.14) * i) / 3);
  for (const y of [y2 - 0.1, eave - 0.2]) { b.box('matte', 'timberDark', w + 0.06, 0.18, 0.1, cx, y, z1 + 0.03); b.box('matte', 'timberDark', 0.1, 0.18, d + 0.06, x1 + 0.03, y, cz); }
  // 一楼下半截木板墙
  for (let i = 0; i < 9; i++) b.box('matte', i % 2 ? 'timber' : 'timberDark', 0.04, 0.115, d, x1 + 0.02, F + 0.3 + i * 0.12, cz);

  // 瓦屋顶
  gableRoof(b, { x0, x1, z0, z1, eave, ridge: 7.35 });
  b.box('matte', 'timberDark', 0.06, 0.45, 0.5, x1 + 0.02, 6.2, cz); for (let i = 0; i < 4; i++) b.box('matte', 'timber', 0.09, 0.04, 0.44, x1 + 0.02, 6.26 + i * 0.1, cz);

  // 层间的小披檐
  tileSlope(b, x0 - 0.15, x1 + 0.2, z1, y2 + 0.22, z1 + 1.0, y2 - 0.14, 3);
  for (let i = 0; i <= 4; i++) { const x = x0 + 0.1 + ((w - 0.2) * i) / 4; b.strut('matte', 'timber', [x, y2 - 0.55, z1 + 0.05], [x, y2 - 0.18, z1 + 0.8], 0.035); }
  b.strut('metal', 'rust', [x0 - 0.1, y2 - 0.18, z1 + 1.06], [x1 + 0.2, y2 - 0.18, z1 + 1.06], 0.045);

  // 一楼门面：格子门、暖帘、格子窗、招牌
  b.box('matte', 'timberDark', 1.95, 2.2, 0.08, -8.0, F + 0.05, z1 + 0.04); 
  b.strut('matte', 'timber', [-9.0, 2.42, z1 + 0.3], [-7.0, 2.42, z1 + 0.3], 0.025); b.decal('cloth', 'noren', 1.8, 0.56, -8.0, 2.13, z1 + 0.3, { segX: 12, segY: 4 });
  b.box('matte', 'timberDark', 1.5, 1.35, 0.1, -10.1, F + 0.75, z1 + 0.04); b.decal('window', 'lattice', 1.34, 1.2, -10.1, F + 1.42, z1 + 0.1);
  b.box('matte', 'timber', 1.6, 0.06, 0.32, -10.1, F + 0.68, z1 + 0.17);
  b.box('gloss', 'timberDark', 0.44, 1.32, 0.12, -6.9, 3.42, z1 + 0.42); b.decal('sign', 'cafe', 0.38, 1.2, -6.9, 4.08, z1 + 0.485); b.decal('sign', 'cafe', 0.38, 1.2, -6.9, 4.08, z1 + 0.355, { ry: Math.PI });
  b.strut('metal', 'metalDark', [-6.9, 4.6, z1], [-6.9, 4.6, z1 + 0.4], 0.02);
  b.box('matte', 'timber', 0.5, 0.75, 0.05, -6.95, F, z1 + 0.85, { rx: -0.2 }); b.decal('poster', 'menu', 0.42, 0.56, -6.95, F + 0.42, z1 + 0.89, { rx: -0.2 });

  // 二楼：障子窗、阳台、晾衣
  const win = (art, x, y, ww, hh) => { b.box('matte', 'timberDark', ww + 0.16, hh + 0.16, 0.08, x, y - hh / 2 - 0.08, z1 + 0.03); b.decal('window', art, ww, hh, x, y, z1 + 0.08); };
  win('shoji', -9.95, 4.45, 1.35, 1.15); b.box('matte', 'timber', 0.6, 1.3, 0.14, -8.85, 3.8, z1 + 0.05);
  for (let i = 0; i < 5; i++) b.strut('matte', 'timber', [-10.7 + i * 0.37, 3.72, z1 + 0.28], [-10.7 + i * 0.37, 4.1, z1 + 0.28], 0.018);
  b.strut('matte', 'timber', [-10.75, 4.1, z1 + 0.28], [-9.15, 4.1, z1 + 0.28], 0.024);
  win('curtain', -5.3, 4.35, 1.9, 1.5);
  const bz = z1 + 0.95, by = 3.38;
  b.box('matte', 'timberLight', 2.9, 0.1, 0.98, -5.15, by, z1 + 0.5);
  for (let i = 0; i <= 14; i++) b.strut('matte', 'timber', [-6.55 + i * 0.2, by + 0.1, bz], [-6.55 + i * 0.2, by + 0.85, bz], 0.018, 5);
  for (const x of [-6.55, -3.75]) { for (let i = 1; i < 4; i++) b.strut('matte', 'timber', [x, by + 0.1, z1 + i * 0.25], [x, by + 0.85, z1 + i * 0.25], 0.018, 5); b.strut('matte', 'timber', [x, by + 0.87, z1], [x, by + 0.87, bz], 0.032); b.strut('metal', 'metal', [x, by, bz - 0.15], [x, 5.35, bz - 0.15], 0.02); }
  b.strut('matte', 'timber', [-6.6, by + 0.87, bz], [-3.7, by + 0.87, bz], 0.035);
  b.strut('metal', 'metal', [-6.6, 5.3, bz - 0.15], [-3.7, 5.3, bz - 0.15], 0.018);
  [['white', 0.62, 0.85], ['mint', 0.34, 0.55], ['pink', 0.4, 0.5], ['blue', 0.6, 0.75], ['cream', 0.3, 0.5]].reduce((x, [k, cw, ch]) => { b.decal('cloth', 'blank', cw, ch, x + cw / 2, 5.27 - ch / 2, bz - 0.15, { tint: k, segX: 2, segY: 4 }); return x + cw + 0.1; }, -6.4);

  // 小巷一侧：空调外机、管线、电表、小窗
  for (const [y, z] of [[3.35, -2.6], [F, -0.3]]) {
    b.box('gloss', 'offWhite', 0.34, 0.62, 0.86, x1 + 0.26, y + 0.1, z, { r: 0.03 }); b.decal('poster', 'fan', 0.54, 0.54, x1 + 0.434, y + 0.41, z - 0.1, { ry: Math.PI / 2 });
    for (const s of [-1, 1]) b.box('metal', 'metalDark', 0.4, 0.1, 0.05, x1 + 0.22, y, z + s * 0.32);
    b.strut('matte', 'offWhite', [x1 + 0.08, y + 0.3, z - 0.5], [x1 + 0.08, 5.2, z - 0.5], 0.04);
  }
  for (const [y, z] of [[4.5, -0.6], [1.95, -2.4]]) { b.box('matte', 'offWhite', 0.08, 0.72, 0.98, x1 + 0.035, y - 0.36, z); b.decal('window', 'frosted', 0.86, 0.6, x1 + 0.082, y, z, { ry: Math.PI / 2 }); }
  // 西墙与背面，转过去看也不空
  for (const [y, z, art] of [[4.5, -2.5, 'frosted'], [4.5, 0.2, 'shoji'], [1.9, -1.2, 'frosted']]) { b.box('matte', 'timberDark', 0.08, 0.86, 1.06, x0 - 0.02, y - 0.43, z); b.decal('window', art, 0.92, 0.72, x0 - 0.066, y, z, { ry: -Math.PI / 2 }); }
  for (const [y, x, art] of [[4.5, -9.6, 'curtain'], [4.5, -5.4, 'shoji'], [1.9, -5.0, 'frosted']]) { b.box('matte', 'timberDark', 1.36, 1.06, 0.08, x, y - 0.53, z0 - 0.02); b.decal('window', art, 1.2, 0.9, x, y, z0 - 0.066, { ry: Math.PI }); }
  b.box('matte', 'timber', 0.95, 2.0, 0.08, -7.6, F + 0.05, z0 - 0.05); b.box('metal', 'metalDark', 1.3, 0.05, 0.6, -7.6, 2.4, z0 - 0.3, { rx: -0.15 });
  for (const y of [y2 - 0.1]) { b.box('matte', 'timberDark', w + 0.06, 0.18, 0.08, cx, y, z0 - 0.02); b.box('matte', 'timberDark', 0.08, 0.18, d + 0.06, x0 - 0.02, y, cz); }
  b.strut('metal', 'rust', [x0 - 0.08, F, z0 + 0.3], [x0 - 0.08, eave - 0.2, z0 + 0.3], 0.045);

  b.box('metal', 'grey', 0.16, 0.42, 0.3, x1 + 0.09, 1.6, 0.9); b.ball('glass', 'none', 0.1, x1 + 0.19, 1.86, 0.9);
  b.decal('poster', 'address', 0.2, 0.63, x1 + 0.08, 2.15, 1.35, { ry: Math.PI / 2 });
  b.strut('metal', 'rust', [x1 + 0.1, F, z0 + 0.12], [x1 + 0.1, eave - 0.2, z0 + 0.12], 0.045);
  // 喫茶的格子门，点一下会拉开
  const door = latticeDoor(-8.0, F + 1.1, z1 + 0.08, 1.75, 2.0), group = b.build('house'); group.add(door.group);
  group.userData.doors = [{ box: [-8.95, F, z1 - 0.1, -7.05, F + 2.2, z1 + 0.35], set: door.set }];
  return group;
}
