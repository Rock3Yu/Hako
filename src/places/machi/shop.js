import { GOODS } from '../../core/palette.js';
import { SHOP, KERB } from './layout.js';
import { Batch } from '../../core/batch.js';
import { glassFront, createGoods, slidingDoors } from '../../objects/store.js';

// 便利店「はこにわ」：玻璃门面、店内货架、自动门
export function buildShop() {
  const { x0, x1, z0, z1, top, canopy, doorX } = SHOP, F = KERB, b = new Batch();
  const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, w = x1 - x0, d = z1 - z0, zf = z1 + canopy;
  const glassSide = -0.9; // 右侧墙从这里往前是玻璃

  // 墙、屋顶
  b.box('matte', 'shopWhite', w, top - F - 0.03, 0.16, cx, F, z0 + 0.08);
  b.box('matte', 'shopWhite', 0.16, top - F - 0.03, d, x0 + 0.08, F, cz);
  b.box('matte', 'shopWhite', 0.16, top - F - 0.03, glassSide - z0, x1 - 0.08, F, (glassSide + z0) / 2);
  b.box('matte', 'brandTeal', 0.02, 0.22, glassSide - z0, x1 + 0.01, 1.0, (glassSide + z0) / 2);
  b.box('matte', 'brandApricot', 0.02, 0.08, glassSide - z0, x1 + 0.01, 1.24, (glassSide + z0) / 2);
  b.box('matte', 'concrete', w + 0.06, 0.18, 0.16, cx, F, z0 + 0.04); b.box('matte', 'concrete', 0.16, 0.18, glassSide - z0 - 0.04, x1 - 0.04, F, (glassSide + z0) / 2);
  b.box('matte', 'roofGrey', w - 0.1, 0.14, d - 0.1, cx, top - 0.14, cz);
  for (const [px, pz, pw, pd] of [[cx, z0 + 0.08, w + 0.1, 0.2], [cx, z1 - 0.08, w + 0.1, 0.2], [x0 + 0.05, cz, 0.18, d - 0.04], [x1 - 0.05, cz, 0.18, d - 0.04]]) {
    b.box('matte', 'offWhite', pw, 0.42, pd, px, top - 0.1, pz); b.box('metal', 'metal', pw + 0.05, 0.05, pd + 0.05, px, top + 0.32, pz);
  }
  // 雨棚与灯箱招牌
  b.box('matte', 'shopWhite', w + 0.46, 0.12, canopy + 0.1, cx, 2.78, z1 + canopy / 2);
  b.box('gloss', 'white', w + 0.5, 0.78, 0.2, cx, 2.76, zf);
  b.decal('sign', 'fascia', w + 0.44, 0.74, cx, 3.15, zf + 0.104);
  const sideLen = zf - glassSide + 0.1;
  b.box('gloss', 'white', 0.2, 0.78, sideLen, x1 + 0.17, 2.76, (zf + glassSide) / 2 + 0.05);
  b.decal('sign', 'fasciaSide', sideLen - 0.05, 0.74, x1 + 0.274, 3.15, (zf + glassSide) / 2 + 0.05, { ry: Math.PI / 2 });
  for (let i = 0; i < 5; i++) b.box('lamp', 'lampWarm', 0.7, 0.03, 0.12, x0 + 0.9 + i * 1.6, 2.755, z1 + canopy * 0.5);

  // 玻璃门面：竖梃、横梁、踢脚
  const frame = (ax, az, bx, bz) => glassFront(b, ax, az, bx, bz, F);
  frame(x0 + 0.05, z1 - 0.06, doorX - 0.95, z1 - 0.06);
  frame(doorX + 0.95, z1 - 0.06, x1 - 0.05, z1 - 0.06);
  frame(x1 - 0.06, glassSide, x1 - 0.06, z1 - 0.06);
  b.box('metal', 'metal', 1.95, 0.2, 0.16, doorX, 2.42, z1 - 0.06);
  b.box('matte', 'rubber', 1.7, 0.02, 0.8, doorX, F, z1 + 0.45);
  ['poster1', 'poster2', 'poster3'].forEach((p, i) => b.decal('poster', p, 0.52, 0.71, x0 + 0.72 + i * 1.28, 1.0, z1 - 0.03));

  // 店内：地板、内墙、天花灯
  b.box('interior', 'white', w - 0.3, 0.02, d - 0.25, cx, F, cz - 0.06);
  b.box('interior', 'cream', w - 0.3, 2.9, 0.02, cx, F, z0 + 0.18); b.box('interior', 'cream', 0.02, 2.9, d - 0.2, x0 + 0.18, F, cz);
  b.box('interior', 'cream', 0.02, 2.9, glassSide - z0 - 0.1, x1 - 0.18, F, (glassSide + z0) / 2);
  b.box('interior', 'white', w - 0.3, 0.03, d - 0.2, cx, 2.98, cz);
  for (let i = 0; i < 4; i++) b.box('lamp', 'lampCool', 0.14, 0.03, d - 1.4, x0 + 1.2 + i * 1.9, 2.94, cz);
  b.box('interior', 'brandTeal', w - 0.4, 0.3, 0.03, cx, 2.45, z0 + 0.21);

  const goods = createGoods(12), { item } = goods;
  // 两排货架
  for (const [sx, sz, len] of [[3.0, -0.75, 3.4], [3.0, -2.25, 3.4]]) goods.shelf(b, sx, sz, len, F);
  // 靠墙冷柜
  b.box('interior', 'metal', 4.6, 2.2, 0.62, 4.2, F, z0 + 0.5); b.box('lamp', 'lampCool', 4.4, 1.95, 0.02, 4.2, F + 0.14, z0 + 0.82);
  for (let lv = 0; lv < 5; lv++) { b.box('interior', 'grey', 4.4, 0.02, 0.2, 4.2, F + 0.16 + lv * 0.39, z0 + 0.92); for (let i = 0; i < 27; i++) item(2.1 + i * 0.16, F + 0.18 + lv * 0.39, z0 + 0.93, 0.095, 0.26, 0.095, GOODS[(((i / 3) | 0) * 5 + lv * 3) % GOODS.length]); }
  for (let i = 0; i <= 5; i++) b.box('interior', 'ink', 0.05, 2.1, 0.05, 1.98 + i * 0.89, F + 0.06, z0 + 1.05);
  // 收银台
  b.box('interior', 'timberLight', 0.7, 0.95, 2.5, 0.75, F, -0.6); b.box('interior', 'white', 0.8, 0.05, 2.6, 0.75, F + 0.95, -0.6);
  b.box('interior', 'brandTeal', 0.02, 0.24, 2.5, 1.112, F + 0.5, -0.6);
  b.box('interior', 'ink', 0.3, 0.26, 0.34, 0.7, F + 1.0, -0.9, { rz: 0.1 });
  b.box('interior', 'metal', 0.46, 0.5, 0.6, 0.75, F + 1.0, 0.2); b.box('lamp', 'lampWarm', 0.02, 0.36, 0.5, 0.985, F + 1.07, 0.2);
  for (let i = 0; i < 6; i++) item(1.02, F + 1.08 + (i % 2) * 0.17, 0.03 + ((i / 2) | 0) * 0.17, 0.05, 0.1, 0.11, i % 2 ? 'orange' : 'cream');
  b.box('interior', 'timberLight', 0.3, 1.7, 2.6, 0.02, F, -0.6);
  for (let lv = 0; lv < 4; lv++) for (let i = 0; i < 12; i++) item(0.2, F + 0.25 + lv * 0.4, -1.75 + i * 0.21, 0.12, 0.24, 0.13);
  // 临窗杂志架
  b.box('interior', 'offWhite', 2.9, 0.75, 0.36, 2.5, F, 1.72);
  for (let i = 0; i < 26; i++) item(1.15 + (i % 13) * 0.225, F + 0.62 + ((i / 13) | 0) * 0.2, 1.8 - ((i / 13) | 0) * 0.18, 0.18, 0.28, 0.04);

  // 门口：垃圾桶、伞架、旗子、购物篮
  ['blue', 'olive', 'orange'].forEach((k, i) => { b.box('gloss', 'offWhite', 0.42, 0.85, 0.42, x0 + 0.36 + i * 0.46, F, z1 + 0.32, { r: 0.04 }); b.box('gloss', k, 0.43, 0.16, 0.43, x0 + 0.36 + i * 0.46, F + 0.62, z1 + 0.32); b.box('matte', 'ink', 0.24, 0.07, 0.01, x0 + 0.36 + i * 0.46, F + 0.67, z1 + 0.54); });
  b.box('metal', 'metalDark', 0.5, 0.04, 0.26, 6.75, F + 0.42, z1 + 0.3); b.box('metal', 'metalDark', 0.5, 0.05, 0.26, 6.75, F, z1 + 0.3);
  for (const s of [-1, 1]) b.box('metal', 'metalDark', 0.03, 0.46, 0.26, 6.75 + s * 0.24, F, z1 + 0.3);
  ['navy', 'red', 'offWhite', 'brandTeal'].forEach((k, i) => { b.cyl('matte', k, 0.035, 0.012, 0.6, 6.58 + i * 0.12, F + 0.05, z1 + 0.3, { rz: (i - 1.5) * 0.06 }); b.torus('matte', 'timberDark', 0.035, 0.01, 6.62 + i * 0.11, F + 0.72, z1 + 0.3); });
  for (const [x, art] of [[0.7, 'nobori1'], [2.15, 'nobori2']]) {
    b.cyl('matte', 'concrete', 0.17, 0.2, 0.14, x, F, 4.12); b.cyl('metal', 'white', 0.018, 0.018, 2.35, x, F, 4.12, { seg: 6 });
    b.strut('metal', 'white', [x, F + 2.3, 4.12], [x + 0.56, F + 2.3, 4.12], 0.012);
    b.decal('cloth', art, 0.52, 1.7, x + 0.29, F + 1.43, 4.12, { segX: 3, segY: 8 });
  }
  // 屋顶设备
  for (const [x, z] of [[1.2, -2.6], [2.9, -2.6]]) {
    for (const s of [-1, 1]) b.box('matte', 'concreteDark', 0.12, 0.12, 0.7, x + s * 0.45, top, z);
    b.box('gloss', 'offWhite', 1.15, 0.95, 0.5, x, top + 0.12, z, { r: 0.04 }); b.decal('poster', 'fan', 0.8, 0.8, x - 0.12, top + 0.6, z + 0.255);
    b.strut('metal', 'metalDark', [x + 0.5, top + 0.2, z - 0.25], [x + 0.5, top + 0.2, z - 1.1], 0.035);
  }
  b.box('metal', 'steel', 0.9, 0.55, 0.9, 5.6, top, -2.4); b.cyl('metal', 'metal', 0.36, 0.36, 0.16, 5.6, top + 0.55, -2.4, { seg: 16 });
  b.cyl('metal', 'metal', 0.09, 0.09, 0.8, 4.4, top, -0.6); b.cyl('metal', 'metalDark', 0.16, 0.16, 0.1, 4.4, top + 0.8, -0.6);
  b.strut('matte', 'grey', [x1 - 0.3, top + 0.06, -3.6], [3.5, top + 0.06, -3.6], 0.04);
  // 侧墙：电表箱、落水管、壁挂灯
  b.box('metal', 'offWhite', 0.16, 0.5, 0.4, x1 + 0.08, 1.5, -2.2); b.strut('metal', 'metalDark', [x1 + 0.06, F, -3.75], [x1 + 0.06, top, -3.75], 0.05);
  b.strut('metal', 'metalDark', [x1 + 0.05, 2.0, -2.2], [x1 + 0.05, top, -2.2], 0.025); b.decal('poster', 'address', 0.24, 0.76, x1 + 0.012, 2.1, -1.3, { ry: Math.PI / 2 });

  const group = b.build('shop');

  group.add(goods.build());
  const door = slidingDoors(doorX, F, z1 - 0.15, (p) => {
    p.box('glass', 'none', 0.86, 2.2, 0.02, 0, 0.05, 0);
    for (const e of [-1, 1]) p.box('metal', 'metal', 0.05, 2.28, 0.05, e * 0.44, 0, 0);
    p.box('metal', 'metal', 0.9, 0.07, 0.05, 0, 0, 0); p.box('metal', 'metal', 0.9, 0.06, 0.05, 0, 2.22, 0);
    p.box('gloss', 'brandTeal', 0.8, 0.07, 0.034, 0, 1.0, 0);
  });
  group.add(door.group); group.userData.setDoor = door.set;
  return group;
}
