// 按设备挑一档画质，运行中帧率不够再往下降。post 为 'lite' 时只做色调映射和抗锯齿，不算虚化和辉光
export const TIERS = {
  high: { name: 'high', dpr: 1.5, shadow: 2048, post: true, reflect: 0.5, ao: true, groundSize: 2048, trees: 1, rain: 1500 },
  mid: { name: 'mid', dpr: 1.25, shadow: 1536, post: true, reflect: 0.35, ao: true, groundSize: 2048, trees: 0.8, rain: 1000 },
  low: { name: 'low', low: true, dpr: 1, shadow: 1024, post: 'lite', reflect: 0, ao: false, groundSize: 1024, trees: 0.55, rain: 600 },
};

// 先用一张临时画布探一下显卡：能不能用、是哪一档。拿不到就返回 null
export function probe(force) {
  const gl = document.createElement('canvas').getContext('webgl2');
  if (!gl) return null;
  const tier = pickTier(gl, force); if (!gl.getExtension('EXT_color_buffer_float')) tier.post = false; // 后期要用 HDR 画布
  gl.getExtension('WEBGL_lose_context')?.loseContext();
  return tier;
}

function pickTier(gl, force) {
  if (TIERS[force]) return { ...TIERS[force] };
  const ext = gl.getExtension('WEBGL_debug_renderer_info'), gpu = ext ? String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)) : '';
  const cores = navigator.hardwareConcurrency || 4, mem = navigator.deviceMemory || 8, touch = matchMedia('(pointer: coarse)').matches;
  if (/swiftshader|llvmpipe|software|Mali-[4T]|Adreno \(TM\) [3-5]/i.test(gpu) || cores <= 2 || mem <= 2) return { ...TIERS.low };
  if (touch || cores <= 4 || mem <= 4) return { ...TIERS.mid };
  return { ...TIERS.high };
}

// 省电：平时 30 帧；拖动、滚轮、点击、按键之后几秒升到 60 帧；一分钟没碰、或窗口不在最前时降到 20 帧。
// 画面一直在动，不能完全停下；切到别的标签页时浏览器会自己停
export const ACTIVE_FPS = 60, IDLE_FPS = 30, REST_FPS = 20, REST_AFTER = 60;
export function createPacer(hold = 2.5) {
  let until = 0, seen = performance.now(), front = document.hasFocus();
  const wake = () => { seen = performance.now(); until = seen + hold * 1000; };
  addEventListener('blur', () => { front = false; }); addEventListener('focus', () => { front = true; seen = performance.now(); });
  for (const e of ['pointerdown', 'pointerup', 'wheel', 'keydown', 'resize']) addEventListener(e, wake, { capture: true, passive: true });
  addEventListener('pointermove', (e) => { if (e.buttons) wake(); else seen = performance.now(); }, { capture: true, passive: true });
  return {
    limit: IDLE_FPS,
    // 返回 true 表示这次刷新该画一帧；留 4 毫秒余量，免得和屏幕刷新错开半拍
    due(now, last) { this.limit = now < until ? ACTIVE_FPS : front && now - seen < REST_AFTER * 1000 ? IDLE_FPS : REST_FPS; return now - last >= 1000 / this.limit - 4; },
  };
}

// 每 2 秒看一次平均帧时间，连续两次偏慢就降一级。限帧时按当前上限的八成算慢
export function createGovernor(steps, target) {
  let acc = 0, n = 0, slow = 0, i = 0, warm = 3, was = 0;
  return (dt, limit) => {
    if (limit !== was) { was = limit; acc = n = 0; return; }
    if (warm > 0) { warm -= dt; return; }
    if (dt > 0.25) return; // 切回标签页
    acc += dt; n++;
    if (acc < 2) return;
    const fps = n / acc; acc = 0; n = 0;
    slow = fps < Math.min(target, limit * 0.8) ? slow + 1 : 0;
    if (slow >= 2 && i < steps.length) { steps[i++](); slow = 0; warm = 1; }
  };
}
