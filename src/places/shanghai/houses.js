import * as THREE from 'three';
import { LANE, ARCH, CORNER, KERB as F, rng } from './layout.js';
import { Batch } from '../../core/batch.js';
import { gableRoof } from '../../objects/roof.js';
import { glassFront, createGoods, slidingDoors } from '../../objects/store.js';
import { hingedDoor } from '../../objects/doors.js';
import { plant, flagPole } from '../../objects/props.js';

const RED = { tile: 'roofRed', dark: 'roofRedDark', under: 'timberDark', gap: 0.26, r: 0.055 }, FOOD = ['deco', 'terracotta', 'yellow', 'haw', 'cream', 'mint', 'metroBlue', 'white', 'orange', 'decoDeep', 'pink'];

// 清水红砖：只画横缝，隔几层夹一条青砖
function bricks(b, x0, x1, y0, y1, z) { for (let y = y0 + 0.17; y < y1; y += 0.17) b.box('matte', 'brickRedDark', x1 - x0, 0.014, 0.012, (x0 + x1) / 2, y, z); }

// 石库门里弄：两开间，石头门框、黑漆大门，楼上百叶窗和老虎窗
export function buildLane() {
  const { x0, x1, z0, z1, eave, ridge } = LANE, b = new Batch(), r = rng(8), w = x1 - x0, d = z1 - z0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, y2 = 3.25;
  b.box('matte', 'stoneDark', w + 0.1, 0.45, d + 0.1, cx, F, cz); b.box('matte', 'brickRed', w, eave - F, d, cx, F, cz);
  bricks(b, x0, x1, F + 0.45, eave - 0.2, z1 + 0.002); bricks(b, x0, x1, F + 0.45, eave - 0.2, z0 - 0.002); for (const s of [-1, 1]) b.at(s > 0 ? x1 + 0.002 : x0 - 0.002, 0, cz, Math.PI / 2, () => bricks(b, -d / 2, d / 2, F + 0.45, eave - 0.2, 0));
  // 石头腰线和檐口线
  for (const [y, h, o] of [[y2, 0.16, 0.08], [eave - 0.22, 0.2, 0.12]]) b.box('matte', 'stoneLight', w + o * 2, h, d + o * 2, cx, y, cz);
  for (const x of [x0 + 0.12, x1 - 0.12]) b.box('matte', 'stoneLight', 0.26, eave - F - 0.3, 0.1, x, F, z1 + 0.03); b.box('matte', 'stoneLight', 0.26, eave - y2 - 0.3, 0.1, cx, y2 + 0.1, z1 + 0.03);
  gableRoof(b, { x0, x1, z0, z1, eave, ridge, over: 0.42, side: 0.16, rows: 9, wall: 'brickRed', style: RED });
  // 石库门
  const gate = (x) => {
    b.box('matte', 'stoneLight', 0.28, 2.55, 0.26, x - 0.78, F, z1 + 0.1); b.box('matte', 'stoneLight', 0.28, 2.55, 0.26, x + 0.78, F, z1 + 0.1); b.box('matte', 'stoneLight', 2.0, 0.3, 0.32, x, F + 2.4, z1 + 0.12); b.box('matte', 'stone', 2.2, 0.09, 0.4, x, F + 2.7, z1 + 0.15);
    for (const s of [-1, 1]) b.box('matte', 'stone', 0.36, 0.16, 0.32, x + s * 0.78, F + 2.26, z1 + 0.13);
    // 半圆门楣，里面一朵卷草
    b.place('matte', 'stoneLight', new THREE.CylinderGeometry(0.86, 0.86, 0.16, 24, 1, false, Math.PI / 2, Math.PI), x, F + 2.79, z1 + 0.1, { rx: Math.PI / 2 }); b.torus('matte', 'stone', 0.82, 0.045, x, F + 2.79, z1 + 0.19, { seg: 24, arc: Math.PI });
    b.ball('matte', 'stone', 0.17, x, F + 3.08, z1 + 0.18, { sz: 0.4 }); for (const s of [-1, 1]) { b.torus('matte', 'stone', 0.15, 0.035, x + s * 0.34, F + 2.98, z1 + 0.185, { seg: 16 }); b.ball('matte', 'stone', 0.07, x + s * 0.58, F + 2.92, z1 + 0.185, { sz: 0.5 }); }
    b.box('gloss', 'gateBlack', 1.3, 2.3, 0.08, x, F + 0.1, z1 + 0.02); b.decal('poster', 'inside', 1.26, 2.24, x, F + 1.24, z1 + 0.066); b.box('matte', 'stone', 1.5, 0.12, 0.42, x, F, z1 + 0.24);
  };
  gate(-9.55);
  const door = hingedDoor(-9.55, F + 0.12, z1 + 0.09, 0.635, (p, s) => { p.box('gloss', 'gateBlack', 0.63, 2.24, 0.03, -s * 0.316, 0, 0); p.decal('poster', 'gateDoor', 0.62, 2.23, -s * 0.316, 1.12, 0.021, { part: s < 0 ? [0, 0.5] : [0.5, 1] }); }, { swing: -1.42, flat: true }); // 点一下朝里打开
  // 楼下的窗，铁栅
  b.box('matte', 'stoneLight', 1.4, 1.5, 0.1, -7.4, F + 0.9, z1 + 0.02); b.decal('window', 'shutterWin', 1.16, 1.26, -7.4, F + 1.65, z1 + 0.076); for (let i = 0; i < 6; i++) b.strut('metal', 'ink', [-7.9 + i * 0.2, F + 1.02, z1 + 0.14], [-7.9 + i * 0.2, F + 2.28, z1 + 0.14], 0.013, 4);
  // 楼上：百叶窗
  for (const x of [-10.15, -8.35, -6.95, -5.1]) {
    b.box('matte', 'stoneLight', 1.06, 0.12, 0.18, x, y2 + 0.48, z1 + 0.07); b.box('matte', 'stoneLight', 1.06, 0.14, 0.14, x, y2 + 1.98, z1 + 0.05); b.box('matte', 'timberDark', 0.94, 1.4, 0.08, x, y2 + 0.59, z1 + 0.02); b.decal('window', 'shutterWin', 0.88, 1.32, x, y2 + 1.29, z1 + 0.066);
    for (const s of [-1, 1]) { b.box('matte', 'shutter', 0.36, 1.36, 0.05, x + s * 0.68, y2 + 0.61, z1 + 0.07); for (let k = 0; k < 9; k++) b.box('matte', 'beamGreen', 0.29, 0.03, 0.03, x + s * 0.68, y2 + 0.7 + k * 0.14, z1 + 0.1); }
  }
  // 小铁阳台，摆花
  b.box('matte', 'stoneLight', 1.7, 0.1, 0.62, -5.1, y2 + 0.36, z1 + 0.33); for (let i = 0; i <= 10; i++) b.strut('metal', 'ink', [-5.9 + i * 0.16, y2 + 0.46, z1 + 0.6], [-5.9 + i * 0.16, y2 + 1.1, z1 + 0.6], 0.012, 4); for (const s of [-1, 1]) b.strut('metal', 'ink', [-5.1 + s * 0.8, y2 + 1.1, z1], [-5.1 + s * 0.8, y2 + 1.1, z1 + 0.6], 0.018, 5); b.strut('metal', 'ink', [-5.9, y2 + 1.1, z1 + 0.6], [-4.3, y2 + 1.1, z1 + 0.6], 0.022, 6);
  for (const [i, x] of [-5.65, -5.2, -4.65].entries()) plant(b, r, x, z1 + 0.42, 0.62, ['terracotta', 'metroBlue', 'terracotta'][i], i % 2 ? 'spike' : 'bush', y2 + 0.46);
  // 老虎窗
  for (const x of [-9.4, -6.2]) b.at(x, 0, z1 - 0.95, 0, () => { b.box('matte', 'plaster', 1.05, 1.0, 1.3, 0, eave + 0.18, -0.25); b.box('matte', 'timberDark', 0.84, 0.72, 0.05, 0, eave + 0.36, 0.41); b.decal('window', 'shutterWin', 0.76, 0.64, 0, eave + 0.72, 0.441); for (const s of [-1, 1]) b.box('matte', 'roofRedDark', 0.8, 0.09, 1.6, s * 0.32, eave + 1.25, -0.2, { rz: -s * 0.52 }); b.box('matte', 'roofRed', 0.12, 0.1, 1.64, 0, eave + 1.47, -0.2); });
  // 山墙朝弄堂的一面：窗、空调、落水管；背面的窗
  for (const [y, z, art] of [[y2 + 1.3, -2.6, 'shutterWin'], [y2 + 1.3, -0.4, 'shutterWin'], [F + 1.7, -2.4, 'frosted']]) for (const s of [-1, 1]) { const x = s > 0 ? x1 : x0; b.box('matte', 'stoneLight', 0.1, 1.3, 1.08, x + s * 0.01, y - 0.65, z); b.decal('window', art, 0.86, 1.08, x + s * 0.066, y, z, { ry: (s * Math.PI) / 2 }); }
  for (const x of [-10, -7.7, -5.4]) for (const y of [F + 1.75, y2 + 1.3]) { b.box('matte', 'stoneLight', 1.06, 1.3, 0.1, x, y - 0.65, z0 - 0.01); b.decal('window', 'shutterWin', 0.84, 1.08, x, y, z0 - 0.066, { ry: Math.PI }); }
  b.box('gloss', 'offWhite', 0.34, 0.6, 0.84, x1 + 0.24, 2.75, -1.45, { r: 0.03 }); b.decal('poster', 'fan', 0.52, 0.52, x1 + 0.414, 3.06, -1.55, { ry: Math.PI / 2 }); b.strut('metal', 'metalDark', [x1 + 0.07, F, z0 + 0.3], [x1 + 0.07, eave - 0.2, z0 + 0.3], 0.045);
  plant(b, r, -10.95, 1.65, 1, 'terracotta', 'bush'); plant(b, r, -8.25, 1.6, 0.9, 'metroBlue', 'spike');

  // 弄堂口：石拱牌坊，晾衣竿横在两栋楼之间
  { const { x0: ax, x1: bx, z } = ARCH, mid = (ax + bx) / 2, W = bx - ax, s = new THREE.Shape(); s.moveTo(ax, F); s.lineTo(ax, 4.5); s.lineTo(bx, 4.5); s.lineTo(bx, F); s.lineTo(bx - 0.42, F); s.lineTo(bx - 0.42, 2.35); s.absarc(mid, 2.35, W / 2 - 0.42, 0, Math.PI, false); s.lineTo(ax + 0.42, F); s.closePath();
    b.add('matte', 'stoneLight', new THREE.ExtrudeGeometry(s, { depth: 0.5, bevelEnabled: false, curveSegments: 16 }).translate(0, 0, z - 0.45));
    b.torus('matte', 'stone', W / 2 - 0.36, 0.05, mid, 2.35, z + 0.06, { seg: 28, arc: Math.PI });
    for (const sx of [-1, 1]) { b.box('matte', 'stone', 0.3, 2.3, 0.12, mid + sx * (W / 2 - 0.2), F, z + 0.08); b.box('matte', 'stone', 0.4, 0.14, 0.2, mid + sx * (W / 2 - 0.2), 2.4, z + 0.1); }
    b.box('matte', 'stone', W, 0.12, 0.66, mid, 4.5, z - 0.2); b.extrudeX('matte', 'stoneLight', [[z - 0.42, 4.62], [z + 0.02, 4.62], [z + 0.02, 4.72], [z - 0.42, 4.72]], ax + 0.2, bx - 0.2);
    const ped = new THREE.Shape(); ped.moveTo(mid - 1.0, 4.72); ped.lineTo(mid + 1.0, 4.72); ped.quadraticCurveTo(mid + 0.45, 4.9, mid, 5.35); ped.quadraticCurveTo(mid - 0.45, 4.9, mid - 1.0, 4.72); b.add('matte', 'stoneLight', new THREE.ExtrudeGeometry(ped, { depth: 0.36, bevelEnabled: false }).translate(0, 0, z - 0.39)); b.ball('matte', 'stone', 0.12, mid, 5.4, z - 0.2);
    b.decal('poster', 'arch', 1.5, 0.34, mid, 4.08, z + 0.058); b.decal('poster', 'year', 0.5, 0.19, mid, 4.87, z - 0.022); }
  [[5.0, -1.0], [4.55, -2.5]].forEach(([y, z], n) => { b.strut('matte', 'bamboo', [ARCH.x0 - 0.05, y, z], [ARCH.x1 + 0.05, y, z], 0.028); let x = ARCH.x0 + 0.2; for (const [k, cw, ch] of n ? [['white', 0.5, 0.7], ['metroBlue', 0.42, 0.62], ['pink', 0.34, 0.5], ['cream', 0.62, 0.8]] : [['haw', 0.46, 0.6], ['white', 0.6, 0.85], ['navy', 0.38, 0.75], ['mint', 0.44, 0.55]]) { b.decal('cloth', 'blank', cw, ch, x + cw / 2, y - 0.03 - ch / 2, z, { tint: k, segX: 2, segY: 4 }); x += cw + 0.1; } });
  const group = b.build('house'); group.add(door.group); group.userData.doors = [{ box: [-10.25, F, z1 - 0.1, -8.85, F + 2.4, z1 + 0.36], set: door.set, sound: 'creak' }];
  return group;
}

// 装饰艺术风格的转角公寓：右前角是圆的，一楼是「弄口食品店」
export function buildCorner() {
  const { x0, x1, z0, z1, R, top, floor, doorX } = CORNER, b = new Batch(), cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, w = x1 - x0, d = z1 - z0;
  // 圆角的平面轮廓，往外扩 o
  const plan = (o) => { const s = new THREE.Shape(), back = o < 0.1 ? o * 0.5 : 0.05 + (o - 0.6) * 0.4, a = x0 - back, c = x1 + o, f = -(z1 + o), k = -z0 + back; s.moveTo(a, f); s.lineTo(c - R, f); s.absarc(c - R, f + R, R, -Math.PI / 2, 0, false); s.lineTo(c, k); s.lineTo(a, k); s.closePath(); return s; };
  const slab = (mat, key, o, y, h) => b.add(mat, key, new THREE.ExtrudeGeometry(plan(o), { depth: h, bevelEnabled: false, curveSegments: 14 }).rotateX(-Math.PI / 2).translate(0, y, 0));
  slab('matte', 'stoneDark', 0.03, F, 0.14); slab('matte', 'deco', 0, floor, top - floor);
  // 一楼：后墙、侧墙和圆角实墙，前面玻璃
  b.box('matte', 'deco', w, floor - F - 0.14, 0.2, cx, F + 0.14, z0 + 0.1); b.box('matte', 'deco', 0.2, floor - F - 0.14, d - 0.2, x0 + 0.1, F + 0.14, cz + 0.1); b.box('matte', 'deco', 0.2, floor - F - 0.14, 1.6, x1 - 0.1, F + 0.14, z0 + 0.8);
  b.box('matte', 'deco', w - 0.4, 0.4, 0.2, cx - 0.4, floor - 0.4, z1 - 0.32);
  // 横向线脚、圆角一圈圈的条带，是这种老公寓的样子
  for (const y of [floor, floor + 0.16]) slab('matte', 'decoTrim', 0.09, y, 0.09); for (const y of [4.02, 5.5, 5.66, 5.82]) slab('matte', 'decoTrim', 0.045, y, 0.07); slab('matte', 'decoTrim', 0.12, top - 0.02, 0.16); slab('matte', 'deco', 0.02, top + 0.14, 0.34); slab('matte', 'decoDeep', 0.05, top + 0.48, 0.05); slab('matte', 'roofGrey', -0.2, top + 0.485, 0.05);
  for (const x of [x0 + 1.15, x0 + 3.2, x0 + 5.25]) { b.box('matte', 'decoDeep', 1.72, 1.22, 0.08, x, 4.16, z1 + 0.01); b.decal('window', 'decoWin', 1.62, 1.1, x, 4.77, z1 + 0.056); }
  for (let i = 0; i < 4; i++) { const a = -0.02 + (i + 0.5) * (Math.PI / 8), px = x1 - R + Math.sin(a) * (R + 0.012), pz = z1 - R + Math.cos(a) * (R + 0.012); b.at(px, 4.16, pz, a, () => { b.box('matte', 'decoDeep', 0.62, 1.22, 0.06, 0, 0, 0); b.decal('window', 'shutterWin', 0.54, 1.1, 0, 0.61, 0.036); }); }
  for (const z of [-2.9, -1.1]) { b.box('matte', 'decoDeep', 0.08, 1.22, 1.32, x1 + 0.01, 4.16, z); b.decal('window', 'decoWin', 1.22, 1.1, x1 + 0.056, 4.77, z, { ry: Math.PI / 2 }); }
  for (const x of [x0 + 1.5, cx, x1 - 1.5]) for (const y of [F + 1.75, 4.77]) { b.box('matte', 'decoDeep', 1.32, 1.22, 0.08, x, y - 0.61, z0 - 0.01); b.decal('window', 'decoWin', 1.22, 1.1, x, y, z0 - 0.056, { ry: Math.PI }); }
  b.box('matte', 'decoDeep', 0.08, 1.22, 1.32, x0 - 0.01, 4.16, -2.7); b.decal('window', 'decoWin', 1.22, 1.1, x0 - 0.056, 4.77, -2.7, { ry: -Math.PI / 2 });
  // 竖向的塔楼和霓虹招牌
  b.box('matte', 'deco', 1.0, 2.0, 0.9, x1 - R - 0.55, top - 0.3, z1 - 0.42); for (let i = -1; i <= 1; i++) b.box('matte', 'decoTrim', 0.14, 4.6, 0.14, x1 - R - 0.55 + i * 0.32, floor + 0.35, z1 + 0.05); for (const [i, k] of [0.8, 0.55, 0.3].entries()) b.box('matte', i % 2 ? 'decoTrim' : 'deco', k, 0.16, k * 0.85, x1 - R - 0.55, top + 1.7 + i * 0.16, z1 - 0.42); b.cyl('metal', 'metalDark', 0.02, 0.03, 0.8, x1 - R - 0.55, top + 2.18, z1 - 0.42, { seg: 6 });
  b.box('gloss', 'palaceRedDeep', 0.12, 2.75, 0.68, x0 + 0.12, floor + 0.35, z1 + 0.42); for (const s of [-1, 1]) b.decal('sign', 'tower', 0.58, 2.65, x0 + 0.12 + s * 0.066, floor + 1.72, z1 + 0.42, { ry: (s * Math.PI) / 2 }); for (const y of [floor + 0.7, floor + 2.7]) b.box('metal', 'metalDark', 0.05, 0.05, 0.2, x0 + 0.12, y, z1 + 0.03);

  // 一楼店面：沿正面和圆角一圈玻璃，雨棚跟着弯
  const wood = { mat: 'matte', key: 'shutter', step: 1.1, h: 2.55, bar: 1.98 }, xe = x1 - R;
  glassFront(b, x0 + 0.2, z1 - 0.12, doorX - 0.95, z1 - 0.12, F + 0.1, wood); glassFront(b, doorX + 0.95, z1 - 0.12, xe, z1 - 0.12, F + 0.1, { ...wood, step: 0.8 }); glassFront(b, x1 - 0.12, z0 + 1.6, x1 - 0.12, z1 - R, F + 0.1, wood);
  for (let i = 0; i < 5; i++) { const a0 = (i / 5) * (Math.PI / 2), a1 = ((i + 1) / 5) * (Math.PI / 2), rr = R - 0.12, p = [xe + Math.sin(a0) * rr, z1 - R + Math.cos(a0) * rr], q = [xe + Math.sin(a1) * rr, z1 - R + Math.cos(a1) * rr], len = Math.hypot(q[0] - p[0], q[1] - p[1]); b.at((p[0] + q[0]) / 2, F + 0.1, (p[1] + q[1]) / 2, (a0 + a1) / 2, () => { b.box('matte', 'shutter', len + 0.04, 0.2, 0.13, 0, 0, 0); b.box('matte', 'shutter', len + 0.04, 0.14, 0.13, 0, 2.47, 0); b.box('matte', 'shutter', len, 0.05, 0.07, 0, 1.98, 0); b.box('matte', 'shutter', 0.07, 2.55, 0.09, len / 2, 0, 0); b.box('glass', 'none', len - 0.03, 2.35, 0.01, 0, 0.2, 0); }); }
  b.box('matte', 'shutter', 1.98, 0.2, 0.18, doorX, F + 2.45, z1 - 0.12);
  slab('matte', 'decoTrim', 0.75, 2.78, 0.1); slab('matte', 'shutter', 0.77, 2.74, 0.05); slab('matte', 'deco', 0.62, 2.88, 0.04);
  b.box('gloss', 'shutter', xe - x0 - 0.3, 0.56, 0.12, (x0 + xe) / 2 + 0.15, 2.9, z1 + 0.6); b.decal('sign', 'fascia', xe - x0 - 0.36, 0.52, (x0 + xe) / 2 + 0.15, 3.18, z1 + 0.666);
  for (let i = 0; i < 5; i++) b.box('lamp', 'lampWarm', 0.6, 0.02, 0.1, x0 + 0.8 + i * 1.35, 2.722, z1 + 0.35);
  ['poster1', 'poster2', 'poster3'].forEach((p, i) => b.decal('poster', p, 0.48, 0.66, x0 + 0.82 + i * 1.1, F + 1.0, z1 - 0.05));

  // 店内：玻璃点心柜、货架、咖啡吧台
  const y0 = F + 0.15; b.box('interior', 'cream', w - 0.42, 0.02, d - 0.9, cx, y0, cz - 0.25); b.box('interior', 'white', w - 0.42, 2.6, 0.02, cx, y0, z0 + 0.22); b.box('interior', 'white', 0.02, 2.6, d - 0.5, x0 + 0.22, y0, cz); b.box('interior', 'deco', w - 0.6, 0.03, d - 0.7, cx - 0.1, 2.66, cz - 0.2);
  for (let i = 0; i < 14; i++) for (let j = 0; j < 8; j++) if ((i + j) % 2) b.box('interior', 'shutter', 0.5, 0.008, 0.5, x0 + 0.7 + i * 0.52, y0 + 0.018, z0 + 0.7 + j * 0.52);
  const goods = createGoods(27); goods.wall(b, x0 + 0.5, 3.3, z0 + 0.28, y0, { levels: 5, rise: 0.42, frame: 'timber', keys: FOOD, w: 0.15, h: 0.28, gap: 0.2, round: 3 }); goods.shelf(b, x0 + 2.0, -1.5, 2.6, y0, { levels: 3, keys: FOOD });
  b.box('interior', 'shutter', 3.1, 0.92, 0.72, 5.0, y0, -1.75); b.box('interior', 'timberLight', 3.2, 0.06, 0.82, 5.0, y0 + 0.92, -1.75); b.box('interior', 'metal', 0.75, 0.5, 0.5, 5.7, y0 + 0.98, -1.75); b.box('interior', 'haw', 0.77, 0.1, 0.52, 5.7, y0 + 1.36, -1.75); for (let i = 0; i < 8; i++) goods.item(3.7 + i * 0.17, y0 + 0.98, -1.65, 0.12, 0.09 + (i % 2) * 0.1, 0.2, ['decoTrim', 'terracotta', 'cream'][i % 3]);
  goods.wall(b, 3.9, 6.5, z0 + 0.28, y0 + 0.95, { levels: 2, rise: 0.45, frame: 'timber', keys: ['white', 'deco', 'metroBlue', 'decoDeep'], w: 0.12, h: 0.18, gap: 0.2, round: 1 });
  b.box('interior', 'timber', 2.7, 0.62, 0.5, x0 + 1.75, y0, z1 - 0.66); for (let i = 0; i < 12; i++) goods.item(x0 + 0.6 + i * 0.21, y0 + 0.62, z1 - 0.66 + (i % 2 ? 0.11 : -0.11), 0.17, 0.1 + (i % 3) * 0.06, 0.17, FOOD[(i * 3) % FOOD.length]);
  for (const [x, z] of [[5.5, 0.4], [6.1, -0.5]]) { b.cyl('interior', 'timberLight', 0.36, 0.36, 0.05, x, y0 + 0.72, z, { seg: 18 }); b.cyl('interior', 'ink', 0.03, 0.05, 0.72, x, y0, z, { seg: 8 }); b.cyl('interior', 'white', 0.05, 0.04, 0.09, x + 0.1, y0 + 0.77, z); for (const s of [-1, 1]) { b.cyl('interior', 'terracotta', 0.17, 0.17, 0.05, x + s * 0.55, y0 + 0.42, z, { seg: 14 }); b.cyl('interior', 'ink', 0.025, 0.04, 0.42, x + s * 0.55, y0, z, { seg: 6 }); } }
  for (const [x, z] of [[0.2, 0.2], [2.2, 0.2], [4.6, 0.4], [5.9, 0], [1.2, -2.6], [4.6, -2.6]]) { b.strut('matte', 'ink', [x, 2.66, z], [x, 2.35, z], 0.01, 4); b.ball('lamp', 'lampWarm', 0.14, x, 2.25, z); }

  // 门口的生煎摊：平底大锅、木锅盖
  b.at(0.35, F, z1 + 0.95, 0, () => { b.box('gloss', 'metal', 1.7, 0.78, 0.72, 0, 0, 0, { r: 0.03 }); b.box('gloss', 'haw', 1.71, 0.16, 0.73, 0, 0.42, 0); b.cyl('metal', 'ink', 0.42, 0.38, 0.12, -0.35, 0.78, 0, { seg: 24 }); b.cyl('matte', 'decoTrim', 0.385, 0.385, 0.02, -0.35, 0.86, 0, { seg: 24 }); for (let k = 0; k < 19; k++) { const a = k * 2.4, q = 0.075 * Math.sqrt(k); b.ball('matte', k % 3 ? 'brandCream' : 'deco', 0.066, -0.35 + Math.cos(a) * q, 0.9, Math.sin(a) * q, { seg: 9, seg2: 6, sy: 0.8 }); } b.cyl('matte', 'timberLight', 0.4, 0.42, 0.07, 0.5, 0.78, 0.02, { seg: 24 }); b.box('matte', 'timber', 0.34, 0.07, 0.07, 0.5, 0.86, 0.02); });
  b.box('matte', 'timber', 0.62, 0.46, 0.04, 6.0, F + 0.2, z1 + 0.95, { rx: -0.18 }); b.decal('poster', 'chalk', 0.6, 0.44, 6.0, F + 0.43, z1 + 0.975, { rx: -0.18 }); for (const s of [-1, 1]) b.strut('matte', 'timber', [6.0 + s * 0.26, F, z1 + 1.1], [6.0 + s * 0.26, F + 0.66, z1 + 0.88], 0.018);
  flagPole(b, 'flagA', 1.7, F, 3.75); flagPole(b, 'flagB', -1.05, F, 3.75);
  // 屋顶：水箱、空调、天线、晾着的被单
  b.box('matte', 'concrete', 1.6, 0.9, 1.3, 0.6, top + 0.53, -2.6); b.cyl('metal', 'metal', 0.5, 0.5, 0.85, 3.2, top + 0.68, -2.7, { seg: 18 }); for (const a of [0.8, 2.4, 3.9, 5.5]) b.strut('metal', 'metalDark', [3.2 + Math.cos(a) * 0.4, top + 0.5, -2.7 + Math.sin(a) * 0.4], [3.2 + Math.cos(a) * 0.4, top + 0.72, -2.7 + Math.sin(a) * 0.4], 0.03);
  for (const x of [1.4, 3.7]) b.cyl('metal', 'metal', 0.02, 0.02, 1.3, x, top + 0.53, -0.6, { seg: 6 }); b.strut('metal', 'metal', [1.4, top + 1.8, -0.6], [3.7, top + 1.8, -0.6], 0.012, 4); for (const [x, k, cw] of [[1.95, 'white', 0.9], [3.05, 'metroBlue', 1.0]]) b.decal('cloth', 'blank', cw, 0.95, x, top + 1.32, -0.6, { tint: k, segX: 3, segY: 5 });

  const group = b.build('shop'); group.add(goods.build());
  const door = slidingDoors(doorX, F + 0.12, z1 - 0.22, (p) => { p.box('glass', 'none', 0.86, 2.2, 0.02, 0, 0.06, 0); for (const e of [-1, 1]) p.box('matte', 'shutter', 0.07, 2.3, 0.05, e * 0.42, 0, 0); for (const y of [0, 2.22]) p.box('matte', 'shutter', 0.9, y ? 0.08 : 0.3, 0.046, 0, y, 0); p.box('metal', 'gold', 0.04, 0.5, 0.08, -0.3, 0.9, 0); }, { slide: 0.8 });
  group.add(door.group); group.userData.setDoor = door.set;
  return group;
}
