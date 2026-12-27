// 四种氛围，每种一份完整配置。颜色只在这里和 palette.js 出现。
// wet 地面湿、rain 雨丝、snow 积雪和雪花，都是 0 到 1。sun.az / el：光从哪边来（度）；fog 距离以相机到沙盘中心为 0 点
export const MOODS = {
  clear: {
    sun: { color: '#fff2de', intensity: 3.1, az: -38, el: 48 },
    hemi: { sky: '#d3e9fa', ground: '#d8c9b4', intensity: 1.75 }, env: 0.38,
    sky: { top: '#7dbfe0', mid: '#c9e6ef', low: '#f6f1e8', glow: '#fff3d9', glowAmt: 0.35, stars: 0 },
    fog: { color: '#dbe9ea', near: 14, far: 95 }, exposure: 1.0,
    glow: { interior: 0.32, sign: 0.12, window: 0.02, lamp: 0.35, vend: 0.22, blossom: 0.2 },
    lamps: { street: 0, shop: 0, small: 0 },
    wet: 0, rain: 0, snow: 0, petals: 0.75, wind: 0.55, bloom: { strength: 0.1, threshold: 1.0 },
    grade: { sat: 1.06, vignette: 0.14, lift: '#fffdf9' },
    sound: { wind: 0.25, birds: 1, rain: 0, crickets: 0, chime: 0.25, hum: 0.12 }, ui: { ink: '#3c4650', paper: '#ffffff' },
  },
  rain: {
    sun: { color: '#cfdae2', intensity: 0.75, az: -20, el: 62 },
    hemi: { sky: '#b3c4cf', ground: '#8d8b88', intensity: 1.75 }, env: 0.42,
    sky: { top: '#7f929e', mid: '#a9b8bf', low: '#c3cbcb', glow: '#dfe6e6', glowAmt: 0.1, stars: 0 },
    fog: { color: '#aebbc1', near: -4, far: 52 }, exposure: 0.98,
    glow: { interior: 0.6, sign: 0.34, window: 0.6, lamp: 1.1, vend: 0.42, blossom: 0.1 },
    lamps: { street: 4, shop: 4.5, small: 1.6 },
    wet: 1, rain: 1, snow: 0, petals: 0.3, wind: 0.9, bloom: { strength: 0.16, threshold: 1.0 },
    grade: { sat: 0.92, vignette: 0.24, lift: '#eef4f8' },
    sound: { wind: 0.35, birds: 0, rain: 1, crickets: 0, chime: 0, hum: 0.12 }, ui: { ink: '#2f3a42', paper: '#ffffff' },
  },
  dusk: {
    sun: { color: '#ffa05c', intensity: 3.5, az: -68, el: 17 },
    hemi: { sky: '#b9a4c9', ground: '#c08a72', intensity: 1.05 }, env: 0.34,
    sky: { top: '#8f8bbd', mid: '#e6a9a4', low: '#fbd9b0', glow: '#ffb98a', glowAmt: 0.45, stars: 0.05 },
    fog: { color: '#d9a9a8', near: 6, far: 85 }, exposure: 1.0,
    glow: { interior: 0.58, sign: 0.36, window: 0.75, lamp: 1.3, vend: 0.42, blossom: 0.14 },
    lamps: { street: 5, shop: 5, small: 1.8 },
    wet: 0, rain: 0, snow: 0, petals: 1, wind: 0.65, bloom: { strength: 0.18, threshold: 1.0 },
    grade: { sat: 1.05, vignette: 0.24, lift: '#fff0e2' },
    sound: { wind: 0.2, birds: 0.15, rain: 0, crickets: 0.25, chime: 1, hum: 0.14 }, ui: { ink: '#4a3340', paper: '#fff4ea' },
  },
  night: {
    sun: { color: '#8fa9e0', intensity: 0.75, az: 35, el: 52 },
    hemi: { sky: '#46598c', ground: '#2c2f45', intensity: 0.8 }, env: 0.1,
    sky: { top: '#141b33', mid: '#1d2745', low: '#2e3858', glow: '#7f95cf', glowAmt: 0.12, stars: 1 },
    fog: { color: '#1f2b50', near: 8, far: 95 }, exposure: 1.08,
    glow: { interior: 0.8, sign: 0.7, window: 1.0, lamp: 2.4, vend: 0.5, blossom: 0.05 },
    lamps: { street: 17, shop: 7, small: 2.4 },
    wet: 0, rain: 0, snow: 0, petals: 0.45, wind: 0.35, bloom: { strength: 0.24, threshold: 0.92 },
    grade: { sat: 1.02, vignette: 0.32, lift: '#f2f3ff' },
    sound: { wind: 0.12, birds: 0, rain: 0, crickets: 1, chime: 0.15, hum: 0.3 }, ui: { ink: '#e6e9f5', paper: '#aab4dd' },
  },
};
// 某些沙盘里「雨」换成别的天气：北京按 2 是下雪
export const VARIANTS = {
  snow: {
    sun: { color: '#e6eaf2', intensity: 1.0, az: -30, el: 55 },
    hemi: { sky: '#cfdbe8', ground: '#b9bcc4', intensity: 1.75 }, env: 0.36,
    sky: { top: '#93a5b8', mid: '#bccad6', low: '#dbe1e6', glow: '#f0f2f4', glowAmt: 0.14, stars: 0 },
    fog: { color: '#c3cfda', near: -2, far: 58 }, exposure: 0.94,
    glow: { interior: 0.6, sign: 0.32, window: 0.62, lamp: 1.15, vend: 0.42, blossom: 0.08 },
    lamps: { street: 4.5, shop: 5, small: 1.8 },
    wet: 0, rain: 0, snow: 1, petals: 0.12, wind: 0.45, bloom: { strength: 0.16, threshold: 1.0 },
    grade: { sat: 0.98, vignette: 0.2, lift: '#f4f8ff' },
    sound: { wind: 0.45, birds: 0, rain: 0, crickets: 0, chime: 0.1, hum: 0.12 }, ui: { ink: '#2f3a48', paper: '#ffffff' },
  },
};
export const MOOD_KEYS = Object.keys(MOODS);
