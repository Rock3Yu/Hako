import { HALF } from '../core/layout.js';
import { Batch } from '../core/batch.js';

const CAR = 8.6, GAP = 0.45, CARS = 2;
export const TRAIN_LEN = CARS * CAR + (CARS - 1) * GAP;

// 两节编组的小电车，各沙盘换颜色和车顶。o：body stripe band skirt roof 颜色键，panto 受电弓，round 车顶更圆，stack 内燃机车头
function car(b, front, o) {
  const L = CAR, W = 2.36, { body, stripe, band = stripe, skirt = 'trainSkirt', roof = 'metal', doors = [-2.18, 2.18], windows = [-3.35, -1.02, 1.02, 3.35] } = o;
  b.box('trainBody', body, L, 2.35, W, 0, 0.62, 0, { r: 0.2, seg: 3 });
  b.box('trainBody', roof, L - 0.5, 0.22, W - 0.5, 0, 2.94, 0, { r: 0.08 });
  b.box('trainBody', stripe, L + 0.012, 0.3, W + 0.02, 0, 1.04, 0, { r: 0.12 });
  b.box('trainBody', band, L - 0.6, 0.07, W + 0.02, 0, 2.52, 0);
  b.box('trainBody', skirt, L - 0.4, 0.4, W - 0.3, 0, 0.3, 0);
  for (const x of [-2.2, 1.6]) b.box('trainBody', roof, 1.7, 0.22, 1.3, x, 3.12, 0, { r: 0.05 });
  for (const s of [-1, 1]) {
    const z = s * (W / 2 + 0.006);
    // 窗与门
    for (const x of windows) { b.box('trainBody', 'rubber', 1.18, 0.88, 0.02, x, 1.5, z); for (const k of [-0.28, 0.28]) b.box('trainGlow', 'windowWarm', 0.52, 0.76, 0.03, x + k, 1.56, z); }
    for (const x of doors) { b.box('trainBody', o.door ?? 'metal', 0.98, 1.92, 0.024, x, 0.68, z); for (const k of [-0.24, 0.24]) b.box('trainGlow', 'windowWarm', 0.34, 0.8, 0.034, x + k, 1.56, z); b.box('trainBody', 'rubber', 0.02, 1.9, 0.036, x, 0.69, z); }
    for (const x of [-2.7, 2.7]) for (const k of [-0.6, 0.6]) b.cyl('trainBody', 'rust', 0.3, 0.3, 0.1, x + k, 0.25, s * 0.62, { rx: Math.PI / 2, seg: 16 });
  }
  for (const x of [-2.7, 2.7]) b.box('trainBody', 'ink', 1.7, 0.3, 1.5, x, 0.22, 0);
  if (front) {
    const x = front * (L / 2 + 0.004);
    b.box('trainBody', 'rubber', 0.02, 0.95, 1.86, x, 1.5, 0); for (const k of [-0.62, 0, 0.62]) b.box('trainGlow', 'windowWarm', 0.03, 0.8, 0.52, x, 1.58, k);
    b.box('trainGlow', 'lampWarm', 0.03, 0.18, 0.8, x, 2.58, 0);
    for (const s of [-1, 1]) b.cyl('trainLamp', front > 0 ? 'lampCool' : 'lampRed', 0.12, 0.12, 0.04, x, 1.08, s * 0.8, { rz: Math.PI / 2, seg: 14 });
    b.box('trainBody', 'metalDark', 0.3, 0.16, 0.3, front * (L / 2 + 0.1), 0.38, 0);
  }
}

// rail 是轨面高，z 是线路位置
export function buildTrain({ z, rail, ...style }) {
  const b = new Batch();
  for (let i = 0; i < CARS; i++) b.at(((CARS - 1) / 2 - i) * (CAR + GAP), 0, 0, 0, () => car(b, i === 0 ? 1 : i === CARS - 1 ? -1 : 0, style));
  b.box('trainBody', 'rubber', GAP + 0.1, 1.9, 1.3, 0, 0.8, 0);
  // 受电弓
  if (style.panto !== false) {
    const px = (CAR + GAP) / 2 + 3.2;
    for (const s of [-1, 1]) { b.strut('trainBody', 'metalDark', [px - 0.5, 3.0, s * 0.35], [px + 0.25, 3.36, s * 0.3], 0.025); b.strut('trainBody', 'metalDark', [px + 0.25, 3.36, s * 0.3], [px - 0.2, 3.72, s * 0.3], 0.022); }
    b.box('trainBody', 'metalDark', 0.1, 0.03, 1.4, px - 0.2, 3.71, 0);
  }
  const g = b.build('train');
  g.position.set(-HALF * 4, rail, z);
  for (const m of g.children) m.frustumCulled = false;
  g.visible = false; g.userData.rail = rail;
  return g;
}
