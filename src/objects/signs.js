import { GOODS, PALETTE as P } from '../core/palette.js';
import { fill, text, vtext } from '../core/atlas.js';
import { rng } from '../core/layout.js';

// 几个沙盘共用的招牌画法，都画在图集上
// 贩卖机正面。cold、price 是中间那块牌子上的字
export function vending(g, w, h, body, trim, name, seed, { cold = 'つめた〜い', price = '100円', goods = GOODS } = {}) {
  const r = rng(seed);
  fill(g, body, 0, 0, w, h);
  fill(g, trim, 0, 0, w, h * 0.085); text(g, 'white', name, w / 2, h * 0.045, h * 0.05);
  fill(g, 'offWhite', w * 0.06, h * 0.105, w * 0.88, h * 0.43, 5);
  for (let row = 0; row < 3; row++) {
    const y = h * (0.125 + row * 0.138);
    for (let i = 0; i < 7; i++) {
      const x = w * (0.095 + i * 0.118), key = goods[(r() * goods.length) | 0], bw = w * 0.085, bh = h * 0.088;
      fill(g, key, x, y + h * 0.008, bw, bh, 5); fill(g, 'white', x, y + h * 0.04, bw, bh * 0.28);
      fill(g, 'metal', x + bw * 0.25, y, bw * 0.5, h * 0.01);
      fill(g, i % 3 === 2 ? 'red' : 'blue', x, y + h * 0.103, bw, h * 0.013, 2);
    }
    fill(g, 'grey', w * 0.06, y + h * 0.122, w * 0.88, 2);
  }
  fill(g, trim, w * 0.06, h * 0.57, w * 0.52, h * 0.15, 6); text(g, 'white', cold, w * 0.32, h * 0.62, h * 0.038); text(g, 'yellow', price, w * 0.32, h * 0.675, h * 0.042);
  fill(g, 'metal', w * 0.66, h * 0.57, w * 0.26, h * 0.2, 4); fill(g, 'ink', w * 0.7, h * 0.59, w * 0.18, h * 0.03); fill(g, 'yellow', w * 0.71, h * 0.64, w * 0.07, h * 0.025, 2); fill(g, 'ink', w * 0.83, h * 0.64, 4, h * 0.03);
  fill(g, 'ink', w * 0.08, h * 0.81, w * 0.84, h * 0.11, 5); fill(g, 'rubber', w * 0.11, h * 0.825, w * 0.78, h * 0.055, 4);
}


// 长条旗：竖排大字，底下一行小字
export const flag = (key, big, small, o = {}) => [96, 330, (g, w, h) => { fill(g, key, 0, 0, w, h); fill(g, o.edge ?? 'white', 0, 0, w, 14); const n = [...big].length, step = Math.min(82, 226 / n); vtext(g, o.ink ?? 'white', big, w / 2, 20 + step * 0.62, Math.min(66, step * 0.88), step, { weight: 800, ...o }); text(g, o.sub ?? 'cream', small, w / 2, 304, 19); }];

// 暖帘：一块布分成几幅，一幅一个字。字少就只写中间
export const curtain = (key, chars, o = {}) => [420, 130, (g, w, h) => { fill(g, key, 0, 0, w, h); const list = [...chars], n = o.panels ?? list.length; list.forEach((ch, i) => text(g, o.ink ?? 'white', ch, (w * (i + 0.5)) / list.length, h * 0.55, o.size ?? 62, o)); for (let i = 1; i < n; i++) g.clearRect((w * i) / n - 2, h * 0.24, 4, h); }];

// 小海报：底色、标题、中间一个图案、价钱
export const poster = (key, title, price, draw, o = {}) => [110, 150, (g, w, h) => { fill(g, key, 0, 0, w, h); text(g, o.ink ?? 'timberDark', title, w / 2, h * 0.14, o.size ?? 22, o); draw(g, w, h); text(g, 'redDeep', price, w / 2, h * 0.88, 19); }];

// 门一开看到的里面：一点透视画的小房间，draw(g, w, h, 后墙的左上宽高) 往里摆东西
export const inside = (w0, h0, { wall, side, floor, ceil }, draw) => [w0, h0, (g, w, h) => {
  const x = w * 0.2, y = h * 0.16, W = w * 0.6, H = h * 0.56, quad = (key, ...p) => { g.fillStyle = P[key]; g.beginPath(); p.forEach(([a, b], i) => (i ? g.lineTo(a, b) : g.moveTo(a, b))); g.fill(); };
  fill(g, wall, 0, 0, w, h); quad(ceil, [0, 0], [w, 0], [x + W, y], [x, y]); quad(side, [0, 0], [x, y], [x, y + H], [0, h]); quad(side, [w, 0], [x + W, y], [x + W, y + H], [w, h]); quad(floor, [0, h], [x, y + H], [x + W, y + H], [w, h]);
  draw(g, w, h, [x, y, W, H]);
}];
