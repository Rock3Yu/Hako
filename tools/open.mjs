// 各检查脚本共用：打开打包好的页面，等它画出来。本机显存紧张时浏览器偶尔会丢掉 3D 画布，这里换个新浏览器再试
import { chromium } from 'playwright-core';
import { mkdirSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
export const PAGE = pathToFileURL(resolve('dist/index.html')).href, ALL = ['machi', 'uji', 'beijing', 'shanghai'];
export async function open(query, { context = {}, args = [], init, tries = 6 } = {}) {
  mkdirSync('shots', { recursive: true });
  for (let i = 1; ; i++) {
    const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-angle=metal', ...args] });
    const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 }, ...context })).newPage();
    page.errs = []; let lost = false;
    page.on('pageerror', (e) => page.errs.push(e.message)); page.on('console', (m) => { const t = m.text(); if (/LOST|context lost/i.test(t)) lost ||= !/loseContext/.test(t); if (m.type() === 'error' || /atlas|没生效/.test(t)) page.errs.push(t.slice(0, 600)); });
    if (init) await page.addInitScript(init);
    try { await page.goto(`${PAGE}?${query}`); await page.waitForFunction(() => window.__hako?.stats.ready > 0, null, { timeout: 5000, polling: 100 }); await page.waitForTimeout(250); if (lost) throw new Error('丢了 3D 画布'); if (i > 1) console.log(`（${query}：第 ${i} 次才打开）`); return { browser, page }; } catch (e) {
      const errs = page.errs.filter((t) => !/LOST|lost|VALIDATE_STATUS/i.test(t)); await browser.close();
      if (i >= tries || (errs.length && !lost && i > 1)) { console.log('打不开', query, errs[0] ?? e.message.split('\n')[0]); throw e; }
    }
  }
}
