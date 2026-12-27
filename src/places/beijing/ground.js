import { HALF, ROAD, STORE, GATE, TREES, RAIL } from './layout.js';

export function ground({ g, k, r, X, Z, rect, pave, asphalt, turf, manhole, alpha }) {
  const BRICK = ['brick', 'brickLight', 'brickDark'];
  rect('backlane', -HALF, -HALF, HALF, STORE.z0); asphalt(-HALF, ROAD.z0, HALF, ROAD.z1);
  // 路面：修补、裂缝、白边线
  rect('asphaltDark', -8.6, 5.0, -5.2, 6.4, 0.5); rect('asphaltDark', 1.2, 7.0, 4.6, 8.0, 0.45);
  g.strokeStyle = alpha('ink', 0.22); g.lineWidth = 0.018 * k; for (let i = 0; i < 8; i++) { let x = -10 + r() * 21, z = 4.9 + r() * 3.4; g.beginPath(); g.moveTo(X(x), Z(z)); for (let j = 0; j < 7; j++) { x += (r() - 0.4) * 0.5; z += (r() - 0.5) * 0.4; g.lineTo(X(x), Z(z)); } g.stroke(); }
  rect('paint', -HALF, 4.62, HALF, 4.72, 0.6); rect('paint', -HALF, 8.5, HALF, 8.6, 0.6);
  for (let x = 7.0; x < 11.4; x += 0.95) rect('paint', x, 4.95, x + 0.5, 8.3, 0.9);
  for (let i = 0; i < 1500; i++) { g.fillStyle = alpha('asphalt', 0.5); const s = (0.02 + r() * 0.05) * k; g.fillRect(X(-HALF + r() * 24), Z(4.5 + r() * 4.1), s, s * 0.6); }
  // 灰砖人行道，院门前和小巷用条石
  pave(-HALF, STORE.z0, HALF, ROAD.z0, 0.5, 0.25, BRICK); pave(GATE.x1, STORE.z0 - 1.4, STORE.x0, 1.2, 0.8, 0.4, ['stoneLight', 'curb', 'stoneDark']); pave(GATE.x0, GATE.z1, GATE.x1, ROAD.z0, 1.1, 0.5, ['stoneLight', 'curb', 'stoneDark']);
  pave(-HALF, ROAD.z1, HALF, HALF, 0.5, 0.25, BRICK);
  // 树池
  for (const t of TREES) { rect('stoneDark', t.x - 1.0, t.z - 0.95, t.x + 1.0, t.z + 0.95); rect('soil', t.x - 0.85, t.z - 0.8, t.x + 0.85, t.z + 0.8); }
  turf(-HALF, RAIL.z + RAIL.half + 0.1, HALF, STORE.z0 - 0.6);
  manhole(-1.0, 7.4); manhole(8.4, 3.2);
}
