import { HALF } from '../core/layout.js';
import { TRAIN_LEN } from '../objects/train.js';

const SPEED = 7.5, BRAKE = 3.2, END = HALF + 3.4 + TRAIN_LEN / 2;

// 隔一阵从左侧开过一次。stop 有值时（信号灯变红），车头停在那个 x 前面，变绿再走；来不及刹住就开过去
export function createTrainRun({ every: EVERY = 26, first = 3 } = {}) {
  let train = null, clock = EVERY - first, x = null, held = false, v = SPEED, puff = 0;
  return {
    stop: null,
    dress(mesh) { train = mesh; },
    update(dt, time) {
      if (held) return;
      clock += dt; puff = Math.max(0, puff - dt);
      if (x === null && clock >= EVERY) { clock = 0; x = -END; v = SPEED; }
      if (x !== null) {
        const room = this.stop === null ? Infinity : this.stop - (x + TRAIN_LEN / 2), limit = room > -0.05 && room > (v * v) / (2 * BRAKE) - 0.6 ? (room < 0.03 ? 0 : Math.sqrt(2 * BRAKE * room)) : SPEED;
        v = Math.min(limit, v + 2.6 * dt, SPEED); if (v < SPEED) clock = 0;
        x += v * dt; if (x > END) x = null;
      }
      train.visible = x !== null;
      if (x !== null) { const k = Math.min(1, v / SPEED); train.position.x = x; train.position.y = train.userData.rail + Math.sin(time * 9) * 0.006 * k + Math.abs(Math.sin(puff * 14)) * 0.03 * puff; train.rotation.x = Math.sin(time * 5) * 0.003 * k; }
    },
    hoot() { puff = 0.7; },
    // 给声音用：-1 到 1 的左右位置和 0 到 1 的响度，停着的时候没声音
    get sound() { return x === null ? { pan: 0, level: 0, pace: 1 } : { pan: Math.max(-1, Math.min(1, x / 16)), level: Math.max(0, 1 - Math.max(0, Math.abs(x) - 5) / (END - 5)) * Math.min(1, (v / SPEED) * 1.15), pace: Math.max(0.15, v / SPEED) }; },
    get at() { return x; }, get speed() { return v; },
    call() { if (x === null) clock = EVERY; },
    freeze(at) { held = true; x = at; train.position.x = at; train.visible = true; },
  };
}
