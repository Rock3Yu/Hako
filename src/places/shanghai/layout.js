import { HALF, KERB, rng } from '../../core/layout.js';
export { HALF, KERB, rng };

// 上海：梧桐马路，石库门里弄和一栋转角老公寓，后面高架轨交和天际线
export const ROAD = { z0: 4.5, z1: 9.2, sideX: 8.3 };
export const LANE = { x0: -11.3, x1: -4.1, z0: -4, z1: 1.2, eave: 5.9, ridge: 7.5 };      // 石库门一排
export const ARCH = { x0: -4.1, x1: -1.5, z: 1.0 };                                       // 弄堂口牌坊
export const CORNER = { x0: -1.5, x1: 7.1, z0: -4, z1: 2.0, R: 1.7, top: 6.5, floor: 3.35, doorX: 3.75 }; // 转角公寓，一楼是店
export const DECK = { z: -7.5, half: 1.75, under: 4.3, top: 5.0, rail: 5.27, piers: [-8.6, -1.6, 5.4] };
export const VENDING = [{ x: -4.75, z: 1.72, key: 'vendA' }, { x: -5.95, z: 1.72, key: 'vendB' }];
export const TREES = [{ x: -7.4, z: 10.75 }, { x: 10.4, z: 10.8 }];
export const POLES = [[-11.4, 4.15], [-2.9, 4.15], [7.75, 4.1], [7.95, -4.9]];
export const groundY = (x, z) => ((x > ROAD.sideX && z < ROAD.z1) || (z > ROAD.z0 && z < ROAD.z1) ? 0 : KERB);
