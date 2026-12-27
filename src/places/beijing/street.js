import { KERB as F, VENDING, POLES, HALF, STORE, GATE, TREES, COURT, rng } from './layout.js';
import { Batch } from '../../core/batch.js';
import { bicycle, plant, crate, vendingBody, utilityPole, poleLamp, mainLines, wire, flagPole } from '../../objects/props.js';

// 贩卖机、烤白薯车、三轮、象棋桌、鸟笼
export function buildStreet() {
  const b = new Batch(), r = rng(4);
  vendingBody(b, VENDING[0], 'orange'); vendingBody(b, VENDING[1], 'beamGreen');
  // 贩卖机背后的一截影壁
  b.box('matte', 'stone', 3.0, 0.3, 0.5, 6.95, F, 0.2); b.box('matte', 'brick', 2.8, 2.2, 0.32, 6.95, F + 0.3, 0.2); b.box('matte', 'brickLight', 2.9, 0.12, 0.42, 6.95, F + 2.5, 0.2); b.extrudeX('matte', 'tileGreyDark', [[-0.22, F + 2.62], [0.62, F + 2.62], [0.2, F + 2.98]], 5.45, 8.45); for (let i = 0; i <= 11; i++) for (const s of [-1, 1]) b.strut('matte', 'tileGrey', [5.5 + i * 0.265, F + 3.0, 0.2], [5.5 + i * 0.265, F + 2.66, 0.2 + s * 0.44], 0.045, 5);

  // 烤白薯：三轮车上架个铁皮桶
  b.at(9.9, F, 3.25, -0.15, () => {
    for (const s of [-1, 1]) { b.torus('matte', 'rubber', 0.3, 0.03, -0.35, 0.33, s * 0.42, { seg: 22 }); b.torus('metal', 'metal', 0.27, 0.01, -0.35, 0.33, s * 0.42, { seg: 22 }); for (let i = 0; i < 4; i++) { const a = (i * Math.PI) / 4; b.strut('metal', 'metal', [-0.35 - 0.27 * Math.cos(a), 0.33 - 0.27 * Math.sin(a), s * 0.42], [-0.35 + 0.27 * Math.cos(a), 0.33 + 0.27 * Math.sin(a), s * 0.42], 0.006, 3); } }
    b.box('matte', 'beamBlue', 1.4, 0.08, 0.8, -0.35, 0.5, 0); b.box('matte', 'beamBlue', 1.4, 0.14, 0.04, -0.35, 0.58, 0.38); b.torus('matte', 'rubber', 0.3, 0.03, 1.05, 0.33, 0, { seg: 22 }); b.strut('metal', 'beamBlue', [0.35, 0.54, 0], [0.95, 0.72, 0], 0.03); b.strut('metal', 'beamBlue', [1.05, 0.33, 0], [0.92, 0.95, 0], 0.025); b.strut('metal', 'metal', [0.9, 0.98, -0.28], [0.9, 0.98, 0.28], 0.016); b.box('matte', 'ink', 0.24, 0.07, 0.16, 0.5, 0.8, 0, { r: 0.02 }); b.strut('metal', 'metal', [0.5, 0.58, 0], [0.5, 0.82, 0], 0.02);
    b.cyl('metal', 'metalDark', 0.36, 0.36, 0.85, -0.5, 0.58, 0, { seg: 20 }); for (const y of [0.72, 1.3]) b.cyl('metal', 'rust', 0.372, 0.372, 0.04, -0.5, y, 0, { seg: 20 }); b.cyl('metal', 'ink', 0.13, 0.13, 0.02, -0.5, 1.43, 0); b.box('lamp', 'lampRed', 0.2, 0.09, 0.02, -0.5, 0.82, 0.36);
    for (let i = 0; i < 6; i++) { const a = i * 1.05; b.ball('matte', i % 2 ? 'terracotta' : 'brickRedDark', 0.075, -0.5 + Math.cos(a) * 0.25, 1.48, Math.sin(a) * 0.25, { sx: 1.6, ry: a, seg: 8 }); } b.box('matte', 'timberLight', 0.36, 0.22, 0.4, -0.95, 0.58, 0.1);
  });
  flagPole(b, 'flagB', 8.75, F, 3.7);

  // 小巷：平板三轮、花盆、白菜垛
  b.at(-2.45, F, -1.9, 1.5, () => bicycle(b, 'beamBlue')); b.at(-3.25, F, -2.6, 1.6, () => bicycle(b, 'ink'));
  for (let i = 0; i < 9; i++) { const row = i < 5 ? 0 : 1; b.ball('matte', i % 2 ? 'teaLight' : 'matchaPale', 0.17, -1.95, F + 0.15 + row * 0.24, 0.9 - (i - row * 5) * 0.3 - row * 0.15, { sz: 0.85, sy: 0.9, seg: 9 }); }
  plant(b, r, -3.6, 1.6, 0.95, 'beamBlue', 'bush'); plant(b, r, -6.95, 1.75, 0.9, 'terracotta', 'bush');
  // 墙根下的自行车
  b.at(-10.2, F, 3.0, 0.06, () => bicycle(b, 'gold')); b.at(-8.3, F, 2.95, -0.05, () => bicycle(b, 'beamGreen'));

  // 南边：银杏树下的象棋桌和小凳、鸟笼
  b.at(-3.4, F, 10.45, 0.12, () => { b.cyl('matte', 'stone', 0.17, 0.24, 0.55, 0, 0, 0, { seg: 12 }); b.cyl('matte', 'stoneLight', 0.52, 0.5, 0.08, 0, 0.55, 0, { seg: 22 }); b.decal('poster', 'chess', 0.56, 0.56, 0, 0.637, 0, { rx: -Math.PI / 2 }); for (const [x, z] of [[-0.95, 0], [0.95, 0], [0, 0.9]]) { b.cyl('matte', 'stone', 0.2, 0.22, 0.36, x, 0, z, { seg: 12 }); b.cyl('matte', 'stoneLight', 0.23, 0.23, 0.05, x, 0.36, z, { seg: 14 }); } b.cyl('gloss', 'white', 0.05, 0.04, 0.08, 0.38, 0.63, 0.12); b.cyl('gloss', 'beamGreen', 0.055, 0.06, 0.18, -0.38, 0.63, -0.14); });
  b.at(-5.45, F + 2.75, 10.35, 0, () => { b.cyl('matte', 'timber', 0.17, 0.17, 0.04, 0, -0.35, 0, { seg: 14 }); b.cyl('matte', 'timber', 0.17, 0.17, 0.025, 0, -0.02, 0, { seg: 14 }); for (let i = 0; i < 12; i++) { const a = (i * Math.PI) / 6; b.strut('matte', 'timberLight', [Math.cos(a) * 0.165, -0.33, Math.sin(a) * 0.165], [Math.cos(a) * 0.165, 0, Math.sin(a) * 0.165], 0.007, 3); b.strut('matte', 'timberLight', [Math.cos(a) * 0.165, 0, Math.sin(a) * 0.165], [0, 0.13, 0], 0.007, 3); } b.strut('metal', 'metalDark', [0, 0.13, 0], [0, 0.55, 0], 0.01); b.ball('matte', 'gold', 0.05, 0.02, -0.2, 0, { sz: 1.4 }); });
  // 路边的石墩和矮栏
  for (const x of [4.4, 5.6, 11.5]) { b.cyl('matte', 'stone', 0.2, 0.24, 0.42, x, F, 9.15, { seg: 14 }); b.ball('matte', 'stoneLight', 0.2, x, F + 0.45, 9.15, { sy: 0.55 }); }
  const rail = (xa, xb, z) => { const n = Math.round((xb - xa) / 1.4); for (let i = 0; i <= n; i++) b.box('gloss', 'white', 0.06, 0.72, 0.06, xa + ((xb - xa) * i) / n, F, z); for (const y of [0.2, 0.62]) b.box('gloss', 'white', xb - xa, 0.05, 0.04, (xa + xb) / 2, F + y, z); for (let x = xa + 0.2; x < xb; x += 0.2) b.box('gloss', 'white', 0.025, 0.42, 0.025, x, F + 0.22, z); }; rail(-11.6, 3.2, 9.05);
  // 路牌、垃圾桶
  b.at(8.9, F, 9.6, 0, () => { for (const s of [-1, 1]) b.cyl('metal', 'metalDark', 0.03, 0.03, 1.9, s * 0.4, 0, 0, { seg: 8 }); b.box('gloss', 'blueDeep', 0.96, 0.52, 0.05, 0, 1.4, 0); b.decal('poster', 'sheet', 0.92, 0.48, 0, 1.66, 0.031); b.decal('poster', 'sheet', 0.92, 0.48, 0, 1.66, -0.031, { ry: Math.PI }); });
  for (const [i, k] of ['beamGreen', 'metalDark'].entries()) { b.box('gloss', k, 0.4, 0.8, 0.4, 1.6 + i * 0.46, F, 10.9, { r: 0.05 }); b.box('matte', 'ink', 0.24, 0.07, 0.01, 1.6 + i * 0.46, F + 0.6, 11.105); }
  crate(b, 'haw', 5.95, F, 1.75, 0.2);
  for (let i = 0; i < 5; i++) plant(b, r, 5.6 + i * 0.72, 11.2, 0.85 + (i % 2) * 0.15, ['terracotta', 'brickDark', 'beamBlue'][i % 3], i % 2 ? 'spike' : 'bush');
  return b.build('street');
}

export function buildPoles() {
  const b = new Batch(), H = 7.2, arms = [6.3, 6.85];
  POLES.forEach(([x, z], i) => utilityPole(b, x, F, z, { H, turn: i === 3, key: i === 1 ? 'concrete' : 'timber', band: false }));
  for (let i = 0; i < 2; i++) mainLines(b, [POLES[i][0], F, POLES[i][1]], [POLES[i + 1][0], F, POLES[i + 1][1]], arms, 0.5);
  for (const h of arms) for (const s of [-0.62, 0, 0.62]) wire(b, [POLES[2][0], F + h + 0.2, POLES[2][1] + s], [POLES[3][0] + s, F + h + 0.2, POLES[3][1]], 0.5);
  for (const [y, s] of [[5.2, 0.55], [5.0, 0.7], [4.85, 0.62]]) for (let i = 0; i < 2; i++) wire(b, [POLES[i][0], F + y, POLES[i][1] + 0.12], [POLES[i + 1][0], F + y, POLES[i + 1][1] + 0.12], s, 0.024);
  const p = POLES[1]; b.box('metal', 'metalDark', 0.4, 0.55, 0.24, p[0] + 0.02, F + 4.3, p[1] - 0.22); b.box('metal', 'grey', 0.7, 0.9, 0.5, p[0], F + 5.35, p[1] - 0.36, { r: 0.04 });
  wire(b, [p[0], F + 5.0, p[1]], [GATE.x1 - 0.3, GATE.eave + 0.25, GATE.z1 + 0.4], 0.2); wire(b, [p[0], F + 4.9, p[1]], [STORE.x0 + 0.4, STORE.eave + 0.1, STORE.z1 + 0.35], 0.25); wire(b, [POLES[0][0], F + 5.0, POLES[0][1]], [COURT.x0 + 0.5, COURT.eave + 0.1, COURT.z1 + 0.3], 0.15);
  poleLamp(b, p[0], F + 4.0, p[1], 0, 0.95); poleLamp(b, POLES[2][0], F + 4.0, POLES[2][1], 0.6, 0.85);
  return b.build('poles');
}
