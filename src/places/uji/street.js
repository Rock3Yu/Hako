import { BANK as F, SOUTH, RIVER, VENDING, POLES, BRIDGE, HALF, TEA, SWEETS, rng } from './layout.js';
import { Batch } from '../../core/batch.js';
import { bench, stoneLantern, bicycle, plant, crate, vendingBody, utilityPole, poleLamp, mainLines, wire } from '../../objects/props.js';

// 路边的小东西：贩卖机、石灯笼、鸟居、十三重塔、焙茶机
export function buildStreet() {
  const b = new Batch(), r = rng(4);
  vendingBody(b, VENDING[0], 'matchaDeep'); vendingBody(b, VENDING[1], 'timber');
  // 河边矮栏：石柱加竹竿
  const fence = (xa, xb) => { const n = Math.round((xb - xa) / 1.6); for (let i = 0; i <= n; i++) b.box('matte', 'stone', 0.14, 0.5, 0.14, xa + ((xb - xa) * i) / n, F, 4.12, { r: 0.02 }); for (const h of [0.22, 0.4]) b.strut('matte', 'bamboo', [xa, F + h, 4.12], [xb, F + h, 4.12], 0.028, 6); };
  fence(-11.8, BRIDGE.x - BRIDGE.half - 0.25); fence(BRIDGE.x + BRIDGE.half + 0.25, 11.8);
  stoneLantern(b, 3.0, F, 3.6, 0, 1.0); stoneLantern(b, 9.35, F, 3.2, 0, 1.1); stoneLantern(b, 5.5, SOUTH, 11.4, 0, 0.95);

  // 木鸟居和参道
  const tx = 9.8, tz = 0.9; for (const s of [-1, 1]) { b.cyl('matte', 'timber', 0.12, 0.15, 3.0, tx + s * 1.0, F, tz, { seg: 12 }); b.cyl('matte', 'ink', 0.17, 0.18, 0.28, tx + s * 1.0, F, tz, { seg: 12 }); }
  b.box('matte', 'timber', 2.7, 0.17, 0.15, tx, F + 2.38, tz); b.box('matte', 'timber', 3.1, 0.18, 0.22, tx, F + 2.95, tz); b.box('matte', 'timberDark', 3.3, 0.09, 0.3, tx, F + 3.13, tz); b.box('matte', 'timberDark', 0.24, 0.4, 0.08, tx, F + 2.55, tz);
  b.strut('matte', 'straw', [tx - 0.95, F + 2.28, tz + 0.1], [tx + 0.95, F + 2.28, tz + 0.1], 0.045); for (const x of [-0.5, 0, 0.5]) for (const k of [0, 1]) b.box('matte', 'white', 0.09, 0.13, 0.01, tx + x + k * 0.05, F + 2.1 - k * 0.11, tz + 0.11);
  for (const s of [-1, 1]) stoneLantern(b, tx + s * 1.25, F, -0.9, 0, 0.9);
  // 石塔：一层层往上收
  b.at(7.35, F, -2.9, 0, () => { b.box('matte', 'stoneDark', 1.2, 0.18, 1.2, 0, 0, 0, { r: 0.03 }); b.box('matte', 'stone', 0.8, 0.55, 0.8, 0, 0.18, 0, { r: 0.02 }); for (let i = 0; i < 9; i++) { const k = 1 - i * 0.062, y = 0.73 + i * 0.36; b.box('matte', 'stoneLight', 0.5 * k, 0.2, 0.5 * k, 0, y, 0); b.cyl('matte', i % 2 ? 'stone' : 'stoneDark', 0.42 * k, 0.78 * k, 0.16, 0, y + 0.19, 0, { seg: 4, ry: Math.PI / 4 }); } b.cyl('matte', 'stone', 0.03, 0.07, 0.6, 0, 3.95, 0, { seg: 8 }); for (let i = 0; i < 4; i++) b.cyl('matte', 'stoneDark', 0.085, 0.085, 0.035, 0, 4.08 + i * 0.1, 0, { seg: 10 }); });

  // 焙茶机：铁皮滚筒架在炉子上，冒着热气
  b.at(5.45, F, 2.45, 0, () => { b.box('matte', 'brickDark', 1.0, 0.55, 0.6, 0, 0, 0, { r: 0.03 }); b.box('lamp', 'lampRed', 0.4, 0.16, 0.02, 0, 0.14, 0.302); b.cyl('metal', 'metalDark', 0.27, 0.27, 0.95, 0, 0.32, 0, { rz: Math.PI / 2, seg: 18 }); for (const s of [-1, 1]) { b.cyl('metal', 'gold', 0.1, 0.1, 0.06, s * 0.5, 0.765, 0, { rz: Math.PI / 2 }); b.box('metal', 'ink', 0.05, 0.5, 0.08, s * 0.54, 0.5, 0); } b.strut('metal', 'ink', [0.56, 0.8, 0], [0.66, 0.8, 0], 0.02); b.strut('metal', 'ink', [0.66, 0.8, 0], [0.66, 0.98, 0], 0.02); });
  // 店旁的茶箱、竹篓、自行车
  for (const [x, y, z, ry] of [[-1.72, 0, 1.4, 0.1], [-1.7, 0.42, 1.38, -0.15], [-1.75, 0, 0.8, 0.05]]) b.at(x, F + y, z, ry, () => { b.box('matte', 'timberLight', 0.44, 0.42, 0.44, 0, 0, 0); b.box('matte', 'timber', 0.46, 0.05, 0.46, 0, 0.3, 0); b.decal('poster', 'chaKan', 0.2, 0.25, 0, 0.17, 0.225); });
  b.at(6.3, F, 0.35, 1.5, () => bicycle(b, 'matchaDeep')); crate(b, 'yellow', -3.45, F, -2.4, 1.5); plant(b, r, -3.5, 0.9, 0.9, 'navy', 'bush', F); plant(b, r, -1.75, -0.6, 0.8, 'terracotta', 'spike', F);

  // 南岸：长凳、石头、小花
  bench(b, -3.4, SOUTH, 11.2, Math.PI);
  for (let i = 0; i < 9; i++) { const s = 0.17 + r() * 0.14; b.ball('matte', r() > 0.5 ? 'stone' : 'stoneDark', s, 0.2 + i * 0.5, SOUTH + s * 0.3, 11.6 + (r() - 0.5) * 0.2, { seg: 7, seg2: 5, sy: 0.75, ry: r() * 7 }); }
  for (let i = 0; i < 14; i++) { const x = -1.8 + r() * 7, z = 10.75 + r() * 0.6; b.strut('matte', 'leafDark', [x, SOUTH, z], [x + 0.03, SOUTH + 0.24, z], 0.008, 4); b.ball('matte', ['white', 'lilac', 'yellow'][i % 3], 0.045, x + 0.03, SOUTH + 0.25, z, { seg: 7, seg2: 5, sy: 0.6 }); }
  // 浅滩上的白鹭
  b.at(-10.2, 0.05, 9.2, 0.7, () => { b.ball('matte', 'white', 0.15, 0, 0.62, 0, { sx: 1.5, sy: 0.85, rz: 0.25 }); b.strut('matte', 'white', [0.17, 0.68, 0], [0.26, 0.95, 0], 0.032); b.strut('matte', 'white', [0.26, 0.95, 0], [0.2, 1.12, 0], 0.028); b.ball('matte', 'white', 0.055, 0.23, 1.15, 0, { seg: 8 }); b.strut('matte', 'yellow', [0.27, 1.15, 0], [0.45, 1.12, 0], 0.012, 5); for (const k of [-0.05, 0.05]) b.strut('matte', 'ink', [0, 0, k], [0, 0.55, k], 0.012, 5); });
  return b.build('street');
}

export function buildPoles() {
  const b = new Batch(), H = 7.4, arms = [6.5, 7.05];
  POLES.forEach(([x, z], i) => utilityPole(b, x, F, z, { H, turn: i === 3, key: 'timber', band: false }));
  for (let i = 0; i < 2; i++) mainLines(b, [POLES[i][0], F, POLES[i][1]], [POLES[i + 1][0], F, POLES[i + 1][1]], arms);
  for (const h of arms) for (const s of [-0.62, 0, 0.62]) wire(b, [POLES[2][0], F + h + 0.2, POLES[2][1] + s], [POLES[3][0] + s, F + h + 0.2, POLES[3][1]], 0.45);
  for (const [y, s] of [[5.4, 0.5], [5.2, 0.62]]) for (let i = 0; i < 2; i++) wire(b, [POLES[i][0], F + y, POLES[i][1] + 0.12], [POLES[i + 1][0], F + y, POLES[i + 1][1] + 0.12], s, 0.024);
  wire(b, [POLES[1][0], F + 5.2, POLES[1][1]], [SWEETS.x1 - 0.4, SWEETS.eave + 0.35, SWEETS.z1 + 0.6], 0.2); wire(b, [POLES[1][0], F + 5.3, POLES[1][1]], [TEA.x0 + 0.3, TEA.eave - 0.3, TEA.z1 + 0.2], 0.2); wire(b, [POLES[3][0], F + 6.6, POLES[3][1]], [HALF - 0.1, F + 6.2, -9.5], 0.15);
  for (const i of [1, 2]) poleLamp(b, POLES[i][0], F + 4.1, POLES[i][1], i === 2 ? 0.6 : 0, -0.85);
  return b.build('poles');
}
