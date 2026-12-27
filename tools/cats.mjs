// 猫的四种姿势近景：node tools/cats.mjs
import { open } from './open.mjs';
const { browser: b, page: p } = await open('lock&mood=clear', { context: { viewport: { width: 700, height: 460 } } });
for (const mode of ['sit', 'idle', 'walk', 'leap']) {
  await p.evaluate((mode) => { const h = window.__hako, c = h.cats.list[0]; h.controls.minDistance = 1; h.controls.enabled = false; const hold = () => { c.pos.set(-1.2, 0.14 + (mode === 'leap' ? 0.4 : 0), 3.5); c.yaw = 0.9; c.cool = 9; c.wait = 9; if (mode === 'leap') { c.mode = 'hop'; c.hopT = 0.45; c.hopD = 1e6; c.hopH = 0; c.from.copy(c.pos); c.to.copy(c.pos).x += 0.01; c.to.z += 0.01; } else if (mode === 'walk') { c.mode = 'walk'; c.to.set(c.pos.x + 9, c.pos.y, c.pos.z + 7); } else { c.mode = 'sit'; c.stand = mode === 'idle' ? 9 : 0; } if (window.__m === mode) requestAnimationFrame(hold); }; window.__m = mode; hold(); h.controls.target.set(-1.2, 0.42, 3.5); h.camera.position.set(0.1, 0.95, 6.3); }, mode);
  await p.waitForTimeout(1100); await p.screenshot({ path: `shots/cat-${mode}.png` });
}
await b.close();
