import { HALF, RIVER, TEA, SWEETS, MAPLES, TERRACE, RAIL } from './layout.js';

export function ground({ g, k, r, X, Z, rect, pave, turf, alpha }) {
  const STONE = ['stoneLight', 'curb', 'stoneDark'];
  // 北岸石板路，店与店之间的小巷，屋后泥地
  rect('soil', -HALF, -HALF, HALF, RIVER.z0);
  for (let i = 0; i < 2600; i++) { g.fillStyle = alpha(r() > 0.5 ? 'soilDark' : 'timberLight', 0.12 + r() * 0.15); g.fillRect(X(-HALF + r() * 24), Z(-HALF + r() * 16), (0.03 + r() * 0.08) * k, 0.04 * k); }
  pave(-HALF, 0.9, HALF, RIVER.z0, 0.9, 0.42, STONE);
  pave(SWEETS.x1, TERRACE[0][0], TEA.x0, 0.9, 0.6, 0.6, STONE);
  rect('stoneLight', -HALF, 3.98, HALF, RIVER.z0); for (let x = -HALF; x < HALF; x += 1.1) rect('stoneDark', x, 3.98, x + 0.03, RIVER.z0, 0.8);
  // 通向茶田的石阶小路和鸟居前的参道
  pave(8.9, -5, 10.7, 1.2, 0.9, 0.45, STONE);
  turf(5.95, TERRACE[0][0], 8.9, 0.9); turf(10.7, TERRACE[0][0], HALF, 1.6);
  // 茶田的土、轨道旁的草
  turf(-HALF, TERRACE.at(-1)[0] - 0.6, HALF, TERRACE[0][0]); turf(-HALF, -HALF, HALF, RAIL.z0);
  // 南岸：草地和一条踩出来的小路
  turf(-HALF, RIVER.z1, HALF, HALF); pave(5.8, RIVER.z1, HALF, 11.45, 0.7, 0.38, STONE);
  for (const t of MAPLES) { g.fillStyle = alpha('soil', 0.7); g.beginPath(); g.ellipse(X(t.x), Z(t.z), 0.9 * k, 0.55 * k, 0, 0, 7); g.fill(); }
}
