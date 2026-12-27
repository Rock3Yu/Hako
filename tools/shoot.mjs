// 用法：node tools/shoot.mjs [氛围,...] [机位,...] [--place=id,...] [--mobile] [--perf]   先 npm run build
import { open } from './open.mjs';

const args = process.argv.slice(2), flags = args.filter((a) => a.startsWith('--')), [m = 'clear,rain,dusk,night', c = 'full,shop,close'] = args.filter((a) => !a.startsWith('--'));
const mobile = flags.includes('--mobile'), perf = flags.includes('--perf'), places = (flags.find((f) => f.startsWith('--place='))?.slice(8) ?? 'machi').split(',');
const context = mobile ? { viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, hasTouch: true, isMobile: true } : { deviceScaleFactor: perf ? 2 : 1 };
for (const place of places) for (const cam of c.split(',')) for (let round = 1, todo = m.split(','); todo.length; round++) {
  const { browser, page } = await open(`place=${place}&mood=${todo[0]}&cam=${cam}&lock&quality=${mobile ? 'mid' : 'high'}`, { context, args: perf ? ['--disable-frame-rate-limit', '--disable-gpu-vsync'] : [] });
  try {
    while (todo.length) {
      const mood = todo[0]; await page.evaluate((k) => { const h = window.__hako; h.mood.set(k, true); h.run.freeze(-3); }, mood); await page.waitForTimeout(700);
      const s = await page.evaluate(async (ms) => { const a = window.__hako.stats, f = a.frames, t = performance.now(); let calls = 0; const id = setInterval(() => { calls = Math.max(calls, a.calls); }, 7); await new Promise((r) => setTimeout(r, ms)); clearInterval(id); return { tier: a.tier, calls, tris: a.triangles, readyMs: Math.round(a.ready), builtMs: a.built, fps: Math.round((a.frames - f) / ((performance.now() - t) / 1000)) }; }, perf ? 2000 : 250);
      if (!s.fps) throw new Error('画面停了'); if (!perf) await page.screenshot({ path: `shots/${mobile ? 'm-' : ''}${place}-${mood}-${cam}.png` });
      console.log(place, mood, cam, JSON.stringify(s)); todo.shift();
    }
    if (page.errs.length) console.log('报错', [...new Set(page.errs)].slice(0, 4).join('\n  '));
  } catch (e) { if (round > 4) throw e; } // 中途丢了 3D 画布，页面会自己重载，这里换个浏览器接着拍
  await browser.close();
}
