// 交互检查：node tools/check.mjs [沙盘id,…|common] [eggs]   每个沙盘查贩卖机、猫、躲雨；common 查切换、过渡、声音、手机、低画质；加 eggs 只查彩蛋
import { open as start, ALL } from './open.mjs';
const what = (process.argv[2] ?? [...ALL, 'common'].join()).split(','); let bad = 0;
const ok = (name, pass, info = '') => { if (!pass) bad++; console.log(pass ? '通过' : '失败', name, info); };
const at = (p, v) => p.evaluate((v) => { const h = window.__hako, q = h.camera.position.clone().set(...v).project(h.camera); return [(q.x * 0.5 + 0.5) * innerWidth, (0.5 - q.y * 0.5) * innerHeight]; }, v);
const look = (p, v, off = [1.2, 1.3, 7]) => p.evaluate(([v, off]) => { const h = window.__hako; h.controls.enabled = false; h.controls.minDistance = 0; h.controls.target.set(...v); h.camera.position.set(v[0] + off[0], v[1] + off[1], v[2] + off[2]); }, [v, off]);
// 中途丢了 3D 画布会自动重载，标记消失就整段重来
async function run(name, query, opt, fn) {
  for (let round = 1; ; round++) {
    const { browser, page } = await start(`lock&${query}`, opt), list = []; let stop = null;
    try { await page.waitForTimeout(700); await page.evaluate(() => { window.__mark = 1; }); await fn(page, (...a) => list.push(a)); if (!(await page.evaluate(() => window.__mark))) stop = '画布丢了'; } catch (e) { stop = e.message.split('\n')[0]; }
    const errs = page.errs.filter((t) => !/LOST|lost|VALIDATE_STATUS/i.test(t)); await browser.close();
    if (stop && round < 5) continue;
    for (const [n, pass, info] of list) ok(`${name} ${n}`, pass, info); ok(`${name} 没有报错`, !errs.length && !stop, errs[0] ?? stop ?? ''); return;
  }
}

for (const id of what.filter((w) => ALL.includes(w) && process.argv[3] !== 'eggs')) await run(id, `place=${id}&mood=clear`, { context: { viewport: { width: 1200, height: 750 } } }, async (p, say) => {
  const m = await p.evaluate(() => { const v = window.__hako.stage.place.vending.machines[0]; return [v.x, (v.y ?? 0.14) + 1.1, v.z + 0.4]; });
  await look(p, m); await p.waitForTimeout(250); let [x, y] = await at(p, m);
  await p.mouse.move(x, y); await p.waitForTimeout(400); say('贩卖机悬停', (await p.evaluate(() => getComputedStyle(document.getElementById('view')).cursor)) === 'pointer');
  await p.mouse.click(x, y); await p.waitForTimeout(1500); await p.screenshot({ path: `shots/check-${id}-vending.png` });
  say('掉出饮料', await p.evaluate((g) => { const e = window.__hako.vending.mesh.instanceMatrix.array; return e[0] !== 0 && e[13] > g - 0.05 && e[13] < g + 0.3; }, m[1] - 1.1));
  const cat = () => p.evaluate(() => window.__hako.cats.list[0].pos.toArray()), c0 = await cat(); await look(p, [c0[0], c0[1] + 0.4, c0[2]], [0.6, 1.6, 6]); await p.waitForTimeout(250);
  const c1 = await cat(); [x, y] = await at(p, [c1[0], c1[1] + 0.35, c1[2]]); await p.mouse.move(x, y); await p.waitForTimeout(120); await p.mouse.click(x, y); await p.waitForTimeout(1600); const c2 = await cat(); say('猫跳开', Math.hypot(c1[0] - c2[0], c1[2] - c2[2]) > 0.5, c2.map((v) => v.toFixed(1)).join());
  await p.keyboard.press('2'); await p.waitForTimeout(10500);
  const dry = await p.evaluate(() => window.__hako.people.list.filter((q) => !q.clerk).map((q) => q.node)); if (id === 'beijing') say('按 2 是下雪，不下雨', await p.evaluate(() => { const o = (n) => window.__hako.scene.getObjectByName(n).visible; return o('snow') && !o('rain'); })); else say('下雨 10 秒后行人位置', dry.filter((n) => /^(s\d|in)/.test(n)).length >= 3, dry.join(' '));
  await p.evaluate(() => { const h = window.__hako; h.controls.target.set(0, 1.5, 1); h.camera.position.set(6, 9, 27); }); await p.waitForTimeout(300); await p.screenshot({ path: `shots/check-${id}-shelter.png` });
});

// 彩蛋：先在默认机位铺一张网格点一遍，看每样东西点不点得到；再凑近用真鼠标逐个点，看有没有反应
for (const id of what.filter((w) => ALL.includes(w))) await run(`${id} 彩蛋`, `place=${id}&mood=clear`, { context: { viewport: { width: 1200, height: 750 } } }, async (p, say) => {
  await p.evaluate(() => {
    const s = window.__hako.stage; window.__hits = {}; window.__dry = true; const note = (n) => { window.__hits[n] = (window.__hits[n] ?? 0) + 1; };
    for (const t of s.targets) { const act = t.act; t.act = (at) => { note(t.name ?? 'vend'); if (!window.__dry) act(at); }; } const shock = s.shock; s.shock = (...a) => { note('wire'); if (!window.__dry) shock(...a); };
  });
  const reach = await p.evaluate(() => { const v = document.getElementById('view'); window.__hako.run.freeze(0); window.__hako.controls.enabled = false; for (let y = 60; y < innerHeight - 90; y += 5) for (let x = 40; x < innerWidth - 40; x += 5) for (const type of ['pointerdown', 'pointerup']) v.dispatchEvent(new PointerEvent(type, { clientX: x, clientY: y, pointerType: 'mouse', bubbles: true })); return window.__hits; });
  const names = await p.evaluate(() => [...new Set(window.__hako.stage.targets.map((t) => t.name ?? 'vend')), 'wire']), miss = names.filter((n) => !reach[n]); say('默认机位都点得到', !miss.length, miss.length ? `点不到 ${miss.join()}` : JSON.stringify(reach));
  await p.evaluate(() => { window.__dry = false; });
  // 凑近点一下，返回点中的名字
  const tap = async (name, off = [0.8, 1, 6], n = 0) => {
    const spot = () => p.evaluate(([name, n]) => { const t = window.__hako.stage.targets.filter((t) => t.name === name)[n], b = window.__hako.stage.targets.find((t) => t.box).box.clone(); if (t.ball) return t.ball.center.toArray(); if (t.box) b.copy(t.box); else if (t.live(b) === false) return null; return b.getCenter(b.min.clone()).toArray(); }, [name, n]);
    let v = await spot(); await look(p, v, off); await p.waitForTimeout(200); v = await spot(); await p.evaluate(() => { window.__hits = {}; }); const [x, y] = await at(p, v); await p.mouse.move(x, y); await p.mouse.down(); await p.mouse.up(); return (await p.evaluate(() => Object.keys(window.__hits)[0])) === name;
  };
  const seen = (n) => p.evaluate((n) => !!window.__hako.scene.getObjectByName(n)?.visible, n), wait = (ms) => p.waitForTimeout(ms), doorOf = (i) => p.evaluate((i) => window.__hako.stage.doors.list[i].open, i);
  { const ok = await tap('door'); await wait(1300); const a = await doorOf(0); await wait(6500); say('点门打开，几秒后自己关上', ok && a > 0.95 && (await doorOf(0)) < 0.05, a.toFixed(2)); }
  { const ok = await tap('tree0', [3, 2, 11]); await wait(300); say('点树落叶', ok && (await seen('shaken'))); }
  { await p.evaluate(() => { window.__hoot = 0; const r = window.__hako.run, f = r.hoot; r.hoot = () => { window.__hoot++; f(); }; }); const ok = await tap('train', [2, 11, 13]); say('点火车鸣笛', ok && (await p.evaluate(() => window.__hoot)) === 1); await p.evaluate(() => window.__hako.run.freeze(-90)); }
  { const n = await p.evaluate(() => window.__hako.stage.targets.filter((t) => t.name === 'bike').length); let ok = false; for (let i = 0; i < n && !ok; i++) ok = await tap('bike', [0.5, 1.4, 5], i); await wait(60); say('点自行车响铃', ok && (await seen('sparks')), `${n} 辆`); await wait(900); }
  { let ok = false, i = 0; const n = await p.evaluate(() => window.__hako.people.list.length); for (; i < n && !ok; i++) ok = await tap('person', [0.8, 1, 4], i); i = await p.evaluate(() => window.__hako.people.list.findIndex((q) => q.halt > 1)) + 1; const a = await p.evaluate((i) => { const q = window.__hako.people.list[i]; return q ? [q.x, q.z, q.halt] : [0, 0, 0]; }, i - 1); await wait(900); const b = await p.evaluate((i) => { const q = window.__hako.people.list[i]; return q ? [q.x, q.z, q.halt] : [9, 9, 0]; }, i - 1); say('点人停下来', ok && a[2] > 1 && Math.hypot(a[0] - b[0], a[1] - b[1]) < 0.02, `第 ${i} 个人`); }
  { const v = await p.evaluate(() => { const s = window.__hako.stage, w = s.wires.reduce((a, b) => (a.points[0].distanceTo(a.points[1]) > b.points[0].distanceTo(b.points[1]) ? a : b)); return s.curve(w, 0.4, w.points[0].clone()).toArray(); }); await look(p, v, [0, 5, 7]); await wait(250); await p.evaluate(() => { window.__hits = {}; }); const [x, y] = await at(p, v); await p.mouse.click(x, y); await wait(60); say('点电线有电流', await p.evaluate(() => window.__hits.wire > 0) && (await seen('sparks'))); }
  const where = (n) => p.evaluate((n) => window.__hako.scene.getObjectByName(n).position.toArray(), n), far = (a, b) => Math.hypot(a[0] - b[0], a[2] - b[2]);
  if (id === 'uji') for (const [t, o, off] of [['boat', 'boat', [1, 5, 8]], ['ducks', 'ducks', [1, 7, 6]]]) { const a = await where(o); await wait(1500); const b = await where(o), ok = await tap(t, off); await wait(1200); const c = await where(o); await wait(1500); const d = await where(o); say(`点${t === 'boat' ? '船，船夫撑快' : '鸭子，游得快'}`, ok && far(c, d) > far(a, b) * 2.2, `${far(a, b).toFixed(2)} → ${far(c, d).toFixed(2)} 米`); }
  if (id === 'beijing') {
    { const ok = await tap('window', [0.6, 1, 5]); await wait(2200); await p.screenshot({ path: 'shots/check-lady.png' }); const a = await seen('lady'), vis = await p.evaluate(() => window.__hako.scene.getObjectByName('lady').children.at(-1).visible); await wait(10500); say('点窗户，女子探头，之后关窗', ok && a && vis && !(await p.evaluate(() => window.__hako.scene.getObjectByName('lady').children.at(-1).visible)) && (await doorOf(1)) < 0.05); }
    { const ok = await tap('tree1', [2, 2, 8]); await wait(1500); const low = await p.evaluate(() => { const a = window.__hako.scene.getObjectByName('fruit').children[0].instanceMatrix.array; let n = 0; for (let i = 13; i < a.length; i += 16) if (a[i] < 0.6) n++; return n; }); say('点果树掉果子', ok && low >= 3, `落地 ${low} 个`); }
    { const a = await where('tandem'); await wait(1000); const b = await where('tandem'), ok = await tap('tandem', [1, 3, 18]); say('双人自行车在城楼上骑，点了响铃', ok && far(a, b) > 0.5 && b[1] > 4); }
  }
  if (id === 'shanghai') {
    const col = () => p.evaluate(() => { let c; window.__hako.scene.traverse((o) => { if (o.material?.name === 'pearl') c = o.material.color.getHexString(); }); return c; }); const a = await col(); await wait(5200); say('电视塔自己变色', a !== (await col()), `${a} → ${await col()}`);
    const ok = await tap('pearl', [4, 5, 22]); await wait(500); const on = await seen('beams'); await wait(6200); say('点电视塔发射射线，几秒后收起', ok && on && !(await seen('beams')));
  }
});

// 信号灯拦火车、猫转头要看一段时间，单独开一页
if (what.includes('beijing')) await run('beijing 信号灯', 'place=beijing&mood=clear', { context: { viewport: { width: 1000, height: 640 } } }, async (p, say) => {
  const box = await p.evaluate(() => { const b = window.__hako.stage.targets.find((t) => t.name === 'signal').box; return b.getCenter(b.min.clone()).toArray(); }), state = () => p.evaluate(() => { const r = window.__hako.run; return { at: r.at, stop: r.stop, v: r.speed }; });
  await look(p, box, [1, 1.5, 8]); await p.waitForTimeout(200); const [x, y] = await at(p, box); await p.waitForFunction(() => window.__hako.run.at === null || window.__hako.run.at > 12, null, { timeout: 15000 }); await p.mouse.click(x, y); const red = await state(); await p.evaluate(() => window.__hako.run.call()); await p.waitForTimeout(9000); const s = await state(); await p.screenshot({ path: 'shots/check-signal.png' });
  say('变红灯，火车停在灯前', red.stop !== null && s.v < 0.05 && s.at !== null, JSON.stringify(s)); await p.mouse.click(x, y); await p.waitForTimeout(2500); const g = await state(); say('变绿灯，火车开走', g.stop === null && (g.at === null || g.at > s.at + 2), JSON.stringify(g));
});
if (what.includes('machi')) await run('猫扭头', 'place=machi&mood=clear', { context: { viewport: { width: 800, height: 500 } } }, async (p, say) => {
  const max = await p.evaluate(async () => { const { list } = window.__hako.cats, m = list.map(() => 0), t0 = performance.now(); while (performance.now() - t0 < 25000) { await new Promise(requestAnimationFrame); list.forEach((c, i) => { m[i] = Math.max(m[i], c.head.quaternion.angleTo(c.rest)); }); } return m.map((v) => Math.round((v * 180) / Math.PI)); }); say('25 秒里脖子最多转不到 45 度', Math.max(...max) < 45 && Math.max(...max) > 3, `${max.join('、')} 度`);
});

if (what.includes('common')) {
  await run('通用', 'mood=clear', { context: { viewport: { width: 1200, height: 750 } } }, async (p, say) => {
    const t = await p.evaluate(async () => { const h = window.__hako, sky = () => h.scene.fog.color.getHex(); dispatchEvent(new KeyboardEvent('keydown', { key: '4' })); const t0 = performance.now(); let last = sky(), at = t0; while (performance.now() - t0 < 2300) { await new Promise(requestAnimationFrame); if (sky() !== last) { last = sky(); at = performance.now(); } } return (at - t0) / 1000; });
    say('按 4 切到夜晚，过渡约 1.5 秒', t > 1.2 && t < 1.8, `${t.toFixed(2)}s`); say('氛围写进网址', p.url().includes('mood=night'));
    await p.keyboard.press('2'); await p.waitForTimeout(1500); const au = await p.evaluate(() => window.__hako.audio.state); say('雨声和猫叫已解码', au.ctx === 'running' && au.rain && au.meow > 0.3, JSON.stringify(au));
    await p.keyboard.press('m'); say('静音按钮', await p.evaluate(() => document.querySelector('#switch .mute').getAttribute('aria-pressed') === 'true'));
    const bar = () => p.evaluate(() => { const v = (s) => [...document.querySelectorAll(s)].filter((b) => b.offsetParent || b.getClientRects().length).length; return `${v('#switch button')}/${[...document.querySelectorAll('#switch kbd')].filter((k) => k.getClientRects().length).map((k) => k.textContent).join('')}`; });
    const b0 = await bar(); await p.keyboard.press('h'); const b1 = await bar(); await p.click('#switch .fold'); const b2 = await bar(); say('键标齐全，控件能隐藏和恢复', b0 === '10/12345678MH' && b1 === '1/' && b2 === b0, [b0, b1, b2].join(' → '));
    const now = () => p.evaluate(() => ({ place: window.__hako.stats.place, ...window.__hako.renderer.info.memory, programs: window.__hako.renderer.info.programs.length, objects: (() => { let n = 0; window.__hako.scene.traverse(() => n++); return n; })() }));
    const settled = (id) => p.waitForFunction((id) => window.__hako.stats.place === id && !document.body.classList.contains('swap'), id, { timeout: 8000 });
    await p.click('#switch button.place:nth-child(3)'); await settled('beijing'); say('点按钮切到北京，氛围不变', p.url().includes('place=beijing') && p.url().includes('mood=rain')); const seen = {}, took = [];
    for (let i = 0; i < 12; i++) { const id = ALL[i % 4], t0 = Date.now(); await p.keyboard.press(String(5 + (i % 4))); await settled(id); took.push(Date.now() - t0); await p.waitForTimeout(250); (seen[id] ??= []).push(await now()); }
    say('按 5–8 来回切三轮，每次不超过 2 秒', Math.max(...took) < 2000, `最长 ${Math.max(...took)} 毫秒`);
    for (const id of ALL) { const [, a, b] = seen[id]; say(`${id} 第二、三轮内存一致`, a.geometries === b.geometries && a.textures === b.textures && a.programs === b.programs && Math.abs(a.objects - b.objects) < 2, JSON.stringify(b)); }
    for (const k of ['5', '6', '8', '7', '6']) await p.keyboard.press(k); await settled('uji'); await p.waitForTimeout(900); say('连按几下停在最后一个', (await now()).place === 'uji');
  });
  const phone = { context: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true } }, S = () => ({ tier: window.__hako.stats.tier, calls: window.__hako.stats.calls, wide: document.documentElement.scrollWidth <= innerWidth });
  for (const id of ALL) await run(`手机竖屏 ${id}`, `place=${id}&mood=dusk`, phone, async (p, say) => { const s = await p.evaluate(S); await p.screenshot({ path: `shots/check-${id}-mobile.png` }); say('没有横向滚动', s.wide, JSON.stringify(s)); });
  for (const id of ALL) await run(`低画质 ${id}`, `place=${id}&mood=rain&quality=low`, { context: { viewport: { width: 1000, height: 640 } } }, async (p, say) => { const s = await p.evaluate(S); await p.screenshot({ path: `shots/check-${id}-low.png` }); say('能画出来', s.tier === 'low' && s.calls > 20, JSON.stringify(s)); });
}
process.exit(bad ? 1 : 0);
