import { POLES, KERB, HALF } from './layout.js';
import { Batch } from '../../core/batch.js';
import { wire } from '../../objects/props.js';

export function buildPoles() {
  const b = new Batch(), H = 8.6;
  POLES.forEach(([x, z], i) => {
    b.cyl('matte', 'concrete', 0.11, 0.17, H, x, KERB, z, { seg: 12 });
    const side = i === 3; // 侧街那根横担转向
    for (const y of [7.7, 8.25]) { if (side) b.box('metal', 'steel', 1.5, 0.08, 0.08, x, y, z); else b.box('metal', 'steel', 0.08, 0.08, 1.5, x, y, z); for (const s of [-0.62, 0, 0.62]) b.cyl('gloss', 'offWhite', 0.05, 0.065, 0.16, x + (side ? s : 0), y + 0.08, z + (side ? 0 : s), { seg: 8 }); }
    for (let k = 0; k < 9; k++) b.strut('metal', 'metalDark', [x - 0.24, 2.4 + k * 0.5, z], [x + 0.24, 2.4 + k * 0.5, z], 0.014, 5);
    for (let k = 0; k < 5; k++) b.cyl('matte', k % 2 ? 'ink' : 'yellow', 0.172, 0.174, 0.16, x, KERB + 0.35 + k * 0.16, z, { seg: 12, open: true });
  });
  // 变压器与路灯
  const [mx, mz] = POLES[1], [cx, cz] = POLES[2];
  for (const s of [-1, 1]) { b.cyl('gloss', 'offWhite', 0.24, 0.24, 0.72, mx + s * 0.36, 6.55, mz, { seg: 16 }); b.cyl('gloss', 'grey', 0.26, 0.26, 0.06, mx + s * 0.36, 7.27, mz, { seg: 16 }); }
  b.box('metal', 'steel', 1.3, 0.08, 0.3, mx, 6.45, mz);
  b.decal('poster', 'ad', 0.34, 0.98, mx, 2.2, mz + 0.185);
  for (const [x, z, dx, dz] of [[mx, mz, 0, 1.15], [cx, cz, 0.55, 1.0], [POLES[3][0], POLES[3][1], 1.1, 0]]) {
    b.strut('metal', 'steel', [x, 5.35, z], [x + dx, 5.7, z + dz], 0.035); b.at(x + dx, 5.62, z + dz, Math.atan2(dx, dz), () => { b.box('gloss', 'offWhite', 0.24, 0.1, 0.6, 0, 0.03, 0.12, { r: 0.03 }); b.box('lamp', 'lampWarm', 0.18, 0.03, 0.5, 0, 0.005, 0.12); });
  }
  // 主线
  for (const y of [7.86, 8.41]) for (const s of [-0.62, 0, 0.62]) {
    for (let i = 0; i < 2; i++) wire(b, [POLES[i][0], y, POLES[i][1] + s], [POLES[i + 1][0], y, POLES[i + 1][1] + s], 0.42 + (s + 0.6) * 0.1);
    wire(b, [POLES[2][0], y, POLES[2][1] + s], [POLES[3][0] + s, y, POLES[3][1]], 0.45);
  }
  for (const [y, s] of [[6.2, 0.5], [6.0, 0.62], [5.85, 0.7]]) { wire(b, [POLES[0][0], y, 4.32], [mx, y, mz + 0.12], s, 0.024); wire(b, [mx, y, mz + 0.12], [cx, y, cz + 0.12], s, 0.024); wire(b, [cx + 0.1, y, cz], [POLES[3][0] + 0.1, y, POLES[3][1]], s * 0.9, 0.024); }
  // 入户线
  wire(b, [mx, 6.1, mz], [-4.6, 5.45, 2.0], 0.25); wire(b, [mx, 6.0, mz], [-0.7, 3.9, 2.1], 0.35); wire(b, [cx, 5.9, cz], [7.1, 3.9, 0.3], 0.3); wire(b, [POLES[3][0], 7.7, POLES[3][1]], [HALF - 0.2, 6.9, -7.4], 0.2);
  return b.build('poles');
}
