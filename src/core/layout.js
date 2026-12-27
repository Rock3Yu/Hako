// 所有沙盘共用的尺寸，单位米。原点在底座中心，+z 朝观众，+x 朝右。各沙盘自己的布局在 src/places/
export const HALF = 12;          // 底座半边长
export const KERB = 0.14;        // 人行道高出车道
export const PLAQUE = { w: 3.8, h: 0.76, y: -1.5, z: HALF + 0.59 }; // 底座正面的铭牌

// 可重复的随机数，保证每次打开沙盘长得一样
export function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
