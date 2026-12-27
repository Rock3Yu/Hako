import * as THREE from 'three';

// 用包围盒、球、线段做点选，比逐三角形检测便宜得多；建筑也放进来挡住身后的东西
export const box = (x0, y0, z0, x1, y1, z1) => new THREE.Box3(new THREE.Vector3(x0, y0, z0), new THREE.Vector3(x1, y1, z1));

// 可点的东西（stage.targets）三种写法：
//   { box }        固定的盒子
//   { live(b) }    会动的，把当前的盒子写进 b，不在场就返回 false
//   { ball }       球
// 都带 act(点中的位置)；贩卖机另有 vend 编号，悬停时要亮。电线单独放在 stage.wires，优先级最低，免得挡住身后的东西
export function createInteraction(canvas, camera) {
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), hit = new THREE.Vector3(), b = new THREE.Box3(), ball = new THREE.Sphere(), a = new THREE.Vector3(), c = new THREE.Vector3(), near = new THREE.Vector3();
  let solids = [], stage = null, over = false, sx = 0, sy = 0, hovered = null, dirty = false;

  const wire = (pad, limit) => {
    let best = null, gap = (0.12 + pad * 0.25) ** 2;
    for (const w of stage.wires) {
      stage.curve(w, 0, a);
      for (let i = 1; i <= 12; i++) { stage.curve(w, i / 12, c); const d = ray.ray.distanceSqToSegment(a, c, hit, near); if (d < gap && hit.distanceTo(ray.ray.origin) < limit) { gap = d; best = { w, t: (i - 1 + near.distanceTo(a) / a.distanceTo(c)) / 12, at: near.clone() }; } a.copy(c); }
    }
    return best && { act: () => stage.shock(best.w, best.t, best.at) };
  };
  const pick = (pad) => {
    ray.setFromCamera(ndc, camera); let best = null, d = Infinity; const at = new THREE.Vector3();
    const test = (found, t) => { if (!found) return; const k = hit.distanceTo(ray.ray.origin); if (k < d) { d = k; best = t; at.copy(hit); } };
    for (const s of solids) test(ray.ray.intersectBox(s, hit), null);
    for (const t of stage.targets) {
      if (t.ball) { ball.copy(t.ball); test(ray.ray.intersectSphere(ball, hit), t); continue; }
      if (t.live) { if (!t.live(b)) continue; } else b.copy(t.box);
      test(ray.ray.intersectBox(b.expandByScalar(pad / 2), hit), t);
    }
    return best ? { ...best, at } : wire(pad, d);
  };
  const aim = (e) => { const r = canvas.getBoundingClientRect(); ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2); };
  canvas.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') { aim(e); over = e.buttons === 0; dirty = true; } });
  canvas.addEventListener('pointerleave', () => { over = false; dirty = true; });
  canvas.addEventListener('pointerdown', (e) => { sx = e.clientX; sy = e.clientY; });
  canvas.addEventListener('pointerup', (e) => {
    if (!stage || Math.hypot(e.clientX - sx, e.clientY - sy) > 7) return;
    aim(e); const t = pick(e.pointerType === 'mouse' ? 0 : 0.5); t?.act(t.at);
  });
  return {
    // 换沙盘时换一批可点的东西
    dress(live, place) { stage = live; hovered = null; solids = place.solids.map((s) => box(...s)); },
    get vend() { return hovered?.vend ?? -1; },
    update() {
      if (!stage || (!over && !dirty)) return; dirty = false;
      hovered = over ? pick(0) : null; canvas.style.cursor = hovered ? 'pointer' : 'grab';
    },
  };
}
