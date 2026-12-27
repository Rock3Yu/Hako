import { HALF, KERB, rng } from '../../core/layout.js';
export { HALF, KERB, rng };

export const ROAD = { z0: 4.5, z1: 9.2, sideX: 8.2 };
export const SHOP = { x0: -0.8, x1: 7.2, z0: -4, z1: 2.2, top: 3.55, canopy: 0.85, doorX: 5.2 };
export const HOUSE = { x0: -11.2, x1: -3.6, z0: -4, z1: 1.6 };
export const DECK = { z: -9.4, half: 2.1, under: 5.2, top: 6.0, rail: 6.27 };
export const VENDING = [{ x: -4.75, z: 2.02, key: 'vendA' }, { x: -5.95, z: 2.02, key: 'vendB' }];
export const TREE = { x: -7.0, z: 10.75 };
export const POLES = [[-11.4, 4.2], [-3.0, 4.2], [7.95, 4.1], [7.95, -6.3]];

export const groundY = (x, z) => (x > ROAD.sideX || (z > ROAD.z0 && z < ROAD.z1) ? 0 : KERB);
