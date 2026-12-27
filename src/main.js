import * as THREE from 'three';
import { initMaterials, setAO, U } from './core/materials.js';
import { probe, createGovernor, createPacer } from './core/quality.js';
import { createCamera } from './core/camera.js';
import { precompile } from './core/precompile.js';
import { createLights } from './core/lights.js';
import { createAudio } from './core/audio.js';
import { createUI } from './core/ui.js';
import { buildStage } from './core/stage.js';
import { createSky } from './fx/sky.js';
import { createReflection } from './fx/reflection.js';
import { createParticles } from './fx/particles.js';
import { createPost } from './fx/post.js';
import { createInteraction } from './motion/interaction.js';
import { createMoodController } from './mood/controller.js';
import { MOOD_KEYS } from './mood/moods.js';
import { PLACES } from './places/index.js';

const canvas = document.getElementById('view'), params = new URLSearchParams(location.search);

function boot(q) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !q.post, depth: !q.post, powerPreference: 'default' }); // 有后期时抗锯齿在后期的画布里做，这里再开一份要白占一百多兆显存
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.info.autoReset = false;

  initMaterials(q);
  const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0xffffff, 50, 200);
  const view = createCamera(canvas, params.get('cam') ?? 'full'), { camera, controls } = view;
  const lights = createLights(scene, renderer, q), sky = createSky(scene), audio = createAudio();

  const particles = createParticles(scene, q), post = q.post ? createPost(renderer) : null; if (q.post === 'lite') post.lite = true;
  const reflection = createReflection(renderer, scene, q.reflect), touch = createInteraction(canvas, camera);

  let mood, stage = null, vend = 0, fogNear = 0, fogFar = 100, postOn = !!post, dpr = Math.min(devicePixelRatio || 1, q.dpr);
  const apply = (m) => {
    lights.apply(m); sky.apply(m, lights.dir); post?.apply(m); particles.apply(m); ui.apply(m); audio.setMix(m.sound);
    scene.fog.color.copy(m.fog.color); fogNear = m.fog.near; fogFar = m.fog.far; renderer.toneMappingExposure = m.exposure;
    U.uInterior.value = m.glow.interior; U.uSign.value = m.glow.sign; U.uWindow.value = m.glow.window; U.uLamp.value = m.glow.lamp; U.uBlossom.value = m.glow.blossom; vend = m.glow.vend; U.uSkyTint.value.copy(m.fog.color); if (stage) stage.vending.base = vend;
    U.uWet.value = m.wet; U.uRain.value = m.rain; U.uSnow.value = m.snow; U.uPearl.value = 0.28 + m.glow.lamp * 0.42; U.uWind.value = m.wind;
  };
  const remember = (k, v) => { const url = new URL(location.href); url.searchParams.set(k, v); try { history.replaceState(null, '', url); } catch { /* file:// 下个别浏览器不允许改地址 */ } };
  const ui = createUI({ places: PLACES, onPlace: (id) => go(id), onMood: (k) => mood.set(k), onMute: () => { audio.start(); return audio.toggle(); } });
  const first = params.get('mood');
  mood = createMoodController(MOOD_KEYS.includes(first) ? first : MOOD_KEYS[Number(first) - 1] ?? 'clear', apply, (k) => {
    ui.mood(k); remember('mood', k);
  });

  const resize = () => {
    const w = innerWidth, h = innerHeight; renderer.setPixelRatio(dpr); renderer.setSize(w, h, false); view.resize(w, h);
    const s = renderer.getDrawingBufferSize(new THREE.Vector2()); post?.resize(s.x, s.y); reflection.resize(s.x, s.y);
  };
  addEventListener('resize', resize); resize();
  addEventListener('pointerdown', audio.start, { capture: true }); addEventListener('keydown', audio.start);
  document.addEventListener('visibilitychange', () => audio.pause(document.hidden));

  const govern = params.has('lock') ? () => {} : createGovernor([
    () => { dpr = Math.min(dpr, 1.25); resize(); }, () => { lights.setShadow(1024); shadowTick = 0; dpr = Math.min(dpr, 1.1); resize(); },
    () => { reflection.enabled = false; if (post) post.lite = true; }, () => { setAO(false); dpr = Math.min(dpr, 1); resize(); },
  ], matchMedia('(pointer: coarse)').matches ? 30 : 48);

  const pacer = params.has('lock') ? null : createPacer(); // lock：截图和测速用，不限帧也不降级
  let lost = false, playing = false, last = performance.now(), time = 0, frames = 0, shadowTick = 0, loop = 0;
  const stats = { calls: 0, triangles: 0, tier: q.name, ready: 0 };
  function frame(now) {
    if (lost || !playing) return;
    if (pacer && !pacer.due(now, last)) { loop = requestAnimationFrame(frame); return; }
    const raw = (now - last) / 1000, dt = Math.min(raw, 0.05); last = now; time += dt;
    U.uTime.value = time;
    govern(raw, pacer?.limit); mood.update(dt); view.update(dt); touch.update();
    stage.update(dt, time, { rainy: mood.key === 'rain' && !mood.snowy, snowy: mood.snowy, night: mood.key === 'night', pointed: touch.vend, wind: U.uWind.value }); audio.update(stage.run.sound, U.uRain.value);
    sky.update(time, camera); const d = camera.position.distanceTo(controls.target); scene.fog.near = d + fogNear; scene.fog.far = d + fogFar;

    renderer.info.reset(); reflection.render(camera);
    // 阴影隔一帧更新一次，切换氛围时每帧更新。要放在倒影之后，否则会被倒影那遍用掉
    renderer.shadowMap.needsUpdate = shadowTick++ % 2 === 0 || mood.busy;
    if (postOn) post.render(scene, camera, controls.target); else renderer.render(scene, camera);
    stats.calls = renderer.info.render.calls; stats.triangles = renderer.info.render.triangles; stats.frames = ++frames;
    if (frames === 300) { try { sessionStorage.removeItem('hako-retry'); } catch { /* 无所谓 */ } }
    if (frames === 2) { document.body.classList.add('ready'); document.body.classList.remove('swap'); stats.ready ||= performance.now(); stats.place = stage.place.id; }
    loop = requestAnimationFrame(frame);
  }
  renderer.shadowMap.autoUpdate = false;

  // 换沙盘：淡出 → 拆掉旧的 → 搭新的 → 编译 → 淡入。连点几下时只去最后点的那个
  let wanted = null, busy = false;
  async function go(id) {
    if (!PLACES.some((p) => p.id === id)) id = PLACES[0].id;
    wanted = id; ui.place(id); if (busy) return; busy = true;
    while (wanted !== stage?.place.id && !lost) {
      const place = PLACES.find((p) => p.id === wanted);
      if (stage) { document.body.classList.add('swap'); await new Promise((r) => setTimeout(r, 380)); }
      playing = false; stage?.dispose(); if (lost) break;
      const t0 = performance.now();
      stage = buildStage(place, { renderer, scene, camera, q, audio }); stage.vending.base = vend;
      mood.dress(place.weather); lights.place(place.lamps); lights.apply(mood.now); particles.dress(place.leaves, place.steam); reflection.dress([...stage.unseen, ...sky.objects, ...particles.wet], !!place.water); touch.dress(stage, place); view.dress(place.views); audio.setPlace({ ...place.sounds, cat: place.cat });
      document.title = `箱庭 · ${place.title}`; canvas.setAttribute('aria-label', `${place.title}微缩沙盘，可拖动旋转、滚轮缩放`); remember('place', place.id);
      await precompile(renderer, scene, camera, postOn ? post : null).catch(() => {});
      if (lost) break;
      last = performance.now(); stats.compiled = last; stats.built = Math.round(last - t0); shadowTick = 0; playing = true; frames = 0; cancelAnimationFrame(loop); loop = requestAnimationFrame(frame);
    }
    busy = false;
  }
  go(params.get('place'));
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault(); lost = true; retry();
  });
  window.__hako = { stats, post, reflection, setAO, audio, mood, renderer, scene, camera, controls, go, step: () => time, get stage() { return stage; }, get run() { return stage.run; }, get cats() { return stage.cats; }, get vending() { return stage.vending; }, get people() { return stage.people; } };
}

const note = (id) => { for (const e of document.querySelectorAll('.note')) e.style.display = e.id === id ? 'grid' : 'none'; };
// 显存不够时浏览器会收回画布：停下画面，隔一会儿重新载入，越等越久，最多四次。第二次起改用省显存的中档画质
const tries = () => { try { return Number(sessionStorage.getItem('hako-retry') ?? 0); } catch { return 0; } };
function retry() {
  document.body.classList.remove('ready');
  let n = 4; try { n = Number(sessionStorage.getItem('hako-retry') ?? 0); sessionStorage.setItem('hako-retry', n + 1); } catch { /* 存不了就不重试，免得无限刷新 */ }
  if (n < 4) setTimeout(() => location.reload(), 500 * 3 ** n); else note('fail');
}
// 显卡进程刚重启时，浏览器会有一两分钟不给 3D 画布，这段时间隔几秒再问一次
async function start() {
  let q = null;
  for (let i = 0; !(q = probe(params.get('quality') ?? (tries() > 1 ? 'mid' : null))); i++) {
    if (!window.WebGL2RenderingContext || i >= 30) return note('fail');
    if (i > 0) note('wait');
    await new Promise((r) => setTimeout(r, i ? 5000 : 800));
  }
  note();
  try { boot(q); } catch (err) { console.error(err); retry(); }
}
start();
