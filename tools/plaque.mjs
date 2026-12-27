// 铭牌清晰度截图：node tools/plaque.mjs   四个沙盘各拍一张近的，拼成 shots/plaque.png
import { open, ALL } from './open.mjs';
const one = async (id, n = 1) => {
  const { browser, page } = await open(`lock&mood=clear&place=${id}`, { context: { viewport: { width: 900, height: 560 } } });
  try { await page.waitForTimeout(700); await page.evaluate(() => { window.__mark = 1; const { camera, controls } = window.__hako; controls.enabled = false; controls.minDistance = 0; controls.target.set(0, 0.6, 8); camera.position.set(2.5, 2.6, 25); }); await page.waitForTimeout(400); const s = await page.screenshot({ type: 'jpeg', quality: 90 }); if (await page.evaluate(() => !!window.__mark)) return s.toString('base64'); } catch (e) { if (n > 4) throw e; } finally { await browser.close(); }
  return one(id, n + 1);
};
const shots = []; for (const id of ALL) shots.push(await one(id));
const { chromium } = await import('playwright-core'), b = await chromium.launch({ channel: 'chrome', headless: true }), p = await b.newPage({ viewport: { width: 1800, height: 1120 } });
await p.setContent(`<body style="margin:0;display:grid;grid-template-columns:900px 900px">${shots.map((d) => `<img src="data:image/jpeg;base64,${d}">`).join('')}`); await p.waitForTimeout(200); await p.screenshot({ path: 'shots/plaque.png' }); await b.close();
