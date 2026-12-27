import { HALF, KERB } from '../core/layout.js';
import { Batch } from '../core/batch.js';

// 注意：两个颜色不同的面不能落在同一平面上，否则会闪。改完跑 node tools/flicker.mjs

// 道床、枕木、钢轨，沿 x 铺满整个底座。top 是道床底面，rail 是轨面高
export function track(b, z, top, rail) {
  const S = HALF * 2;
  b.box('matte', 'ballast', S, 0.12, 2.7, 0, top, z);
  for (let x = -HALF + 0.3; x < HALF; x += 0.6) b.box('matte', 'timber', 0.22, 0.1, 2.0, x, top + 0.09, z);
  for (const s of [-1, 1]) { b.box('metal', 'rail', S, 0.1, 0.07, 0, rail - 0.1, z + s * 0.62); b.box('metal', 'rust', S - 0.02, 0.04, 0.14, 0, rail - 0.095, z + s * 0.62); }
}

// 接触网：支柱和两根线。y 是桥面高
export function catenary(b, z, y, xs) {
  for (const x of xs) {
    b.cyl('metal', 'steel', 0.07, 0.09, 4.6, x, y, z - 1.72, { seg: 8 });
    b.strut('metal', 'steel', [x, y + 4.3, z - 1.72], [x, y + 4.3, z + 0.2], 0.035); b.strut('metal', 'steel', [x, y + 3.8, z - 1.72], [x, y + 4.28, z - 0.3], 0.025);
    b.cyl('gloss', 'offWhite', 0.06, 0.06, 0.2, x, y + 4.08, z, { seg: 8 });
  }
  for (const h of [4.02, 4.45]) b.strut('matte', 'ink', [-HALF, y + h, z], [HALF, y + h, z], 0.014, 4);
  for (let x = -HALF + 1; x < HALF; x += 2) b.strut('matte', 'ink', [x, y + 4.02, z], [x, y + 4.45, z], 0.008, 4);
}

// 混凝土高架：桥墩、梁、护栏、轨道、接触网。piers 桥墩位置，trim 护栏颜色
export function buildViaduct({ z, half, under, top, rail, piers = [-7.2, 0, 7.2], trim = 'offWhite', extras = true }) {
  const b = new Batch(), S = HALF * 2;
  for (const x of piers) {
    b.box('matte', 'concrete', 1.05, under - 0.7 - KERB, 1.9, x, KERB, z, { r: 0.12, seg: 2 });
    b.extrudeX('matte', 'concrete', [[z - 0.95, under - 0.7], [z + 0.95, under - 0.7], [z + half - 0.15, under - 0.2], [z + half - 0.15, under + 0.02], [z - half + 0.15, under + 0.02], [z - half + 0.15, under - 0.2]], x - 0.52, x + 0.52);
    b.box('matte', 'concreteDark', 1.35, 0.25, 2.2, x, KERB, z);
  }
  catenary(b, z, top, piers.map((x) => x + 0.9));
  // 主梁 + 桥面 + 护栏
  for (const s of [-1, 1]) b.box('matte', 'concrete', S - 0.04, 0.55, 0.7, 0, under, z + s * 1.1);
  b.box('matte', 'concrete', S - 0.04, 0.25, half * 2 - 0.05, 0, top - 0.25, z); // 比护栏缩进一点
  for (const s of [-1, 1]) {
    b.box('matte', trim, S, 0.85, 0.14, 0, top - 0.1, z + s * (half - 0.07)); b.box('matte', 'concrete', S, 0.09, 0.24, 0, top + 0.75, z + s * (half - 0.07));
    for (let x = -HALF + 1.2; x < HALF; x += 2.4) b.box('matte', 'concreteDark', 0.03, 0.8, 0.02, x, top - 0.08, z + s * (half + 0.005));
  }
  track(b, z, top, rail);
  // 桥下：排水管、日光灯、限高牌
  for (const x of [piers[0], piers.at(-1)]) b.strut('metal', 'metalDark', [x + 0.6, KERB, z + 0.7], [x + 0.6, under, z + 0.7], 0.05);
  for (const x of [-3.6, 3.6, 10]) b.box('lamp', 'lampCool', 1.1, 0.06, 0.12, x, under - 0.09, z + 0.2);
  if (!extras) return b.build('viaduct');
  b.box('gloss', 'yellow', 3.4, 0.32, 0.06, 10.1, under - 0.34, z + half + 0.04); for (let i = 0; i < 8; i++) b.box('gloss', 'ink', 0.18, 0.34, 0.065, 8.65 + i * 0.42, under - 0.35, z + half + 0.04, { rz: 0 });
  // 桥下停的自行车棚栏
  for (let i = 0; i < 4; i++) b.torus('metal', 'steel', 0.35, 0.025, 2.4 + i * 0.7, KERB + 0.35, z + 0.4, { ry: Math.PI / 2 });
  return b.build('viaduct');
}
