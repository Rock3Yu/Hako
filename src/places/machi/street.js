import * as THREE from 'three';
import { KERB, VENDING, SHOP, HOUSE, rng } from './layout.js';
import { Batch } from '../../core/batch.js';
import { bicycle, plant, bench, stoneLantern, crate } from '../../objects/props.js';

// 贩卖机、小巷杂物、路牌、护栏、长椅
export function buildStreet() {
  const b = new Batch(), r = rng(4), F = KERB;

  VENDING.forEach(({ x, z, key }, i) => {
    b.box('gloss', i ? 'white' : 'red', 1.04, 1.86, 0.74, x, F + 0.05, z, { r: 0.05, seg: 2 }); b.box('matte', 'concreteDark', 1.0, 0.06, 0.66, x, F, z);
    b.decal(key, key, 0.98, 1.78, x, F + 0.98, z + 0.374);
  });
  b.box('gloss', 'blue', 0.36, 0.72, 0.36, -3.93, F, 2.05, { r: 0.05 }); b.cyl('matte', 'ink', 0.07, 0.07, 0.02, -3.93, F + 0.6, 2.24, { rx: Math.PI / 2 });

  // 小巷
  for (let i = 0; i < 2; i++) { b.cyl('gloss', 'offWhite', 0.17, 0.17, 1.0, -3.32, F, -1.55 - i * 0.42, { seg: 14 }); b.ball('gloss', 'offWhite', 0.17, -3.32, F + 1.0, -1.55 - i * 0.42, { sy: 0.6 }); b.cyl('metal', 'metalDark', 0.05, 0.05, 0.12, -3.32, F + 1.07, -1.55 - i * 0.42); }
  b.box('metal', 'metalDark', 0.04, 0.05, 0.72, -3.13, F + 0.7, -1.76);
  crate(b, 'yellow', -1.15, F, -1.2, 1.5); crate(b, 'red', -1.17, F + 0.29, -1.18, 1.62); crate(b, 'yellow', -1.15, F, -1.85, 1.55);
  b.box('matte', 'timberLight', 0.46, 0.34, 0.5, -1.12, F, -2.7, { ry: 0.1 }); b.box('matte', 'timberLight', 0.36, 0.26, 0.36, -1.1, F + 0.34, -2.68, { ry: -0.2 });
  plant(b, r, -3.28, 1.35, 1.05, 'terracotta', 'bush'); plant(b, r, -3.3, 0.72, 0.8, 'offWhite', 'spike'); plant(b, r, -1.12, 1.75, 1.0, 'blueDeep', 'spike'); plant(b, r, -1.1, 1.2, 0.8, 'terracotta', 'bush');
  plant(b, r, -9.15, 2.0, 1.0, 'terracotta', 'spike'); plant(b, r, -10.85, 2.0, 1.15, 'navy', 'bush'); plant(b, r, -10.3, 1.98, 0.85, 'terracotta', 'bush');
  // 小巷灯笼与横拉的小旗
  b.strut('metal', 'metalDark', [HOUSE.x1, 2.95, 0.3], [HOUSE.x1 + 0.5, 2.95, 0.3], 0.018); b.ball('lamp', 'lampRed', 0.2, HOUSE.x1 + 0.45, 2.58, 0.3, { sy: 1.3 }); for (const y of [2.31, 2.8]) b.cyl('matte', 'ink', 0.1, 0.1, 0.05, HOUSE.x1 + 0.45, y, 0.3);
  b.box('metal', 'metalDark', 0.12, 0.1, 0.2, SHOP.x0 - 0.06, 2.55, -2.2); b.ball('lamp', 'lampWarm', 0.09, SHOP.x0 - 0.16, 2.52, -2.2);

  b.at(-9.0, F, 2.95, 0.08, () => bicycle(b, 'brandTeal'));
  b.at(6.1, F, -5.0, 1.45, () => bicycle(b, 'redDeep'));

  // 红色圆筒邮筒
  b.at(3.35, F, 4.1, 0, () => { b.cyl('gloss', 'redDeep', 0.24, 0.26, 0.16, 0, 0, 0, { seg: 18 }); b.cyl('gloss', 'red', 0.2, 0.2, 1.0, 0, 0.16, 0, { seg: 18 }); b.cyl('gloss', 'red', 0.24, 0.24, 0.06, 0, 1.14, 0, { seg: 18 }); b.ball('gloss', 'red', 0.23, 0, 1.18, 0, { sy: 0.55, seg: 18 }); b.box('matte', 'ink', 0.22, 0.05, 0.03, 0, 0.98, 0.19); b.decal('poster', 'postmark', 0.15, 0.15, 0, 0.72, 0.203); });

  // 止まれ
  b.at(8.0, F, 2.75, 0, () => { b.cyl('metal', 'white', 0.03, 0.03, 2.5, 0, 0, 0, { seg: 8 }); b.place('gloss', 'redDeep', new THREE.CylinderGeometry(0.42, 0.42, 0.03, 3), 0, 2.45, 0.05, { rx: Math.PI / 2 }); b.decal('poster', 'stop', 0.42, 0.17, 0, 2.52, 0.072); });
  // 转角镜，抱在电线杆上，朝路口
  b.at(7.95, 0, 4.1, 0.62, () => { for (const y of [2.95, 3.2]) b.strut('gloss', 'orange', [0, y, 0], [0, y, 0.32], 0.025); b.cyl('gloss', 'orange', 0.46, 0.46, 0.07, 0, 3.045, 0.34, { rx: Math.PI / 2, seg: 28 }); b.place('mirror', 'white', new THREE.SphereGeometry(0.8, 24, 8, 0, Math.PI * 2, 0, 0.53), 0, 3.08, -0.31, { rx: Math.PI / 2 }); });

  // 护栏
  const guard = (xa, xb, z) => { const n = Math.round((xb - xa) / 1.5); for (let i = 0; i <= n; i++) b.cyl('gloss', 'white', 0.045, 0.045, 0.78, xa + ((xb - xa) * i) / n, F, z, { seg: 8 }); for (const y of [0.4, 0.74]) b.strut('gloss', 'white', [xa, F + y, z], [xb, F + y, z], 0.03, 6); };
  guard(-11.4, -5.4, 4.28); guard(-11.6, -1.0, 9.42); 
  for (const x of [4.5, 8.0]) { b.cyl('gloss', 'yellow', 0.05, 0.05, 0.72, x, F, 9.45, { seg: 10 }); b.cyl('gloss', 'ink', 0.056, 0.056, 0.1, x, F + 0.5, 9.45, { seg: 10 }); }

  // 长椅、石灯笼、矮石墙
  bench(b, -3.6, F, 10.75, Math.PI);
  stoneLantern(b, 0.6, F, 11.1, 0.1);
  for (let i = 0; i < 11; i++) { const s = 0.2 + r() * 0.16; b.ball('matte', r() > 0.5 ? 'concrete' : 'concreteDark', s, 2.4 + i * 0.52 + r() * 0.1, F + s * 0.35, 11.45 + (r() - 0.5) * 0.25, { seg: 7, seg2: 5, sy: 0.75, ry: r() * 7 }); }
  for (let i = 0; i < 10; i++) { const x = 2.6 + r() * 8.6, z = 10.75 + r() * 0.5; b.strut('matte', 'leafDark', [x, F, z], [x + 0.03, F + 0.24, z], 0.008, 4); b.ball('matte', ['white', 'yellow', 'pink'][i % 3], 0.045, x + 0.03, F + 0.25, z, { seg: 7, seg2: 5, sy: 0.6 }); }
  return b.build('street');
}
