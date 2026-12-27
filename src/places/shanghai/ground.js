import { HALF, ROAD, LANE, CORNER, ARCH, TREES } from './layout.js';

export function ground({ g, k, r, X, Z, rect, pave, asphalt, turf, manhole, alpha }) {
  const GREY = ['paving', 'curb', 'pavingLine'], LANEWAY = ['stone', 'stoneLight', 'stoneDark'];
  asphalt(-HALF, -HALF, HALF, HALF);
  rect('asphaltDark', -3.4, 5.2, 0.8, 6.5, 0.45); rect('asphaltDark', 9.0, -8.4, 10.4, -5.2, 0.45); for (const z of [5.8, 6.5, 7.5, 8.2]) rect('asphaltDark', -HALF, z - 0.13, ROAD.sideX, z + 0.13, 0.15);
  rect('backlane', -HALF, -HALF, ROAD.sideX, LANE.z0); for (let x = -HALF; x < ROAD.sideX; x += 2.4) rect('concreteDark', x, -HALF, x + 0.03, LANE.z0, 0.7);
  pave(-HALF, LANE.z0, ROAD.sideX, ROAD.z0, 0.45, 0.45, GREY); pave(ARCH.x0, LANE.z0 - 1.6, ARCH.x1, 2.6, 0.7, 0.35, LANEWAY);
  // 红砖嵌边
  for (let x = -HALF; x < ROAD.sideX; x += 0.24) rect(r() > 0.5 ? 'brickRed' : 'brickRedDark', x + 0.01, 3.98, x + 0.23, 4.1, 0.85);
  pave(-HALF, ROAD.z1, HALF, HALF, 0.45, 0.45, GREY); turf(-HALF, 11.2, 4.5, HALF);
  for (const t of TREES) { rect('concreteDark', t.x - 0.95, t.z - 0.85, t.x + 0.95, t.z + 0.85); rect('soil', t.x - 0.82, t.z - 0.72, t.x + 0.82, t.z + 0.72); }
  // 标线：非机动车道、中线、停止线、斑马线
  for (let x = -11.7; x < 4.0; x += 1.7) rect('paint', x, 6.8, x + 0.95, 6.92, 0.85); rect('paint', -HALF, 5.55, 4.4, 5.64, 0.85); rect('paint', -HALF, 8.1, 4.4, 8.19, 0.85);
  for (let x = 5.0; x < 7.7; x += 0.9) rect('paint', x, 4.75, x + 0.45, 9.0, 0.93); rect('paint', 4.35, 4.75, 4.6, 6.7, 0.9);
  for (let z = -11.6; z < 3; z += 1.7) rect('paint', 10.1, z, 10.22, z + 0.95, 0.85); for (let x = 8.6; x < 11.8; x += 0.8) rect('paint', x, 2.2, x + 0.4, 3.9, 0.93);
  for (const x of [-9.4, -0.6]) { g.strokeStyle = alpha('paint', 0.9); g.lineWidth = 0.05 * k; for (const d of [-0.32, 0.32]) { g.beginPath(); g.arc(X(x + d), Z(5.1), 0.2 * k, 0, 7); g.stroke(); } g.beginPath(); g.moveTo(X(x - 0.32), Z(5.1)); g.lineTo(X(x - 0.05), Z(5.1)); g.lineTo(X(x + 0.18), Z(4.88)); g.lineTo(X(x - 0.12), Z(4.88)); g.stroke(); }
  for (let i = 0; i < 2300; i++) { g.fillStyle = alpha('asphalt', 0.5); const s = (0.02 + r() * 0.05) * k; g.fillRect(X(-HALF + r() * 24), Z(4.6 + r() * 4.5), s, s * 0.6); }
  manhole(-1.2, 7.6); manhole(9.4, 6.4); manhole(-2.8, -1.8);
}
