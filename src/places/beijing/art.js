import { PALETTE as P } from '../../core/palette.js';
import { fill, text, vtext } from '../../core/atlas.js';
import { vending, flag, poster } from '../../objects/signs.js';

const KAI = '"Kaiti SC","STKaiti","KaiTi","Songti SC","Noto Serif CJK SC",serif', SONG = '"Songti SC","STSong","Noto Serif CJK SC",serif', HEI = '"PingFang SC","Heiti SC","Microsoft YaHei","Noto Sans CJK SC",sans-serif';
const dot = (g, key, x, y, r) => { g.fillStyle = P[key]; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
const paperDoor = (g, w, h) => { fill(g, 'windowWarm', 0, 0, w, h); g.strokeStyle = P.beamGreen; g.lineWidth = 6; g.strokeRect(3, 3, w - 6, h - 6); };

// 店名、饮料名都是虚构的
export const ART = {
  sign: [1230, 130, (g, w, h) => { fill(g, 'palaceRedDeep', 0, 0, w, h); g.strokeStyle = P.gold; g.lineWidth = 6; g.strokeRect(8, 8, w - 16, h - 16); text(g, 'gold', '胡同口小卖部', w * 0.4, h * 0.54, 84, { font: KAI, weight: 800 }); text(g, 'cream', '烟酒糖茶 · 冰棍汽水', w * 0.8, h * 0.54, 32, { font: HEI, weight: 600 }); }],
  tuan: [150, 150, (g, w, h) => { fill(g, 'gold', 0, 0, w, h); text(g, 'palaceRedDeep', '福', w / 2, h * 0.53, 118, { font: KAI, weight: 800 }); }],
  coupletA: [60, 330, (g, w, h) => { fill(g, 'haw', 0, 0, w, h); vtext(g, 'ink', '胡同深处有人家', w / 2, 32, 40, 44, { font: KAI }); }],
  coupletB: [60, 330, (g, w, h) => { fill(g, 'haw', 0, 0, w, h); vtext(g, 'ink', '银杏黄时满院秋', w / 2, 32, 40, 44, { font: KAI }); }],
  gateBoard: [300, 90, (g, w, h) => { fill(g, 'ink', 0, 0, w, h); g.strokeStyle = P.gold; g.lineWidth = 5; g.strokeRect(5, 5, w - 10, h - 10); text(g, 'gold', '平安里', w / 2, h * 0.54, 58, { font: KAI, weight: 800 }); }],
  towerBoard: [110, 170, (g, w, h) => { fill(g, 'beamBlue', 0, 0, w, h); g.strokeStyle = P.gold; g.lineWidth = 9; g.strokeRect(6, 6, w - 12, h - 12); vtext(g, 'gold', '望秋楼', w / 2, 38, 42, 47, { font: KAI, weight: 800 }); }],
  beam: [360, 60, (g, w, h) => { fill(g, 'beamGreen', 0, 0, w, h); for (let i = 0; i < 3; i++) { const x = w * (i / 3); fill(g, 'beamBlue', x + 8, 10, w / 3 - 16, h - 20, 8); g.strokeStyle = P.gold; g.lineWidth = 3; g.strokeRect(x + 8, 10, w / 3 - 16, h - 20); dot(g, 'gold', x + w / 6, h / 2, 9); dot(g, 'haw', x + w / 6, h / 2, 4.5); } fill(g, 'gold', 0, 0, w, 4); fill(g, 'gold', 0, h - 4, w, 4); }],
  lattice2: [170, 210, (g, w, h) => { paperDoor(g, w, h); g.strokeStyle = P.palaceRed; g.lineWidth = 6; for (let i = 1; i < 5; i++) { g.beginPath(); g.moveTo((w * i) / 5, 0); g.lineTo((w * i) / 5, h * 0.7); g.stroke(); } for (let i = 1; i < 5; i++) { g.beginPath(); g.moveTo(0, h * 0.14 * i); g.lineTo(w, h * 0.14 * i); g.stroke(); } fill(g, 'palaceRed', 0, h * 0.7, w, h * 0.3); g.strokeStyle = P.gold; g.lineWidth = 3; g.strokeRect(14, h * 0.75, w - 28, h * 0.19); }],
  hutongWin: [150, 120, (g, w, h) => { fill(g, 'windowWarm', 0, 0, w, h); g.strokeStyle = P.beamGreen; g.lineWidth = 8; g.strokeRect(4, 4, w - 8, h - 8); g.lineWidth = 5; for (let i = 1; i < 4; i++) { g.beginPath(); g.moveTo((w * i) / 4, 0); g.lineTo((w * i) / 4, h); g.stroke(); } g.beginPath(); g.moveTo(0, h / 2); g.lineTo(w, h / 2); g.stroke(); }],
  vendA: [210, 384, (g, w, h) => vending(g, w, h, 'orange', 'haw', '胖鸽汽水', 11, { cold: '冰镇', price: '3元', goods: ['orange', 'yellow', 'haw', 'white', 'cream', 'mint'] })],
  vendB: [210, 384, (g, w, h) => vending(g, w, h, 'beamGreen', 'brandDeep', '老茶馆', 29, { cold: '热乎的', price: '5元', goods: ['matcha', 'terracotta', 'cream', 'gold', 'white', 'teaLeaf'] })],
  flagA: flag('haw', '糖葫芦', '又酸又甜', { font: KAI, ink: 'cream' }), flagB: flag('ginkgoC', '烤白薯', '热乎的', { font: KAI, ink: 'white' }),
  poster1: poster('orange', '桔子汽水', '3元', (g, w, h) => { fill(g, 'white', w * 0.4, h * 0.34, w * 0.2, h * 0.42, 9); fill(g, 'yellow', w * 0.4, h * 0.46, w * 0.2, h * 0.2); fill(g, 'white', w * 0.445, h * 0.24, w * 0.11, h * 0.14, 3); }, { font: HEI, ink: 'white' }),
  poster2: poster('mint', '奶油雪糕', '5元', (g, w, h) => { fill(g, 'cream', w * 0.32, h * 0.28, w * 0.36, h * 0.36, 16); fill(g, 'timberLight', w * 0.45, h * 0.62, w * 0.1, h * 0.16, 3); }, { font: HEI }),
  poster3: poster('cream', '瓷瓶酸奶', '6元', (g, w, h) => { fill(g, 'white', w * 0.3, h * 0.34, w * 0.4, h * 0.4, 14); fill(g, 'blueDeep', w * 0.3, h * 0.48, w * 0.4, h * 0.1); fill(g, 'haw', w * 0.34, h * 0.29, w * 0.32, h * 0.06, 3); }, { font: HEI }),
  sheet: [170, 90, (g, w, h) => { fill(g, 'blueDeep', 0, 0, w, h, 6); text(g, 'white', '银杏胡同', w / 2, h * 0.42, 34, { font: HEI }); text(g, 'white', 'YINXING HUTONG', w / 2, h * 0.78, 15, { font: HEI }); }],
  chalk: [150, 110, (g, w, h) => { fill(g, 'timber', 0, 0, w, h, 4); fill(g, 'ink', 7, 7, w - 14, h - 14); text(g, 'yellow', '今日有', w / 2, 28, 20, { font: KAI }); text(g, 'white', '豆汁 焦圈', w / 2, 58, 22, { font: KAI }); text(g, 'white', '门钉肉饼', w / 2, 87, 22, { font: KAI }); }],
  chess: [120, 120, (g, w, h) => { fill(g, 'timberLight', 0, 0, w, h); g.strokeStyle = P.timberDark; g.lineWidth = 2; for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(12 + i * 12, 12); g.lineTo(12 + i * 12, 108); g.moveTo(12, 12 + i * 12); g.lineTo(108, 12 + i * 12); g.stroke(); } for (const [x, y, c] of [[3, 0, 'haw'], [4, 1, 'haw'], [1, 3, 'haw'], [6, 2, 'haw'], [4, 7, 'ink'], [7, 6, 'ink'], [2, 5, 'ink'], [5, 8, 'ink']]) { dot(g, 'cream', 12 + x * 12, 12 + y * 12, 6); dot(g, c, 12 + x * 12, 12 + y * 12, 3.4); } }],
};
