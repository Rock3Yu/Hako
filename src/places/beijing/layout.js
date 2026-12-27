import { HALF, KERB, rng } from '../../core/layout.js';
export { HALF, KERB, rng };

// 北京：前面一条胡同，灰砖院子和小卖部，后面砖拱上的铁路、城墙和角楼
export const ROAD = { z0: 4.4, z1: 8.8 };
export const COURT = { x0: -11.2, x1: -6.7, z0: -4, z1: 1.2, eave: 3.3, ridge: 4.75 };   // 倒座房
export const GATE = { x0: -6.7, x1: -3.9, z0: -3.6, z1: 1.35, eave: 3.95, ridge: 5.5 };   // 大门
export const STORE = { x0: -1.6, x1: 5.6, z0: -4, z1: 1.6, eave: 4.1, ridge: 5.5, doorX: 3.9 };
export const RAIL = { z: -7.1, half: 1.55, top: 2.75, rail: 3.02 };
export const WALL = { z0: -11.95, z1: -9.35, top: 4.7 };
export const TOWER = { x: 5.6, z: -10.6 };
export const SIGNAL = { x: 8.4, z: RAIL.z + RAIL.half - 0.18, y: 5.15 };                  // 铁路信号灯，y 是灯箱中心
export const VENDING = [{ x: 6.35, z: 0.9, key: 'vendA' }, { x: 7.55, z: 0.9, key: 'vendB' }];
export const TREES = [{ x: -7.2, z: 10.6 }, { x: 10.4, z: -1.2 }];
export const POLES = [[-11.3, 4.0], [-2.75, 4.0], [6.3, 4.0], [11.4, -4.6]];
export const groundY = (x, z) => (z > ROAD.z0 && z < ROAD.z1 ? 0 : KERB);
