import * as THREE from 'three';
import { PALETTE, GOODS } from '../core/palette.js';
import { rng } from '../core/layout.js';
import { MAT } from '../core/materials.js';
import { Batch, instanced } from '../core/batch.js';

// 店铺里通用的零件：玻璃门面、货架、商品、推拉门

// 玻璃门面：竖梃、横梁、踢脚。F 是地面高
export function glassFront(b, ax, az, bx, bz, F, { mat = 'metal', key = 'metal', step = 1.25, h = 2.6, bar: mid = 2.06 } = {}) {
  const alongX = Math.abs(bx - ax) > 0.1, len = alongX ? bx - ax : bz - az, n = Math.max(1, Math.round(len / step)), mx = (ax + bx) / 2, mz = (az + bz) / 2;
  const bar = (y, hh, t) => b.box(mat, key, alongX ? len : t, hh, alongX ? t : len, mx, y, mz);
  bar(F, 0.2, 0.14); bar(F + h - 0.08, 0.14, 0.14); bar(F + mid, 0.05, 0.07);
  for (let i = 0; i <= n; i++) b.box(mat, key, 0.07, h, 0.09, alongX ? ax + (len * i) / n : ax, F, alongX ? az : az + (len * i) / n);
  b.box('glass', 'none', alongX ? len - 0.03 : 0.01, h - 0.18, alongX ? 0.01 : len - 0.03, mx, F + 0.2, mz);
}

// 商品清单：一样样往里加，最后变成一个 InstancedMesh
export function createGoods(seed = 12) {
  const r = rng(seed), list = [];
  const item = (x, y, z, sx, sy, sz, key) => list.push([x, y, z, sx, sy, sz, key ?? GOODS[(r() * GOODS.length) | 0]]);
  return {
    r, item,
    // 双面货架，沿 x 摆
    shelf(b, sx, sz, len, F, { levels = 4, frame = 'offWhite', board = 'white', keys = GOODS } = {}) {
      const H = 0.1 + levels * 0.33;
      b.box('interior', frame, len, H, 0.05, sx, F, sz); b.box('interior', frame, len, 0.14, 0.86, sx, F, sz);
      for (const e of [-1, 1]) b.box('interior', frame, 0.04, H, 0.5, sx + (e * len) / 2, F, sz);
      for (let lv = 0; lv < levels; lv++) {
        const y = F + 0.14 + lv * 0.33, dep = lv === 0 ? 0.4 : 0.32;
        if (lv) b.box('interior', board, len - 0.02, 0.025, dep * 2, sx, y - 0.025, sz);
        for (const s of [-1, 1]) for (let x = -len / 2 + 0.12; x < len / 2 - 0.08;) {
          const key = keys[(r() * keys.length) | 0], bw = 0.11 + r() * 0.09, h = 0.13 + r() * 0.12, n = 1 + ((r() * 3) | 0);
          for (let k = 0; k < n && x < len / 2 - 0.08; k++, x += bw + 0.015) item(sx + x + bw / 2, y, sz + s * dep * 0.62, bw, h, dep * 0.55, key);
        }
      }
    },
    // 靠后墙的一面格架或冷柜，沿 x 摆，z 是背板位置，朝 +z
    wall(b, x0, x1, z, F, { levels = 5, rise = 0.39, frame = 'timberLight', keys = GOODS, lit = null, w = 0.095, h = 0.26, gap = 0.16, round = 3 } = {}) {
      const len = x1 - x0, cx = (x0 + x1) / 2;
      b.box('interior', frame, len, levels * rise + 0.2, 0.06, cx, F, z); if (lit) b.box('lamp', lit, len - 0.15, levels * rise, 0.02, cx, F + 0.12, z + 0.045);
      for (let lv = 0; lv <= levels; lv++) b.box('interior', frame, len, 0.035, 0.32, cx, F + 0.12 + lv * rise, z + 0.18);
      for (const x of [x0, cx, x1]) b.box('interior', frame, 0.05, levels * rise + 0.2, 0.34, x, F, z + 0.18);
      const n = Math.floor((len - 0.3) / gap);
      for (let lv = 0; lv < levels; lv++) for (let i = 0; i < n; i++) { const x = x0 + 0.2 + i * gap; if (Math.abs(x - cx) > 0.08) item(x, F + 0.155 + lv * rise, z + 0.2, w, h, 0.12, keys[(((i / round) | 0) * 5 + lv * 3) % keys.length]); }
    },
    build() {
      const mesh = instanced(new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0), MAT.interior, list.length, { cast: false }), m = new THREE.Matrix4(), q = new THREE.Quaternion(), c = new THREE.Color();
      list.forEach(([x, y, z, sx, sy, sz, key], i) => { mesh.setMatrixAt(i, m.compose(new THREE.Vector3(x, y, z), q, new THREE.Vector3(sx, sy, sz))); mesh.setColorAt(i, c.set(PALETTE[key])); });
      mesh.name = 'goods'; return mesh;
    },
  };
}

// 对开推拉门，返回 { group, set(0…1) }。draw(p) 画一扇，原点在门底中间
export function slidingDoors(x, y, z, draw, { half = 0.46, slide = 0.82 } = {}) {
  const group = new THREE.Group(); group.name = 'doors';
  const doors = [-1, 1].map((s) => { const p = new Batch(); draw(p, s); const g = p.build('door'); g.position.set(x + s * half, y, z); group.add(g); return [g, s]; });
  return { group, set(t) { for (const [g, s] of doors) g.position.x = x + s * (half + slide * t); } };
}
