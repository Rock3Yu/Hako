import { PALETTE as P } from '../../core/palette.js';
import { fill, text, vtext, MINCHO } from '../../core/atlas.js';
import { vending, flag, curtain, poster, inside } from '../../objects/signs.js';

const dot = (g, key, x, y, r) => { g.fillStyle = P[key]; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
const board = (g, w, h, wood, edge) => { fill(g, wood, 0, 0, w, h); g.strokeStyle = P[edge]; g.lineWidth = 7; g.strokeRect(5, 5, w - 10, h - 10); };
const TEAS = ['matcha', 'teaLeaf', 'matchaDeep', 'cream', 'yellow', 'white', 'mint', 'terracotta', 'brandCream'];

// 店名都是虚构的
export const ART = {
  inside: inside(176, 194, { wall: 'plaster', side: 'plasterWarm', floor: 'matchaPale', ceil: 'timber' }, (g, w, h, [x, y, W, H]) => {
    for (let i = 1; i < 4; i++) fill(g, 'olive', x + (W * i) / 4, y + H, 2, h - y - H); fill(g, 'timberDark', x + W * 0.28, y, W * 0.44, H, 0); fill(g, 'cream', x + W * 0.31, y + 4, W * 0.38, H - 4); vtext(g, 'matchaDeep', '一期一会', w / 2, y + 16, 15, 17, { font: MINCHO });
    fill(g, 'terracotta', w / 2 - 8, y + H - 16, 16, 14, 4); dot(g, 'mapleB', w / 2 - 6, y + H - 24, 7); dot(g, 'mapleA', w / 2 + 6, y + H - 27, 8);
    for (const s of [-1, 1]) { fill(g, 'redDeep', w / 2 + s * 42 - 15, h - 34, 30, 10, 4); } fill(g, 'timber', w / 2 - 25, h - 44, 50, 9, 2); fill(g, 'matcha', w / 2 - 6, h - 52, 12, 9, 3); dot(g, 'lampWarm', w / 2, 17, 11);
  }),
  board: [900, 150, (g, w, h) => { board(g, w, h, 'timberLight', 'timberDark'); text(g, 'timberDark', '御茶所', w * 0.17, h * 0.54, 58, { font: MINCHO }); text(g, 'matchaDeep', 'みどり月', w * 0.55, h * 0.54, 96, { font: MINCHO, weight: 800 }); dot(g, 'redDeep', w * 0.9, h * 0.5, 36); text(g, 'white', '茶', w * 0.9, h * 0.52, 44, { font: MINCHO }); }],
  chaNoren: [560, 150, (g, w, h) => { fill(g, 'matchaDeep', 0, 0, w, h); dot(g, 'matchaPale', w / 2, h * 0.56, 56); text(g, 'matchaDeep', '茶', w / 2, h * 0.58, 82, { font: MINCHO, weight: 800 }); for (const x of [0.13, 0.87]) text(g, 'matchaPale', x < 0.5 ? '宇' : '治', w * x, h * 0.58, 52, { font: MINCHO }); for (let i = 1; i < 4; i++) g.clearRect((w * i) / 4 - 2, h * 0.3, 4, h); }],
  sweetNoren: curtain('vermilionDeep', 'つきみ', { font: MINCHO, size: 70 }),
  sweetBoard: [96, 300, (g, w, h) => { board(g, w, h, 'cream', 'timber'); vtext(g, 'vermilionDeep', '甘味', w / 2, 52, 48, 54, { font: MINCHO }); vtext(g, 'timberDark', 'つきみ堂', w / 2, 158, 34, 36, { font: MINCHO }); }],
  hangCha: [150, 210, (g, w, h) => { board(g, w, h, 'timber', 'timberDark'); text(g, 'gold', '茶', w / 2, h * 0.42, 108, { font: MINCHO, weight: 800 }); text(g, 'cream', '挽きたて', w / 2, h * 0.84, 28, { font: MINCHO }); }],
  vendA: [210, 384, (g, w, h) => vending(g, w, h, 'matchaDeep', 'teaDark', '茶どころ', 11, { cold: 'あったか〜い', price: '120円', goods: TEAS })],
  vendB: [210, 384, (g, w, h) => vending(g, w, h, 'timber', 'timberDark', '川の水', 29, { price: '110円', goods: ['blue', 'mint', 'white', 'matcha', 'orange', 'cream'] })],
  flagA: flag('matcha', '抹茶', '挽きたて', { font: MINCHO }), flagB: flag('vermilionDeep', '茶団子', '一本から', { font: MINCHO }),
  poster1: poster('matchaPale', '新茶', '¥980', (g, w, h) => { fill(g, 'matchaDeep', w * 0.32, h * 0.32, w * 0.36, h * 0.42, 6); fill(g, 'cream', w * 0.38, h * 0.42, w * 0.24, h * 0.2); text(g, 'timberDark', '茶', w / 2, h * 0.52, 22); }),
  poster2: poster('cream', '茶そば', '¥850', (g, w, h) => { dot(g, 'timber', w / 2, h * 0.52, w * 0.33); dot(g, 'teaLeaf', w / 2, h * 0.52, w * 0.25); }),
  poster3: poster('sakuraB', '抹茶パフェ', '¥780', (g, w, h) => { g.fillStyle = P.white; g.beginPath(); g.moveTo(w * 0.28, h * 0.32); g.lineTo(w * 0.72, h * 0.32); g.lineTo(w * 0.54, h * 0.74); g.lineTo(w * 0.46, h * 0.74); g.fill(); dot(g, 'matcha', w / 2, h * 0.34, w * 0.18); }, { size: 19 }),
  menu: [120, 160, (g, w, h) => { fill(g, 'timberDark', 0, 0, w, h, 4); fill(g, 'cream', 8, 8, w - 16, h - 16); text(g, 'vermilionDeep', 'お品書き', w / 2, 32, 20, { font: MINCHO }); ['茶団子', 'わらび餅', 'ぜんざい', 'お抹茶'].forEach((s, i) => text(g, 'timberDark', s, w / 2, 62 + i * 26, 18, { font: MINCHO })); }],
  bridgeName: [70, 200, (g, w, h) => { fill(g, 'timberDark', 0, 0, w, h); vtext(g, 'gold', 'ひぐれ橋', w / 2, 34, 38, 44, { font: MINCHO }); }],
  address: [60, 190, (g, w, h) => { fill(g, 'matchaDeep', 0, 0, w, h, 5); vtext(g, 'white', '川のほとり', w / 2, 28, 28, 33); }],
  chaKan: [64, 80, (g, w, h) => { fill(g, 'cream', 0, 0, w, h); text(g, 'timberDark', '茶', w / 2, h / 2, 50, { font: MINCHO }); }],
};
