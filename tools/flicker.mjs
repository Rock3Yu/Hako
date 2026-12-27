// 闪烁检查：node tools/flicker.mjs [沙盘id] [标签]
// 1. 找静止物件里朝向相同、几乎共面又互相重叠、颜色不同的面  2. 相机微移，量铁轨、桥沿、铭牌近景的像素跳变
import { open } from './open.mjs';
const place = process.argv[2] ?? 'machi', tag = process.argv[3] ?? place;
// 冻结动画，只剩相机在动
const { browser: b, page: p } = await open(`lock&mood=clear&place=${place}`, { context: { viewport: { width: 1000, height: 640 }, deviceScaleFactor: 1 }, init: () => { const raf = requestAnimationFrame.bind(window); let at = 0; window.requestAnimationFrame = (f) => raf((t) => f(window.__freeze ? (at ||= t) : t)); } });
await p.waitForTimeout(700);
const found = await p.evaluate(() => {
  const EPS = 0.0025, planes = new Map(), skip = /^(sky|stars|petals|rain|splash|steam|people|cats|pigeons|train|drinks|leaves|grass|tree)/;
  window.__hako.scene.traverse((o) => {
    if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh || !o.name || skip.test(o.name) || !o.geometry.attributes.normal || o.geometry.index) return;
    const P = o.geometry.attributes.position, C = o.geometry.attributes.color, e = o.matrixWorld.elements, w = (i) => { const x = P.getX(i), y = P.getY(i), z = P.getZ(i); return [e[0] * x + e[4] * y + e[8] * z + e[12], e[1] * x + e[5] * y + e[9] * z + e[13], e[2] * x + e[6] * y + e[10] * z + e[14]]; };
    for (let i = 0; i < P.count; i += 3) {
      const t = [w(i), w(i + 1), w(i + 2)], u = t[1].map((v, k) => v - t[0][k]), v = t[2].map((q, k) => q - t[0][k]), n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], len = Math.hypot(...n); if (len < 1e-5) continue;
      const ax = [0, 1, 2].find((k) => Math.abs(n[k]) / len > 0.9999); if (ax === undefined) continue;
      const s = Math.sign(n[ax]), d = t[0][ax]; if (ax === 1 && s < 0 && d < 0.15) continue; // 贴地的底面看不到
      const a = (ax + 1) % 3, c = (ax + 2) % 3, q = { d, a: t.map((r) => [r[a], r[c]]), mesh: o.name, col: C ? [C.getX(i), C.getY(i), C.getZ(i)].map((z) => z.toFixed(2)).join() : '-' };
      q.x0 = Math.min(...q.a.map((r) => r[0])); q.x1 = Math.max(...q.a.map((r) => r[0])); q.y0 = Math.min(...q.a.map((r) => r[1])); q.y1 = Math.max(...q.a.map((r) => r[1]));
      const key = `${'xyz'[ax]}${s > 0 ? '+' : '-'}`; if (!planes.has(key)) planes.set(key, []); planes.get(key).push(q);
    }
  });
  const inside = (t, x, y) => { let s = 0; for (let i = 0; i < 3; i++) { const [ax, ay] = t[i], [bx, by] = t[(i + 1) % 3], c = (bx - ax) * (y - ay) - (by - ay) * (x - ax); if (Math.abs(c) < 1e-9) return false; if (s && Math.sign(c) !== s) return false; s = Math.sign(c); } return true; };
  const hits = new Map();
  for (const [key, list] of planes) { list.sort((a, b) => a.d - b.d); for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length && list[j].d - list[i].d < EPS; j++) { const A = list[i], B = list[j]; if (A.col === B.col && A.mesh === B.mesh) continue; const x0 = Math.max(A.x0, B.x0), x1 = Math.min(A.x1, B.x1), y0 = Math.max(A.y0, B.y0), y1 = Math.min(A.y1, B.y1); if (x1 - x0 < 0.004 || y1 - y0 < 0.004) continue; let n = 0; for (let u = 0.5; u < 8; u++) for (let v = 0.5; v < 8; v++) { const x = x0 + ((x1 - x0) * u) / 8, y = y0 + ((y1 - y0) * v) / 8; if (inside(A.a, x, y) && inside(B.a, x, y)) n++; } if (!n) continue; const area = (n / 64) * (x1 - x0) * (y1 - y0), id = `${key} ${'≈' + ((A.d + B.d) / 2).toFixed(3)} ${A.mesh}(${A.col}) × ${B.mesh}(${B.col})`, h = hits.get(id) ?? { area: 0, at: [x0, y0].map((v) => v.toFixed(1)).join() }; h.area += area; hits.set(id, h); } }
  return [...hits].map(([k, v]) => [k, v.area, v.at]).sort((a, b) => b[1] - a[1]);
});
console.log(`重叠面 ${found.length} 组，共 ${found.reduce((s, f) => s + f[1], 0).toFixed(2)} 平方米`); for (const f of found.slice(0, 45)) console.log(' ', f[1].toFixed(3), f[0], '@', f[2]);

const V = { machi: { rail: [[6, 9.5, 2], [3, 6.3, -9.4]], edge: [[17, 8, -1], [9, 6, -8]], under: [[13, 2.5, 3], [3, 5.6, -8]], full: [[23.2, 21.6, 36], [0, 1.7, 0.3]], shop: [[8, 5, 14], [3, 2, 0]], roof: [[4, 12, -14], [2, 3.4, -2]] },
  uji: { full: [[23, 21, 36], [0, 1.7, 0]], rail: [[8, 8, 3], [4, 3, -7]], shop: [[6, 5, 14], [2, 2.5, 0]], bridge: [[13, 4, 15], [7, 1, 8]] },
  beijing: { full: [[24, 22, 38], [0, 2, 0]], rail: [[9, 8, 2], [4, 3, -7]], tower: [[12, 10, 3], [5.6, 7, -10.6]], shop: [[6, 5, 14], [2, 2.4, 1]], gate: [[-3, 4, 11], [-5.3, 2.3, 1]] },
  shanghai: { full: [[25, 22, 39], [0, 2.7, 0]], rail: [[11, 9, 1], [6, 5.3, -7.5]], corner: [[13, 7, 13], [5, 3.6, 1]], gate: [[-6, 4.5, 11], [-9, 2.8, 1]], sky: [[9, 11, 6], [1, 8, -10.7]] } }, views = V[place];
await p.evaluate(() => { window.__freeze = true; const h = window.__hako; h.controls.enabled = false; h.controls.minDistance = 0; h.controls.maxPolarAngle = 3; h.controls.update = () => {}; for (const n of ['petals', 'people', 'cats', 'poles', 'pigeons', 'steam', 'grass', 'leaves', 'tree']) { const o = h.scene.getObjectByName(n); if (o) o.visible = false; } });
for (const [name, [pos, t]] of Object.entries(views)) {
  const r = await p.evaluate(async ([pos, t]) => {
    const h = window.__hako, gl = h.renderer.getContext(), W = gl.drawingBufferWidth, H = gl.drawingBufferHeight, N = 10, lo = new Uint8Array(W * H * 4).fill(255), hi = new Uint8Array(W * H * 4), buf = new Uint8Array(W * H * 4);
    const orig = h.renderer.render; for (let i = -2; i < N; i++) { h.camera.position.set(pos[0] + i * 0.0006, pos[1] + i * 0.0004, pos[2]); h.camera.lookAt(...t); h.controls.target.set(...t); await new Promise((r) => requestAnimationFrame(r)); await new Promise((r) => requestAnimationFrame(r)); if (i < 0) continue; if (!W) throw new Error('丢了 3D 画布，重跑一次'); const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(h.renderer.domElement, 0, 0); buf.set(g.getImageData(0, 0, W, H).data); for (let k = 0; k < buf.length; k++) { if (buf[k] < lo[k]) lo[k] = buf[k]; if (buf[k] > hi[k]) hi[k] = buf[k]; } }
    let bad = 0; const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), im = g.createImageData(W, H); for (let k = 0; k < buf.length; k += 4) { const d = Math.max(hi[k] - lo[k], hi[k + 1] - lo[k + 1], hi[k + 2] - lo[k + 2]); if (d > 24) bad++; im.data[k] = im.data[k + 1] = im.data[k + 2] = Math.min(255, d * 4); im.data[k + 3] = 255; } g.putImageData(im, 0, 0); let nz = 0; for (let k = 0; k < buf.length; k += 4) nz += buf[k]; return { bad, mean: nz / (W * H), diff: c.toDataURL() };
  }, [pos, t]);
  console.log(name, '跳变像素', r.bad, r.mean < 5 ? '（读到黑屏，结果无效）' : ''); await p.screenshot({ path: `shots/flk-${tag}-${name}.png` }); (await import('node:fs')).writeFileSync(`shots/flk-${tag}-${name}-diff.png`, Buffer.from(r.diff.split(',')[1], 'base64'));
}
await b.close();
