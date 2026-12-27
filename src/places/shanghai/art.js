import { PALETTE as P } from '../../core/palette.js';
import { fill, text, vtext } from '../../core/atlas.js';
import { vending, flag, poster, inside } from '../../objects/signs.js';

const SONG = '"Songti SC","STSong","Noto Serif CJK SC",serif', KAI = '"Kaiti SC","STKaiti","KaiTi","Noto Serif CJK SC",serif', HEI = '"PingFang SC","Heiti SC","Microsoft YaHei","Noto Sans CJK SC",sans-serif';
const dot = (g, key, x, y, r) => { g.fillStyle = P[key]; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };

// 店名都是虚构的
export const ART = {
  inside: inside(130, 230, { wall: 'brickRed', side: 'plaster', floor: 'stone', ceil: 'towerBlue' }, (g, w, h, [x, y, W, H]) => {
    for (let i = 1; i < 9; i++) fill(g, 'brickRedDark', x, y + (H * i) / 9, W, 1.5); for (const i of [0.06, 0.56]) { fill(g, 'windowWarm', x + W * i, y + H * 0.12, W * 0.38, H * 0.3); fill(g, 'shutter', x + W * i, y + H * 0.26, W * 0.38, 3); fill(g, 'shutter', x + W * (i + 0.18), y + H * 0.12, 3, H * 0.3); }
    fill(g, 'gateBlack', x + W * 0.3, y + H * 0.5, W * 0.4, H * 0.5); fill(g, 'windowWarm', x + W * 0.34, y + H * 0.54, W * 0.32, H * 0.3); for (const s of [0.16, 0.84]) { fill(g, 'terracotta', w * s - 9, h * 0.8, 18, 16, 3); dot(g, 'leafDark', w * s, h * 0.76, 13); dot(g, 'leafLight', w * s + 4, h * 0.74, 7); }
    fill(g, 'bamboo', 4, h * 0.1, w - 8, 3); fill(g, 'white', w * 0.3, h * 0.11, 17, 24); fill(g, 'metroBlue', w * 0.52, h * 0.11, 14, 20);
  }),
  fascia: [1130, 116, (g, w, h) => { fill(g, 'shutter', 0, 0, w, h); fill(g, 'gold', 0, h * 0.09, w, 4); fill(g, 'gold', 0, h * 0.87, w, 4); text(g, 'brandCream', '弄口食品店', w * 0.33, h * 0.52, 72, { font: SONG, weight: 900 }); text(g, 'gold', '生煎 · 小馄饨 · 咖啡', w * 0.74, h * 0.52, 36, { font: HEI }); }],
  tower: [90, 420, (g, w, h) => { fill(g, 'haw', 0, 0, w, h); g.strokeStyle = P.gold; g.lineWidth = 6; g.strokeRect(6, 6, w - 12, h - 12); vtext(g, 'cream', '梧桐公寓', w / 2, 62, 62, 98, { font: SONG, weight: 900 }); }],
  arch: [420, 96, (g, w, h) => { fill(g, 'stoneLight', 0, 0, w, h); text(g, 'palaceRedDeep', '永和里', w / 2, h * 0.52, 66, { font: KAI, weight: 800 }); }],
  year: [150, 56, (g, w, h) => { fill(g, 'stoneLight', 0, 0, w, h); text(g, 'decoDeep', '1928', w / 2, h * 0.54, 42, { font: SONG, weight: 800 }); }],
  gateDoor: [240, 360, (g, w, h) => { fill(g, 'gateBlack', 0, 0, w, h); fill(g, 'ink', w / 2 - 2, 0, 4, h); for (const x of [0.36, 0.64]) { g.strokeStyle = P.gold; g.lineWidth = 6; g.beginPath(); g.arc(w * x, h * 0.52, 15, 0, 7); g.stroke(); dot(g, 'gold', w * x, h * 0.475, 8); } }],
  shutterWin: [200, 210, (g, w, h) => { fill(g, 'windowWarm', 0, 0, w, h); g.fillStyle = P.cream; g.globalAlpha = 0.55; g.fillRect(w * 0.05, 0, w * 0.18, h); g.fillRect(w * 0.77, 0, w * 0.18, h); g.globalAlpha = 1; g.strokeStyle = P.brandCream; g.lineWidth = 9; g.strokeRect(4, 4, w - 8, h - 8); g.lineWidth = 6; g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(w / 2, h); g.moveTo(0, h * 0.3); g.lineTo(w, h * 0.3); g.stroke(); }],
  decoWin: [260, 150, (g, w, h) => { fill(g, 'windowWarm', 0, 0, w, h); g.fillStyle = P.white; g.globalAlpha = 0.4; g.fillRect(0, 0, w * 0.22, h); g.globalAlpha = 1; g.strokeStyle = P.shutter; g.lineWidth = 9; g.strokeRect(4, 4, w - 8, h - 8); g.lineWidth = 5; for (let i = 1; i < 4; i++) { g.beginPath(); g.moveTo((w * i) / 4, 0); g.lineTo((w * i) / 4, h); g.stroke(); } g.beginPath(); g.moveTo(0, h * 0.35); g.lineTo(w, h * 0.35); g.stroke(); }],
  vendA: [210, 384, (g, w, h) => vending(g, w, h, 'metroBlue', 'blueDeep', '申江汽水', 11, { cold: '冰的', price: '3元', goods: ['blue', 'mint', 'orange', 'white', 'yellow', 'haw'] })],
  vendB: [210, 384, (g, w, h) => vending(g, w, h, 'brandCream', 'decoDeep', '弄堂咖啡', 29, { cold: '热的', price: '8元', goods: ['decoDeep', 'cream', 'terracotta', 'white', 'timber', 'decoTrim'] })],
  flagA: flag('haw', '生煎', '一客四只', { font: KAI }), flagB: flag('shutter', '小馄饨', '现包现下', { font: KAI }),
  poster1: poster('cream', '葱油拌面', '12元', (g, w, h) => { dot(g, 'blueDeep', w / 2, h * 0.52, w * 0.33); dot(g, 'white', w / 2, h * 0.52, w * 0.28); dot(g, 'decoTrim', w / 2, h * 0.52, w * 0.22); fill(g, 'teaLeaf', w * 0.42, h * 0.46, w * 0.16, 7, 3); }, { font: HEI }),
  poster2: poster('sakuraB', '蝴蝶酥', '6元', (g, w, h) => { for (const s of [-1, 1]) { dot(g, 'decoTrim', w / 2 + s * 18, h * 0.5, 24); dot(g, 'terracotta', w / 2 + s * 18, h * 0.5, 13); dot(g, 'decoTrim', w / 2 + s * 18, h * 0.5, 8); } }, { font: HEI }),
  poster3: poster('mint', '手冲咖啡', '18元', (g, w, h) => { fill(g, 'white', w * 0.28, h * 0.4, w * 0.38, h * 0.3, 8); g.strokeStyle = P.white; g.lineWidth = 7; g.beginPath(); g.arc(w * 0.68, h * 0.53, 12, 0, 7); g.stroke(); fill(g, 'timberDark', w * 0.32, h * 0.43, w * 0.3, h * 0.05); }, { font: HEI }),
  road: [180, 84, (g, w, h) => { fill(g, 'blueDeep', 0, 0, w, h, 6); text(g, 'white', '梧桐路', w / 2, h * 0.4, 36, { font: HEI }); text(g, 'white', 'WUTONG ROAD', w / 2, h * 0.78, 16, { font: HEI }); }],
  chalk: [150, 110, (g, w, h) => { fill(g, 'timber', 0, 0, w, h, 4); fill(g, 'ink', 7, 7, w - 14, h - 14); text(g, 'yellow', '早饭四样', w / 2, 27, 21, { font: KAI }); text(g, 'white', '大饼 油条', w / 2, 57, 21, { font: KAI }); text(g, 'white', '粢饭 豆浆', w / 2, 86, 21, { font: KAI }); }],
};
