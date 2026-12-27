// 自由机位检查：node tools/angles.mjs [氛围] [沙盘id]   从背面、俯视、小巷等角度找穿模和悬空，拼成一张 shots/angles-<id>.png
import { open } from './open.mjs';
const mood = process.argv[2] ?? 'clear', place = process.argv[3] ?? 'machi';
const V = { top: [[4, 46, 14], [0, 0, 0]], back: [[-20, 16, -38], [0, 2, 0]], east: [[36, 12, 6], [4, 2, -1]], alley: [[-0.5, 4, 13], [-2.4, 1.8, 0]], tree: [[-2, 5, 26], [-7, 3, 10]], train: [[14, 11, 8], [3, 6, -9]], inside: [[4.5, 3, 11], [3.2, 1.9, -1]], west: [[-34, 10, 14], [-6, 2, 1]] };
let shots = [];
// 中途丢了 3D 画布页面会自己重载，标记会消失，这时整组重拍
for (let round = 1; round < 6; round++) {
  const { browser, page } = await open(`mood=${mood}&place=${place}&lock`, { context: { viewport: { width: 900, height: 600 } } }); shots = [];
  try {
    await page.waitForTimeout(700); await page.evaluate(() => { window.__mark = 1; });
    for (const [p, t] of Object.values(V)) {
      await page.evaluate(([p, t]) => { const h = window.__hako; h.run.freeze(-3); h.controls.enabled = false; h.controls.minPolarAngle = 0; h.controls.maxPolarAngle = 3; h.controls.target.set(...t); h.camera.position.set(...p); }, [p, t]);
      await page.waitForTimeout(300); shots.push((await page.screenshot({ type: 'jpeg', quality: 88 })).toString('base64'));
    }
    if (await page.evaluate(() => window.__mark && window.__hako)) { await browser.close(); break; }
  } catch { /* 重来 */ }
  await browser.close();
}
const { chromium } = await import('playwright-core'), b = await chromium.launch({ channel: 'chrome', headless: true }), s = await b.newPage({ viewport: { width: 1800, height: 2400 } });
await s.setContent(`<body style="margin:0;display:grid;grid-template-columns:900px 900px">${shots.map((d) => `<img src="data:image/jpeg;base64,${d}">`).join('')}`); await s.waitForTimeout(200);
await s.screenshot({ path: `shots/angles-${place}.png` }); await b.close();
