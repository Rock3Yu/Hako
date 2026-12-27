// 看彩蛋：node tools/eggs.mjs 沙盘id [氛围]   触发每个彩蛋后拍近景，拼成 shots/eggs-<id>.png
import { open } from './open.mjs';
import { readFileSync } from 'node:fs';
const id = process.argv[2] ?? 'beijing', mood = process.argv[3] ?? 'clear';
// [名字, 目标点, 相机偏移, 等几秒]
const SHOTS = {
  machi: [['door', [-8, 1.3, 1.7], [1, 1, 6], 1.5], ['shop', [5.2, 1.4, 2.2], [1, 1, 7], 1.3], ['tree0', [-7, 3.6, 10.7], [4, 3, 12], 1.6], ['wire', [-3, 7.6, 4.2], [4, 2, 12], 0.35], ['person', null, [0.8, 1, 5], 0.7], ['bike', [-9, 1, 2.95], [1, 1, 5], 0.15]],
  uji: [['door', [-8, 2.3, 1.4], [1, 1, 6], 1.5], ['boat', null, [1.5, 2, 8], 2.2], ['ducks', null, [1, 2, 6], 1.2], ['tree1', [10.6, 3.4, 2.6], [3, 3, 10], 1.6], ['wire', [2, 8, 3.7], [4, 2, 12], 0.35], ['person', null, [0.8, 1, 5], 0.7]],
  beijing: [['door', [-5.3, 1.8, 0.8], [0.8, 0.8, 6], 1.6], ['window', [5.6, 5.7, -9.8], [0.6, 0.9, 4.2], 2.6], ['tree1', [10.4, 2.4, -1.2], [2, 2.5, 8], 1.1], ['signal', [8.4, 4.6, -5.7], [1.5, 1.5, 7], 0.4], ['tandem', null, [0.8, 1.4, 5], 0.2], ['tree0', [-7.2, 3.6, 10.6], [4, 3, 12], 1.6]],
  shanghai: [['door', [-9.55, 1.5, 1.3], [0.8, 0.8, 6], 1.6], ['pearl', [-3, 7, -10.7], [6, 6, 26], 1.2], ['towers', [3.5, 7, -10.7], [2, 1, 12], 0.2], ['tree1', [10.4, 3, 10.8], [3, 3, 10], 1.6], ['shop', [3.75, 1.4, 2], [1, 1, 7], 1.3], ['person', null, [0.8, 1, 5], 0.7]],
};
const { browser, page: p } = await open(`lock&place=${id}&mood=${mood}`, { context: { viewport: { width: 760, height: 560 } } }), files = [];
await p.evaluate(() => { const h = window.__hako; h.controls.enabled = false; h.controls.minDistance = 0; h.controls.update = () => {}; });
for (const [i, [name, target, off, wait]] of SHOTS[id].entries()) {
  const go = () => p.evaluate(([name, target, off]) => { const h = window.__hako, s = h.stage, t = s.targets.find((x) => x.name === name); let v = target; if (!v) { const b = s.targets[0].box.clone(); t.live(b); v = b.getCenter(b.min.clone()).toArray(); } h.controls.target.set(...v); h.camera.position.set(v[0] + off[0], v[1] + off[1], v[2] + off[2]); h.camera.lookAt(...v); return !!t; }, [name, target, off]);
  await go(); await p.evaluate((name) => { const s = window.__hako.stage; if (name === 'wire') s.shock(s.wires[9], 0.5, s.wires[9].points[0]); else s.targets.find((x) => x.name === name)?.act({ x: 0, y: 0, z: 0 }); }, name);
  await p.waitForTimeout(wait * 1000); if (!target) { await go(); await p.waitForTimeout(60); } const f = `shots/egg-${id}-${i}.png`; await p.screenshot({ path: f }); files.push(f);
}
if (p.errs.length) console.log('报错', [...new Set(p.errs)].slice(0, 4).join('\n  '));
const sheet = await browser.newPage({ viewport: { width: 1530, height: 1130 * Math.ceil(files.length / 4) - (files.length % 4 && files.length % 4 < 3 ? 565 : 0) } });
await sheet.setContent(`<body style="margin:0;display:flex;flex-wrap:wrap;gap:5px;background:#222">${files.map((f) => `<img src="data:image/png;base64,${readFileSync(f, 'base64')}">`).join('')}`); await sheet.waitForTimeout(300); await sheet.screenshot({ path: `shots/eggs-${id}${mood === 'clear' ? '' : `-${mood}`}.png` }); await browser.close();
