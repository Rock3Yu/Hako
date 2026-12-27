// 多个版本轮流测每帧显卡耗时：node tools/gpu-ab.mjs 氛围 轮数 a.html b.html …（macOS）
// 文件名后可接 ?place=uji 这样的参数，或 @脚本，加载后先执行，例如 'dist/index.html@h.setAO(false)'，h 是 window.__hako，o(名字) 取物件
import { chromium } from 'playwright-core';
import { execSync } from 'node:child_process';
import { basename, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
const [mood, rounds, ...files] = process.argv.slice(2), wait = (t) => new Promise((r) => setTimeout(r, t));
const own = (pid) => { let t = 0; for (const x of execSync('ioreg -r -l -w0 -c IOAccelerator', { maxBuffer: 1e9 }).toString().split('+-o ')) { const m = x.match(/"IOUserClientCreator" = "pid (\d+),/); if (m && pid.includes(m[1])) for (const y of x.matchAll(/"accumulatedGPUTime"=(\d+)/g)) t += Number(y[1]); } return t / 1e6; };
async function measure(entry) {
  const [path, js] = entry.split('@'), [file, extra = ''] = path.split('?'), b = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-angle=metal', '--disable-frame-rate-limit', '--disable-gpu-vsync'] });
  try {
    const p = await (await b.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 })).newPage();
    const pid = execSync(`ps -Ao pid,command | grep -- '--type=gpu-process' | grep playwright_chromiumdev | grep -v grep | awk '{print $1}'`).toString().trim().split(/\s+/);
    await p.goto(`${pathToFileURL(resolve(file)).href}?lock&mood=${mood}&${extra}`); await p.waitForFunction(() => window.__hako?.stats.ready > 0, null, { timeout: 9000 });
    if (js) await p.evaluate(`{ const h = window.__hako, o = (n) => h.scene.getObjectByName(n); ${js} }`);
    await wait(900); const f = () => p.evaluate(() => window.__hako.stats.frames), f0 = await f(), g0 = own(pid); await wait(1500); const g1 = own(pid), f1 = await f();
    return f1 - f0 > 20 ? (g1 - g0) / (f1 - f0) : null;
  } catch { return null; } finally { await b.close(); }
}
const res = files.map(() => []); let bad = 0;
for (let r = 0; r < Number(rounds); r++) for (let i = 0; i < files.length; i++) { let v = await measure(files[i]); if (v === null) { bad++; v = await measure(files[i]); } if (v !== null) res[i].push(v); }
const med = (a) => [...a].sort((x, y) => x - y)[(a.length - 1) >> 1] ?? NaN;
files.forEach((f, i) => console.log(mood, (f.includes('@') ? f.split('@')[1].slice(0, 44) : basename(f).replace('.html', '')).padEnd(24), '中位', med(res[i]).toFixed(2), 'ms  各轮', res[i].map((v) => v.toFixed(1)).join(' ')));
if (bad) console.log('重测', bad, '次');
