import * as THREE from 'three';
import { MOODS, VARIANTS } from './moods.js';

const parse = (v) => (typeof v === 'string' ? new THREE.Color(v) : typeof v === 'number' ? v : Object.fromEntries(Object.entries(v).map(([k, x]) => [k, parse(x)])));
const clone = (v) => (v.isColor ? v.clone() : typeof v === 'number' ? v : Object.fromEntries(Object.entries(v).map(([k, x]) => [k, clone(x)])));
function mix(out, a, b, t) {
  for (const k in out) {
    if (typeof out[k] === 'number') out[k] = a[k] + (b[k] - a[k]) * t;
    else if (out[k].isColor) out[k].copy(a[k]).lerp(b[k], t);
    else mix(out[k], a[k], b[k], t);
  }
}

// 从当前状态平滑过渡到目标氛围，中途改主意也不会跳变
export function createMoodController(initial, apply, onChange) {
  const table = parse(MOODS), variants = parse(VARIANTS), now = clone(table[initial]);
  let from = null, target = initial, t = 1, weather = null;
  const goal = () => (target === 'rain' && weather ? variants[weather] : table[target]);
  const DURATION = 1.5;
  apply(now); onChange(initial);
  return {
    get key() { return target; },
    get now() { return now; }, // 眼下的插值结果，过渡途中也能拿
    get busy() { return t < 1; },
    // 换沙盘时告诉它按 2 是雨还是雪。这时画面是黑的，直接换过去
    dress(kind = null) { if (kind === weather) return; weather = kind; if (target === 'rain') { from = goal(); t = 1; mix(now, from, from, 1); apply(now); } },
    get snowy() { return target === 'rain' && weather === 'snow'; },
    set(key, instant) {
      if (!table[key] || key === target) return;
      target = key; from = clone(now); t = instant ? 0.9999 : 0; onChange(key);
    },
    update(dt) {
      if (t >= 1) return;
      t = Math.min(1, t + dt / DURATION);
      mix(now, from, goal(), t * t * (3 - 2 * t));
      apply(now);
    },
  };
}
