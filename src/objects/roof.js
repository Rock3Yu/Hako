// 瓦屋面：斜板 + 一垄垄筒瓦 + 横向瓦缝。从屋脊 (zr, yr) 斜到檐口 (ze, ye)，沿 x 从 xa 到 xb
export function tileSlope(b, xa, xb, zr, yr, ze, ye, rows, { tile = 'kawara', dark = 'kawaraDark', under = 'timberDark', gap = 0.27, r = 0.062 } = {}) {
  const dz = ze - zr, dy = ye - yr, len = Math.hypot(dz, dy), ang = Math.atan2(-dy, Math.abs(dz)) * Math.sign(dz);
  b.box('matte', dark, xb - xa, 0.12, len, (xa + xb) / 2, (yr + ye) / 2 - 0.06, (zr + ze) / 2, { rx: ang });
  b.box('matte', under, xb - xa - 0.1, 0.06, len - 0.05, (xa + xb) / 2, (yr + ye) / 2 - 0.15, (zr + ze) / 2, { rx: ang });
  const n = Math.round((xb - xa) / gap);
  for (let i = 0; i <= n; i++) {
    const x = xa + 0.04 + ((xb - xa - 0.08) * i) / n; // 最外一垄要比斜板多出来一点，齐平会闪
    b.strut('matte', tile, [x, yr + 0.07, zr], [x, ye + 0.07, ze], r, 6);
    b.ball('matte', dark, r * 1.2, x, ye + 0.07, ze, { seg: 8, seg2: 5 });
  }
  for (let i = 1; i < rows; i++) { const t = i / rows; b.box('matte', tile, xb - xa + 0.02, 0.02, 0.05, (xa + xb) / 2, yr + dy * t + 0.06, zr + dz * t, { rx: ang }); }
}

// 人字顶：两面坡、屋脊、两头的山墙三角。over 是出檐
export function gableRoof(b, { x0, x1, z0, z1, eave, ridge, over = 0.75, side = 0.5, rows = 9, wall = 'plaster', style = {} }) {
  const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, w = x1 - x0, { tile = 'kawara', dark = 'kawaraDark' } = style;
  tileSlope(b, x0 - side, x1 + side, cz, ridge, z1 + over, eave - 0.08, rows, style);
  tileSlope(b, x0 - side, x1 + side, cz, ridge, z0 - over, eave - 0.08, rows, style);
  b.box('matte', dark, w + side * 2 + 0.1, 0.2, 0.3, cx, ridge - 0.02, cz); b.strut('matte', tile, [x0 - side - 0.07, ridge + 0.22, cz], [x1 + side + 0.07, ridge + 0.22, cz], 0.11, 8);
  for (const x of [x0 - side - 0.02, x1 + side + 0.02]) b.box('matte', dark, 0.12, 0.5, 0.42, x, ridge - 0.1, cz, { r: 0.05 });
  for (const [xa, xb] of [[x0, x0 + 0.1], [x1 - 0.1, x1]]) b.extrudeX('matte', wall, [[z0, eave - 0.05], [z1, eave - 0.05], [cz, ridge - 0.15]], xa, xb);
}

// 中式庑殿坡：四面坡、屋面往里凹、四角起翘。w、d 是檐口长宽，tw、td 是收到顶上的长宽
export function sweptRoof(b, THREE, cx, cz, w, d, tw, td, y, rise, { lift = 0.35, tile = 'tileGrey', dark = 'tileGreyDark', under = 'beamGreen', gap = 0.3, r = 0.05 } = {}) {
  const N = 14, M = 5;
  // s：沿檐口 -1…1；t：檐口 0 → 顶 1
  const pt = (side, s, t, off = 0) => {
    const hw = w / 2 + (tw / 2 - w / 2) * t, hd = d / 2 + (td / 2 - d / 2) * t, yy = y + rise * Math.pow(t, 1.45) + lift * Math.pow(Math.abs(s), 5) * (1 - t) * (1 - t) + off, flare = 0.12 * Math.pow(Math.abs(s), 5) * (1 - t);
    return side === 0 ? [cx + s * hw, yy, cz + hd + flare] : side === 1 ? [cx + hw + flare, yy, cz - s * hd] : side === 2 ? [cx - s * hw, yy, cz - hd - flare] : [cx - hw - flare, yy, cz + s * hd];
  };
  const sheet = (off, key, flip) => {
    const v = [];
    for (let side = 0; side < 4; side++) for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) {
      const s0 = (i / N) * 2 - 1, s1 = ((i + 1) / N) * 2 - 1, q = [pt(side, s0, j / M, off), pt(side, s1, j / M, off), pt(side, s1, (j + 1) / M, off), pt(side, s0, (j + 1) / M, off)];
      for (const k of flip ? [0, 2, 1, 0, 3, 2] : [0, 1, 2, 0, 2, 3]) v.push(...q[k]);
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array((v.length / 3) * 2), 2)); g.computeVertexNormals(); b.add('matte', key, g);
  };
  sheet(0, dark); sheet(-0.13, under, true);
  // 檐口一圈厚边、筒瓦、四条垂脊
  for (let side = 0; side < 4; side++) {
    for (let i = 0; i < N; i++) { const s0 = (i / N) * 2 - 1, s1 = ((i + 1) / N) * 2 - 1; b.strut('matte', dark, pt(side, s0, 0, -0.06), pt(side, s1, 0, -0.06), 0.075, 5); }
    const len = side % 2 ? d : w, top = side % 2 ? td : tw, n = Math.round(len / gap);
    for (let i = 0; i <= n; i++) { const u = (i / n - 0.5) * len; let prev = null; for (let j = 0; j <= M; j++) { const t = j / M, half = (len + (top - len) * t) / 2; if (Math.abs(u) > half + 0.01) break; const p = pt(side, Math.max(-1, Math.min(1, u / half)), t, 0.04); if (prev) b.strut('matte', tile, prev, p, r, 5); prev = p; } }
    let prev = null; for (let j = 0; j <= M; j++) { const p = pt(side, 1, j / M, 0.1); if (prev) b.strut('matte', dark, prev, p, 0.1, 6); prev = p; }
    const e = pt(side, 1, 0, 0.16); b.ball('matte', dark, 0.13, e[0], e[1] + 0.05, e[2], { seg: 7, seg2: 5, sy: 1.4 });
  }
}
