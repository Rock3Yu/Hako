// 把 assets-src/ 里的原始素材转成网页用的小文件，写进 src/assets/。macOS 上运行（用到 Chrome 和 afconvert）。
import { chromium } from 'playwright-core';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..'), browser = await chromium.launch({ channel: 'chrome', headless: true });
const page = await browser.newPage();
page.on('pageerror', (e) => console.log('错误', e.message));
await page.route('http://assets.local/**', (r) => {
  const u = decodeURIComponent(new URL(r.request().url()).pathname);
  if (u === '/') return r.fulfill({ contentType: 'text/html', body: '<script type="importmap">{"imports":{"three":"/node_modules/three/build/three.module.js","three/addons/":"/node_modules/three/examples/jsm/"}}</script>' });
  return r.fulfill({ contentType: u.endsWith('.js') ? 'text/javascript' : 'application/octet-stream', body: readFileSync(join(root, u)) });
});
await page.goto('http://assets.local/');

// ── 猫：FBX → 精简 JSON（平滑法线、去掉 IK 骨骼、补上坐姿和跃起）
const cat = await page.evaluate(async () => {
  const T = await import('three'), { FBXLoader } = await import('three/addons/loaders/FBXLoader.js'), U = await import('three/addons/utils/BufferGeometryUtils.js');
  const src = await new FBXLoader().loadAsync('/assets-src/Cat.fbx'); src.updateMatrixWorld(true);
  const mesh = src.getObjectByProperty('isSkinnedMesh', true), all = mesh.skeleton.bones, keep = [];
  src.traverse((n) => { if (n.isBone && !/^IK|_end$/.test(n.name)) keep.push(n); });
  const rd = (a, p = 4) => Array.from(a, (v) => +v.toFixed(p));
  const SCALE = 0.0017, norm = new T.Matrix4().makeScale(SCALE, SCALE, SCALE).multiply(new T.Matrix4().makeRotationY(-Math.PI / 2)); // 面朝 +z，单位米

  // 顶点：记下属于哪种毛色，焊接后重算平滑法线
  let g = mesh.geometry; const mat = new Float32Array(g.attributes.position.count); for (const q of g.groups) mat.fill(q.materialIndex, q.start, q.start + q.count);
  g.applyMatrix4(mesh.bindMatrix); g.setAttribute('mat', new T.BufferAttribute(mat, 1)); g.clearGroups(); g = U.toCreasedNormals(g, 1.15); g = U.mergeVertices(g, 1e-3);
  // 原模型没有眼睛：在头两侧找到表面，各补一颗小圆眼，跟着头骨走
  {
    const probe = new T.Mesh(new T.BufferGeometry().setAttribute('position', g.attributes.position).setIndex(g.index), new T.MeshBasicMaterial({ side: T.DoubleSide })), headBone = all.findIndex((b) => b.name === 'Bone003'), parts = [g];
    for (const side of [-1, 1]) {
      const hit = new T.Raycaster(new T.Vector3(276, 281, side * 200), new T.Vector3(0, 0, -side)).intersectObject(probe)[0]; if (!hit) throw new Error('没找到眼睛的位置');
      let e = U.mergeVertices(new T.IcosahedronGeometry(8.5, 1).deleteAttribute('uv')).toNonIndexed(); e.computeVertexNormals(); e = U.toCreasedNormals(e, 3); e = U.mergeVertices(e, 1e-3); e.scale(1, 1.15, 0.7).translate(hit.point.x, hit.point.y, hit.point.z - side * 1);
      const n = e.attributes.position.count, SI = g.attributes.skinIndex.array.constructor;
      e.setAttribute('skinIndex', new T.BufferAttribute(SI.from({ length: n * 4 }, (_, i) => (i % 4 ? 0 : headBone)), 4)); e.setAttribute('skinWeight', new T.BufferAttribute(Float32Array.from({ length: n * 4 }, (_, i) => (i % 4 ? 0 : 1)), 4)); e.setAttribute('mat', new T.BufferAttribute(new Float32Array(n).fill(3), 1)); parts.push(e);
    }
    g = U.mergeGeometries(parts);
  }
  const si = g.attributes.skinIndex, sw = g.attributes.skinWeight, idx = [], wts = [], stray = new Set();
  for (let i = 0; i < si.count; i++) { let sum = 0; const w = []; for (let k = 0; k < 4; k++) { const v = sw.getComponent(i, k), b = keep.indexOf(all[si.getComponent(i, k)]); if (v > 0 && b < 0) stray.add(all[si.getComponent(i, k)].name); const u = b < 0 ? 0 : v; idx.push(Math.max(0, b)); w.push(u); sum += u; } wts.push(...w.map((v) => v / (sum || 1))); }

  // 骨骼：骨架之外的上级变换烘进 arm 矩阵
  const inv = keep.map((b) => all.includes(b) ? mesh.skeleton.boneInverses[all.indexOf(b)] : b.matrixWorld.clone().invert());
  const arm = norm.clone().multiply(keep[0].parent.matrixWorld);
  const bones = keep.map((b, i) => ({ n: b.name, p: keep.indexOf(b.parent), t: rd(b.position.toArray(), 5), q: rd(b.quaternion.toArray(), 5), s: rd(b.scale.toArray()), inv: rd(inv[i].elements, 6) }));
  const names = new Set(keep.map((b) => b.name));

  const clips = src.animations.map((a) => ({ name: /walk/i.test(a.name) ? 'walk' : 'idle', duration: a.duration, tracks: a.tracks.filter((t) => names.has(t.name.split('.')[0]) && !t.name.endsWith('.scale')).map((t) => { const n = t.getValueSize(); let still = true; for (let i = n; i < t.values.length; i++) if (Math.abs(t.values[i] - t.values[i % n]) > 1e-3) still = false; return { name: t.name, times: still ? [0] : rd(t.times, 3), values: rd(still ? t.values.slice(0, n) : t.values) }; }) }));

  // 摆姿势：d 是躯干和尾巴相对静止姿态绕横轴转的角度，aim 是腿的每一段要指向的角度（度，0 朝前，-90 朝下），都是全局角，不累加
  const rest = keep.map((b) => ({ q: b.getWorldQuaternion(new T.Quaternion()), p: b.getWorldPosition(new T.Vector3()) })), axis = new T.Vector3(0, 0, 1);
  const at0 = (n) => keep.findIndex((b) => b.name === n);
  const tip = (n) => { const b = keep[at0(n)], e = b.children.find((c) => c.isBone), q = e.getWorldPosition(new T.Vector3()), o = rest[at0(n)].p; return (Math.atan2(q.y - o.y, q.x - o.x) * 180) / Math.PI; };
  const pose = (name, d, aim, at) => {
    d = { ...d }; for (const [chain, dirs] of aim) chain.forEach((n, i) => { d[n] = dirs[i] - tip(n); });
    const world = keep.map((b, i) => new T.Quaternion().setFromAxisAngle(axis, ((d[b.name] ?? 0) * Math.PI) / 180).multiply(rest[i].q)), top = keep[0].parent.getWorldQuaternion(new T.Quaternion());
    const tracks = keep.map((b, i) => { const p = keep.indexOf(b.parent), q = (p < 0 ? top : world[p]).clone().invert().multiply(world[i]); return { name: `${b.name}.quaternion`, times: [0], values: rd(q.toArray(), 5) }; });
    const local = keep[0].parent.worldToLocal(new T.Vector3(at[0], at[1], rest[0].p.z)); tracks.push({ name: `${keep[0].name}.position`, times: [0], values: rd(local.toArray(), 5) });
    return { name, duration: 1, tracks };
  };
  const FR = ['Bone014', 'Bone015', 'Bone016'], FL = ['Bone017', 'Bone018', 'Bone019'], BR = ['Bone011', 'Bone012', 'Bone013'], BL = ['Bone008', 'Bone009', 'Bone010'];
  clips.push(pose('sit', { Bone: 38, Bone001: 38, Bone002: 26, Bone003: 2, Bone004: 88, Bone005: 80, Bone006: 72, Bone007: 60 }, [[FR, [-88, -93, 0]], [FL, [-87, -92, 0]], [BR, [31, -139, 0]], [BL, [31, -139, 0]]], [-130, 72]));
  clips.push(pose('leap', { Bone: 6, Bone001: 6, Bone004: 60, Bone005: 55, Bone006: 45, Bone007: 40 }, [[FR, [-28, -40, -15]], [FL, [-38, -52, -25]], [BR, [-138, -158, -125]], [BL, [-128, -150, -118]]], [-130, 222]));
  return { stray: [...stray], json: { arm: rd(arm.elements, 6), pos: rd(g.attributes.position.array, 3), nor: rd(g.attributes.normal.array, 3), mat: rd(g.attributes.mat.array, 0), index: Array.from(g.index.array), si: idx, sw: rd(wts, 3), bones, clips } };
});
writeFileSync(join(root, 'src/assets/cat.json'), JSON.stringify(cat.json));
console.log('猫：顶点', cat.json.pos.length / 3, '三角形', cat.json.index.length / 3, '骨骼', cat.json.bones.length, '丢掉的权重骨骼', cat.stray.join(',') || '无');

// ── 声音：解码、处理后写 WAV，再压成 AAC
const tmp = mkdtempSync(join(tmpdir(), 'hako-'));
const encode = async (name, rate, fn) => {
  const { data, ch, sr } = await page.evaluate(fn); const pcm = Buffer.from(data, 'base64'), h = Buffer.alloc(44);
  h.write('RIFF', 0); h.writeUInt32LE(36 + pcm.length, 4); h.write('WAVEfmt ', 8); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(ch, 22); h.writeUInt32LE(sr, 24); h.writeUInt32LE(sr * ch * 2, 28); h.writeUInt16LE(ch * 2, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(pcm.length, 40);
  writeFileSync(join(tmp, 'x.wav'), Buffer.concat([h, pcm])); const out = join(root, `src/assets/${name}.m4a`);
  execFileSync('afconvert', [join(tmp, 'x.wav'), out, '-f', 'm4af', '-d', 'aac', '-b', String(rate)]); console.log(name, Math.round(statSync(out).size / 1024) + ' KB');
};
await page.evaluate(() => {
  window.pack = (chs, sr) => { const n = chs[0].length, o = new Int16Array(n * chs.length); for (let i = 0; i < n; i++) chs.forEach((c, k) => { o[i * chs.length + k] = Math.max(-1, Math.min(1, c[i])) * 32767; }); const b = new Uint8Array(o.buffer); let s = ''; for (let i = 0; i < b.length; i += 32768) s += String.fromCharCode(...b.subarray(i, i + 32768)); return { data: btoa(s), ch: chs.length, sr }; };
  window.load = async (f) => new OfflineAudioContext(1, 1, 44100).decodeAudioData(await (await fetch('/assets-src/' + f)).arrayBuffer());
});
// 雨：取 16 秒，首尾等功率交叠成无缝循环；前后各多留半秒周期内容，避开 AAC 的编码延迟
await encode('rain', 80000, async () => {
  const a = await window.load('rain.ogg'), sr = a.sampleRate, L = 16 * sr, F = 2 * sr, P = sr / 2, at = 3 * sr;
  return window.pack([0, 1].map((k) => { const d = a.getChannelData(k), loop = new Float32Array(L); for (let i = 0; i < L; i++) { loop[i] = d[at + i]; if (i < F) { const t = (i / F) * Math.PI / 2; loop[i] = d[at + i] * Math.sin(t) + d[at + L + i] * Math.cos(t); } } const o = new Float32Array(L + 2 * P); for (let i = 0; i < o.length; i++) o[i] = loop[(i - P + L) % L] * 1.6; return o; }), sr);
});
// 猫叫：滤掉低频底噪，首尾淡入淡出，拉到合适响度
await encode('meow', 64000, async () => {
  const a = await window.load('meow.ogg'), c = new OfflineAudioContext(1, a.length, a.sampleRate), s = c.createBufferSource(); s.buffer = a; let n = s;
  for (let i = 0; i < 3; i++) { const f = c.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 420; n.connect(f); n = f; }
  const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 6500; n.connect(lp).connect(c.destination); s.start(); const r = await c.startRendering(), d = r.getChannelData(0), N = d.length, e = Math.floor(0.68 * N), o = new Float32Array(e); let peak = 0;
  for (let i = 0; i < e; i++) { const t = i / N; o[i] = d[i] * Math.min(1, Math.max(0, (t - 0.03) / 0.06)) * Math.min(1, (0.68 - t) / 0.16); peak = Math.max(peak, Math.abs(o[i])); } for (let i = 0; i < e; i++) o[i] *= 0.8 / peak;
  return window.pack([o], a.sampleRate);
});
rmSync(tmp, { recursive: true }); await browser.close();
