import { HALF, ROAD, SHOP, HOUSE, TREE } from './layout.js';

// 路面、人行道、标线，画在一张俯视图上
export function ground({ g, k, r, X, Z, rect, pave, asphalt, turf, manhole, alpha }) {
  asphalt(-HALF, -HALF, HALF, HALF);
  // 路面补丁和轮迹
  rect('asphaltDark', -9.4, 5.1, -6.2, 6.6, 0.55); rect('asphaltDark', 9.1, -3.4, 10.6, -0.4, 0.5);
  for (const z of [5.7, 6.5, 7.5, 8.3]) rect('asphaltDark', -HALF, z - 0.14, ROAD.sideX, z + 0.14, 0.16);
  g.strokeStyle = alpha('ink', 0.22); g.lineWidth = 0.018 * k;
  for (let i = 0; i < 9; i++) { let x = -10 + r() * 21, z = 5 + r() * 3.8; g.beginPath(); g.moveTo(X(x), Z(z)); for (let j = 0; j < 7; j++) { x += (r() - 0.4) * 0.5; z += (r() - 0.5) * 0.4; g.lineTo(X(x), Z(z)); } g.stroke(); }

  // 后巷水泥地 + 人行道 + 小巷石板
  rect('backlane', -HALF, -HALF, ROAD.sideX, SHOP.z0);
  for (let x = -HALF; x < ROAD.sideX; x += 2.4) rect('concreteDark', x, -HALF, x + 0.03, SHOP.z0, 0.7);
  pave(-HALF, SHOP.z0, ROAD.sideX, ROAD.z0, 0.6, 0.3);
  pave(HOUSE.x1, SHOP.z0 - 1.6, SHOP.x0, SHOP.z1, 0.7, 0.7);
  // 盲道
  for (let x = -HALF; x < ROAD.sideX - 0.3; x += 0.3) {
    rect('paintWarn', x, 3.72, x + 0.285, 4.005, 0.92);
    for (let i = 0; i < 3; i++) rect('paving', x + 0.03, 3.77 + i * 0.09, x + 0.255, 3.795 + i * 0.09, 0.5);
  }
  // 南侧人行道与草地
  pave(-HALF, ROAD.z1, HALF, 10.35, 0.6, 0.3);
  turf(-HALF, 10.35, HALF, HALF);
  g.fillStyle = alpha('soil', 0.75); g.beginPath(); g.ellipse(X(TREE.x), Z(TREE.z + 0.35), 1.1 * k, 0.6 * k, 0, 0, 7); g.fill();

  // 路面标线
  {
    for (let z = 4.85; z < 9.0; z += 0.9) rect('paint', 5.0, z, 7.5, z + 0.45, 0.93);
    rect('paint', 4.2, 6.95, 4.5, 9.1, 0.9);
    for (let x = -11.5; x < 3.8; x += 1.7) rect('paint', x, 6.8, x + 0.95, 6.92, 0.85);
    rect('paint', -HALF, 4.68, 4.6, 4.78, 0.7); rect('paint', -HALF, 8.92, 4.0, 9.02, 0.7);
    rect('paint', 8.55, 3.3, 11.7, 3.62, 0.93); rect('paint', 8.5, -HALF, 8.6, 3.1, 0.7); rect('paint', 11.6, -HALF, 11.7, 3.1, 0.7);
  }
  g.save(); g.translate(X(10.1), Z(0.7)); g.scale(1, 1.75); g.fillStyle = alpha('paint', 0.93); g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = `900 ${0.98 * k}px "Hiragino Sans","Yu Gothic","Noto Sans CJK JP",sans-serif`;
  [...'止まれ'].forEach((ch, i) => g.fillText(ch, 0, (i - 1) * 1.02 * k)); g.restore();
  // 标线磨损
  for (let i = 0; i < 2600; i++) { g.fillStyle = alpha('asphalt', 0.5); const s = (0.02 + r() * 0.05) * k; g.fillRect(X(-HALF + r() * 24), Z(4.6 + r() * 4.5), s, s * 0.6); g.fillRect(X(8.4 + r() * 3.4), Z(-4 + r() * 8), s, s * 0.6); }
  for (const [x, z] of [[-1.2, 7.7], [9.4, 6.4], [-2.2, -1.2]]) manhole(x, z);
}
