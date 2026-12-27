import { KERB as F, VENDING, POLES, HALF, CORNER, LANE, ROAD, rng } from './layout.js';
import { Batch } from '../../core/batch.js';
import { bicycle, plant, bench, vendingBody, utilityPole, poleLamp, mainLines, wire } from '../../objects/props.js';

export function buildStreet() {
  const b = new Batch(), r = rng(4);
  vendingBody(b, VENDING[0], 'metroBlue'); vendingBody(b, VENDING[1], 'brandCream');
  // 绿邮筒
  b.at(-7.35, F, 3.35, 0, () => { b.cyl('matte', 'concreteDark', 0.27, 0.27, 0.08, 0, 0, 0, { seg: 20 }); b.cyl('gloss', 'beamGreen', 0.23, 0.23, 1.05, 0, 0.08, 0, { seg: 20 }); b.cyl('gloss', 'beamGreen', 0.27, 0.27, 0.08, 0, 1.13, 0, { seg: 20 }); b.ball('gloss', 'beamGreen', 0.245, 0, 1.2, 0, { sy: 0.4, seg: 20 }); b.box('matte', 'ink', 0.24, 0.035, 0.03, 0, 0.94, 0.22); b.box('gloss', 'gold', 0.2, 0.12, 0.02, 0, 0.7, 0.228); });
  // 停在路边的自行车
  for (const [x, k, a] of [[-10.5, 'yellow', 1.45], [-9.85, 'yellow', 1.5], [-9.2, 'metroBlue', 1.42]]) b.at(x, F, 3.1, a, () => bicycle(b, k));
  b.at(-3.55, F, -1.5, 1.5, () => bicycle(b, 'shutter')); b.at(7.6, F, -0.9, 1.57, () => bicycle(b, 'ink'));
  // 弄堂里：花盆、竹椅、小方桌
  for (const [x, z, k, kind] of [[-1.85, 0.0, 'terracotta', 'bush'], [-1.8, -0.75, 'metroBlue', 'spike'], [-1.85, -3.1, 'terracotta', 'bush'], [-3.8, -3.3, 'brickDark', 'spike']]) plant(b, r, x, z, 0.85, k, kind);
  b.at(-2.0, F, -1.9, -1.4, () => { b.box('matte', 'bamboo', 0.42, 0.04, 0.4, 0, 0.36, 0); for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.strut('matte', 'bamboo', [sx * 0.19, 0, sz * 0.18], [sx * 0.19, sz < 0 ? 0.86 : 0.38, sz * 0.18], 0.02, 6); for (const y of [0.52, 0.66, 0.8]) b.strut('matte', 'bamboo', [-0.19, y, -0.18], [0.19, y, -0.18], 0.018, 6); });
  // 路牌、垃圾桶、消防栓
  b.at(7.75, F, 3.1, 0.5, () => { b.cyl('metal', 'metalDark', 0.035, 0.04, 2.5, 0, 0, 0, { seg: 8 }); b.box('gloss', 'blueDeep', 1.04, 0.48, 0.05, 0.1, 2.0, 0.05); b.decal('poster', 'road', 1.0, 0.44, 0.1, 2.24, 0.081); b.decal('poster', 'road', 1.0, 0.44, 0.1, 2.24, 0.019, { ry: Math.PI }); });
  b.at(4.0, F, 9.95, 0, () => { for (const [i, k] of ['metroBlue', 'metalDark'].entries()) { b.box('gloss', k, 0.42, 0.82, 0.4, i * 0.47, 0, 0, { r: 0.04 }); b.box('matte', 'ink', 0.26, 0.07, 0.01, i * 0.47, 0.6, -0.206); b.box('matte', 'ink', 0.26, 0.07, 0.01, i * 0.47, 0.6, 0.206); } });
  b.at(6.8, F, 10.1, 0, () => { b.cyl('gloss', 'haw', 0.12, 0.14, 0.6, 0, 0, 0, { seg: 14 }); b.ball('gloss', 'haw', 0.13, 0, 0.6, 0, { sy: 0.7 }); b.cyl('gloss', 'haw', 0.07, 0.07, 0.38, 0, 0.2, 0, { rz: Math.PI / 2, seg: 10 }); b.cyl('metal', 'metal', 0.05, 0.05, 0.42, 0, 0.21, 0, { rz: Math.PI / 2, seg: 10 }); });
  // 南边：长椅、矮铁栏、一排绿篱
  bench(b, -3.4, F, 10.6, Math.PI, 'shutter'); bench(b, 0.6, F, 10.6, Math.PI, 'shutter');
  for (let i = 0; i < 13; i++) { const x = -11.5 + i * 1.28; b.box('matte', i % 2 ? 'planeA' : 'planeD', 1.24, 0.5, 0.44, x + 0.05, F, 11.62, { r: 0.1 }); }
  for (let x = -11.6; x < 4.2; x += 0.24) b.strut('metal', 'ink', [x, F, 11.28], [x, F + 0.38, 11.28], 0.012, 4); b.strut('metal', 'ink', [-11.6, F + 0.38, 11.28], [4.2, F + 0.38, 11.28], 0.018, 5);
  // 斑马线口的石墩
  for (const [x, z] of [[4.6, 4.2], [8.0, 9.55], [4.6, 9.55]]) { b.cyl('matte', 'stone', 0.16, 0.19, 0.5, x, F, z, { seg: 14 }); b.ball('matte', 'stoneLight', 0.16, x, F + 0.5, z, { sy: 0.6 }); }
  return b.build('street');
}

export function buildPoles() {
  const b = new Batch(), H = 7.5, arms = [6.6, 7.15];
  POLES.forEach(([x, z], i) => utilityPole(b, x, F, z, { H, turn: i === 3, key: 'concrete' }));
  for (let i = 0; i < 2; i++) mainLines(b, [POLES[i][0], F, POLES[i][1]], [POLES[i + 1][0], F, POLES[i + 1][1]], arms, 0.45);
  for (const h of arms) for (const s of [-0.62, 0, 0.62]) wire(b, [POLES[2][0], F + h + 0.2, POLES[2][1] + s], [POLES[3][0] + s, F + h + 0.2, POLES[3][1]], 0.4);
  for (const [y, s] of [[5.75, 0.5], [5.55, 0.62]]) for (let i = 0; i < 2; i++) wire(b, [POLES[i][0], F + y, POLES[i][1] + 0.12], [POLES[i + 1][0], F + y, POLES[i + 1][1] + 0.12], s, 0.024);
  const p = POLES[1]; b.box('metal', 'metalDark', 0.36, 0.5, 0.22, p[0], F + 1.5, p[1] + 0.24);
  wire(b, [p[0], F + 5.6, p[1]], [LANE.x1 - 0.2, LANE.eave - 0.3, LANE.z1 + 0.13], 0.2); wire(b, [p[0], F + 5.5, p[1]], [CORNER.x0 + 0.7, 5.75, CORNER.z1 + 0.05], 0.2);
  poleLamp(b, p[0], F + 4.4, p[1], 0, 1.0); poleLamp(b, POLES[2][0], F + 4.4, POLES[2][1], 0.5, 0.9); poleLamp(b, POLES[0][0], F + 4.4, POLES[0][1], 0.4, 0.9);
  return b.build('poles');
}
