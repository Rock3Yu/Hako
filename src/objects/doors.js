import * as THREE from 'three';
import { Batch } from '../core/batch.js';

// 除了店门以外能点开的门窗。都返回 { group, set(0…1) }

// 对开门：每扇的原点在门轴底部，draw(p, s) 往中间画，s 是 -1 左扇、1 右扇
// swing：开到底转多少弧度，正数朝外（+z），负数朝里。flat：墙是实心的，转不进去，改成横向压扁，正面看和朝里开一样
export function hingedDoor(x, y, z, half, draw, { swing = -1.4, flat = false } = {}) {
  const group = new THREE.Group(); group.name = 'doors';
  const leaves = [-1, 1].map((s) => { const p = new Batch(); draw(p, s); const g = p.build('door'); g.position.set(x + s * half, y, z); group.add(g); return [g, s]; });
  return { group, set(t) { for (const [g, s] of leaves) if (flat) g.scale.x = Math.max(0.06, Math.cos(t * Math.abs(swing))); else g.rotation.y = s * swing * t; } };
}

// 日式格子门：左扇滑到右扇前面，门后是画出来的店内。w、h 是整个门的宽高，y 是中心高，z 是门洞的面
export function latticeDoor(x, y, z, w, h) {
  const group = new THREE.Group(), b = new Batch(), half = w / 2; group.name = 'doors';
  b.decal('sign', 'inside', w, h, x, y, z + 0.006); group.add(b.build('inside'));
  const leaf = (s, dz) => { const p = new Batch(); p.box('matte', 'timberDark', half + 0.03, h, 0.026, 0, -h / 2, 0); p.decal('window', 'lattice', half - 0.03, h - 0.06, 0, 0, 0.019, { part: s < 0 ? [0, 0.5] : [0.5, 1] }); const g = p.build('door'); g.position.set(x + (s * half) / 2, y, z + dz); group.add(g); return g; };
  leaf(1, 0.026); const left = leaf(-1, 0.066);
  return { group, set(t) { left.position.x = x - half / 2 + t * (half - 0.1); } };
}
