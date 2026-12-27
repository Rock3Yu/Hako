import { RIVER } from './layout.js';
import { buildBoat, buildDucks } from './river.js';

// 船和鸭子平时慢慢漂；点一下船，船夫撑篙快走一段；点一下鸭子，它们嘎嘎叫着快游
export function createRiverLife() {
  const boat = buildBoat(), ducks = buildDucks(), { man, rod } = boat.userData;
  const row = { left: 0, power: 0, phase: 0, at: 0, stroke: -1, sfx: null }, swim = { left: 0, power: 0, at: 0 }, ease = (o, dt, k) => { o.left = Math.max(0, o.left - dt); o.power += ((o.left > 0 ? 1 : 0) - o.power) * Math.min(1, dt * k); return o.power; };
  return {
    boat, ducks,
    eggs: ({ sfx }) => [
      { name: 'boat', live: (b) => { b.min.set(boat.position.x - 2.1, RIVER.y - 0.1, boat.position.z - 0.75); b.max.set(boat.position.x + 2.1, RIVER.y + 2.0, boat.position.z + 0.75); return true; }, act(at) { row.left = 9; row.sfx = sfx; sfx.splash(at); } },
      { name: 'ducks', live: (b) => { b.min.set(ducks.position.x - 1.7, RIVER.y - 0.1, ducks.position.z - 0.9); b.max.set(ducks.position.x + 1.7, RIVER.y + 0.55, ducks.position.z + 0.9); return true; }, act(at) { swim.left = 5; sfx.quack(at); sfx.splash(at); } },
    ],
    update(dt, time) {
      const p = ease(row, dt, 2); row.at += dt * 0.05 * (1 + p * 4.5); row.phase += dt * (0.5 + p * 2.6); const a = row.at, stroke = Math.sin(row.phase), n = Math.floor(row.phase / (Math.PI * 2));
      boat.position.set(-3.6 + Math.sin(a) * 5.2, RIVER.y - 0.12 + Math.sin(time * 0.9) * 0.018 + stroke * 0.012 * p, 6.3 + Math.sin(a * 2) * 0.35); boat.rotation.set(Math.sin(time * 0.7) * 0.02 + stroke * 0.02 * p, 0, Math.sin(time * 0.55) * 0.012 + Math.cos(row.phase) * 0.014 * p);
      const dir = Math.cos(a) >= 0 ? 1 : -1; man.rotation.z = -(stroke * 0.24 + 0.08) * p * dir - Math.sin(time * 0.8) * 0.015; man.rotation.x = Math.max(0, stroke) * 0.1 * p; rod.rotation.z = (0.18 + stroke * 0.42) * p * dir; rod.position.y = 0.62 + Math.cos(row.phase) * 0.12 * p;
      if (n !== row.stroke) { row.stroke = n; if (row.left > 0) row.sfx?.splash(boat.position); }
      const s = ease(swim, dt, 3); swim.at += dt * 0.11 * (1 + s * 8); const d = swim.at;
      ducks.position.set(-1.5 + Math.cos(d) * 5.6, RIVER.y + Math.sin(time * (1.7 + s * 12)) * (0.01 + s * 0.012), 8.75 + Math.sin(d) * 0.75); ducks.rotation.y = Math.atan2(-Math.cos(d) * 0.75, -Math.sin(d) * 5.6); ducks.rotation.z = s * (0.05 + Math.sin(time * 14) * 0.02);
    },
  };
}
