import { HALF, rng } from '../../core/layout.js';
export { HALF, rng };

// 宇治：北岸（高 1 米）是茶舗和甘味处，中间一条河，朱桥通到南岸的草地，后面是茶田、小火车和竹林
export const BANK = 1.0;                              // 北岸路面高
export const SOUTH = 0.45;                            // 南岸高
export const RIVER = { z0: 4.4, z1: 10.3, y: 0.06 };
export const TEA = { x0: -1.4, x1: 5.8, z0: -4.0, z1: 1.7, eave: 5.75, ridge: 7.25, doorX: 4.35 };
export const SWEETS = { x0: -11.2, x1: -3.8, z0: -3.8, z1: 1.3, eave: 3.75, ridge: 5.35 };
export const BRIDGE = { x: 7.55, half: 1.05, z0: 3.3, z1: 11.1 };
export const TERRACE = [[-4.9, 1.45], [-6.2, 1.95], [-7.5, 2.45]]; // [前沿 z, 高]，一级级往后升
export const RAIL = { z: -9.5, top: 2.75, rail: 3.02, z0: -8.05 };
export const VENDING = [{ x: -4.45, z: 1.85, y: BANK, key: 'vendA' }, { x: -5.6, z: 1.85, y: BANK, key: 'vendB' }];
export const MAPLES = [{ x: -7.6, z: 11.15 }, { x: 10.6, z: 2.6 }];
export const POLES = [[-11.3, 3.75], [-2.6, 3.75], [6.0, 3.75], [11.4, -4.2]];

// 桥面高：两头接岸，中间拱起
export const deckY = (z) => { const t = Math.min(1, Math.max(0, (z - BRIDGE.z0) / (BRIDGE.z1 - BRIDGE.z0))); return BANK + (SOUTH - BANK) * t + 0.95 * 4 * t * (1 - t) + 0.03; };
export const onBridge = (x, z) => Math.abs(x - BRIDGE.x) < BRIDGE.half && z > BRIDGE.z0 && z < BRIDGE.z1;
export const groundY = (x, z) => (onBridge(x, z) ? deckY(z) : z > RIVER.z1 ? SOUTH : z > RIVER.z0 ? RIVER.y : BANK);
