import { GOODS, PALETTE as P } from '../../core/palette.js';
import { fill, text, vtext, house, MINCHO } from '../../core/atlas.js';
import { vending, inside } from '../../objects/signs.js';

// [宽, 高, 画法]，单位像素
function fascia(g, w, h) {
  fill(g, 'brandCream', 0, 0, w, h);
  fill(g, 'brandTeal', 0, 0, w, h * 0.17); fill(g, 'brandApricot', 0, h * 0.17, w, h * 0.07);
  fill(g, 'brandTeal', 0, h * 0.86, w, h * 0.14);
}
export const ART = {
  inside: inside(176, 200, { wall: 'plasterWarm', side: 'timberLight', floor: 'timber', ceil: 'timberDark' }, (g, w, h, [x, y, W, H]) => {
    for (let k = 0; k < 2; k++) { fill(g, 'timberDark', x + 8, y + 16 + k * 24, W - 16, 4); for (let i = 0; i < 7; i++) fill(g, GOODS[(i * 5 + k * 3) % GOODS.length], x + 14 + i * 12, y + 5 + k * 24, 8, 11, 2); }
    fill(g, 'timberDark', x - 6, y + H - 42, W + 12, 48, 3); fill(g, 'timberLight', x - 10, y + H - 48, W + 20, 8, 3); for (const i of [0.2, 0.5, 0.8]) { fill(g, 'redDeep', x + W * i - 10, y + H - 4, 20, 8, 4); fill(g, 'ink', x + W * i - 2, y + H + 4, 4, 22); } fill(g, 'white', x + W * 0.3, y + H - 58, 10, 9, 3); fill(g, 'metal', x + W * 0.62, y + H - 68, 18, 19, 3);
    for (const i of [0.32, 0.68]) { fill(g, 'ink', w * i - 1, 0, 2, 26); g.fillStyle = P.lampWarm; g.beginPath(); g.arc(w * i, 32, 9, 0, 7); g.fill(); }
  }),
  fascia: [1230, 116, (g, w, h) => {
    fascia(g, w, h); house(g, 'brandApricot', w * 0.31, h * 0.52, h * 0.24);
    text(g, 'brandDeep', 'はこにわ', w * 0.345, h * 0.56, h * 0.5, { align: 'left', weight: 800 });
    text(g, 'brandApricot', 'MINI MART', w * 0.545, h * 0.57, h * 0.3, { align: 'left', weight: 800 });
    fill(g, 'brandTeal', w * 0.9, h * 0.33, w * 0.055, h * 0.44, 8); text(g, 'white', '24h', w * 0.9275, h * 0.56, h * 0.28);
    fill(g, 'brandTeal', w * 0.045, h * 0.33, w * 0.055, h * 0.44, 8); text(g, 'white', '24h', w * 0.0725, h * 0.56, h * 0.28);
  }],
  fasciaSide: [600, 116, (g, w, h) => { fascia(g, w, h); house(g, 'brandApricot', w * 0.24, h * 0.52, h * 0.24); text(g, 'brandDeep', 'はこにわ', w * 0.33, h * 0.56, h * 0.48, { align: 'left', weight: 800 }); }],
  vendA: [210, 384, (g, w, h) => vending(g, w, h, 'red', 'redDeep', 'しずく', 11)],
  vendB: [210, 384, (g, w, h) => vending(g, w, h, 'white', 'blue', 'ミナモ', 29)],
  poster1: [110, 150, (g, w, h) => { fill(g, 'sakuraB', 0, 0, w, h); g.fillStyle = P.white; g.beginPath(); g.arc(w / 2, h * 0.52, w * 0.33, 0, 7); g.fill(); fill(g, 'leaf', w * 0.3, h * 0.42, w * 0.4, h * 0.1, 4); g.fillStyle = P.pink; g.beginPath(); g.arc(w / 2, h * 0.56, w * 0.2, 0, 7); g.fill(); text(g, 'redDeep', '桜もち', w / 2, h * 0.13, 25); text(g, 'redDeep', '¥120', w / 2, h * 0.9, 22); }],
  poster2: [110, 150, (g, w, h) => { fill(g, 'yellow', 0, 0, w, h); fill(g, 'white', w * 0.3, h * 0.34, w * 0.4, h * 0.42, 8); fill(g, 'brandTeal', w * 0.3, h * 0.48, w * 0.4, h * 0.14); fill(g, 'timber', w * 0.26, h * 0.3, w * 0.48, h * 0.05, 3); text(g, 'timberDark', '淹れたて', w / 2, h * 0.14, 22); text(g, 'redDeep', '珈琲 ¥100', w / 2, h * 0.88, 19); }],
  poster3: [110, 150, (g, w, h) => { fill(g, 'mint', 0, 0, w, h); g.fillStyle = P.white; g.beginPath(); g.moveTo(w / 2, h * 0.3); g.lineTo(w * 0.82, h * 0.72); g.lineTo(w * 0.18, h * 0.72); g.fill(); fill(g, 'ink', w * 0.38, h * 0.54, w * 0.24, h * 0.18); text(g, 'brandDeep', 'おにぎり', w / 2, h * 0.14, 23); text(g, 'redDeep', '２こで¥200', w / 2, h * 0.87, 17); }],
  nobori1: [96, 330, (g, w, h) => { fill(g, 'brandApricot', 0, 0, w, h); fill(g, 'white', 0, 0, w, 14); vtext(g, 'white', 'おでん', w / 2, 76, 66, 76, { weight: 800 }); text(g, 'cream', 'あつあつ', w / 2, 300, 20); }],
  nobori2: [96, 330, (g, w, h) => { fill(g, 'brandTeal', 0, 0, w, h); fill(g, 'white', 0, 0, w, 14); vtext(g, 'white', '肉まん', w / 2, 76, 66, 76, { weight: 800 }); text(g, 'cream', '蒸したて', w / 2, 300, 20); }],
  noren: [420, 130, (g, w, h) => { fill(g, 'navy', 0, 0, w, h); [...'まどろみ'].forEach((ch, i) => text(g, 'white', ch, w * (0.125 + i * 0.25), h * 0.55, 62, { font: MINCHO })); for (let i = 1; i < 4; i++) { g.clearRect((w * i) / 4 - 2, h * 0.24, 4, h); } }],
  cafe: [96, 300, (g, w, h) => { fill(g, 'cream', 0, 0, w, h, 8); g.strokeStyle = P.timber; g.lineWidth = 8; g.strokeRect(4, 4, w - 8, h - 8); vtext(g, 'timberDark', '喫茶', w / 2, 46, 44, 46, { font: MINCHO }); vtext(g, 'redDeep', 'まどろみ', w / 2, 148, 36, 38, { font: MINCHO }); }],
  stop: [150, 60, (g, w, h) => { fill(g, 'redDeep', 0, 0, w, h); text(g, 'white', '止まれ', w / 2, h / 2, 44, { weight: 800 }); }],
  address: [60, 190, (g, w, h) => { fill(g, 'blueDeep', 0, 0, w, h, 5); vtext(g, 'white', '箱庭町', w / 2, 32, 32, 36); vtext(g, 'white', '一丁目', w / 2, 132, 18, 21); }],
  ad: [90, 260, (g, w, h) => { fill(g, 'white', 0, 0, w, h); fill(g, 'mint', 0, 0, w, h * 0.3); text(g, 'brandDeep', '歯', w / 2, h * 0.15, 54); vtext(g, 'blueDeep', 'こばと歯科', w / 2, h * 0.38, 28, 33); }],
  menu: [120, 160, (g, w, h) => { fill(g, 'timberDark', 0, 0, w, h, 4); fill(g, 'ink', 8, 8, w - 16, h - 16); text(g, 'white', '本日の', w / 2, 34, 20); ['プリン', '珈琲', 'トースト'].forEach((s, i) => text(g, i ? 'cream' : 'yellow', s, w / 2, 66 + i * 30, 20)); }],
  postmark: [60, 60, (g, w, h) => { fill(g, 'red', 0, 0, w, h); fill(g, 'white', 10, 12, 40, 6); fill(g, 'white', 10, 26, 40, 6); fill(g, 'white', 27, 26, 6, 26); }],
};
