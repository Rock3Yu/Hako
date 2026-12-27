import * as THREE from 'three';
import { MAT } from '../core/materials.js';
import { Batch, instanced } from '../core/batch.js';

// 人偶拆成少数几个部件，全员共用 InstancedMesh
const lathe = (pts, seg = 12) => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), seg);

export function buildPeopleParts(n) {
  const make = (geo, count = n) => instanced(geo, MAT.figure, count, {});
  const hair = new Batch();
  hair.place('figure', 'none', new THREE.SphereGeometry(0.168, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.52), 0, 0.02, -0.012, { rx: -0.35 });
  hair.ball('figure', 'none', 0.12, 0, -0.04, -0.07, { seg: 10 });
  return {
    torso: make(lathe([[0, 0], [0.21, 0], [0.215, 0.08], [0.175, 0.34], [0.18, 0.5], [0.13, 0.6], [0.06, 0.64], [0, 0.65]])),
    head: make(new THREE.SphereGeometry(0.15, 14, 12)),
    hair: make(hair.build('hair').children[0].geometry),
    legs: make(new THREE.CapsuleGeometry(0.07, 0.52, 3, 8).translate(0, -0.33, 0), n * 2),
    shoes: make(new THREE.SphereGeometry(0.085, 8, 6).scale(1, 0.6, 1.6).translate(0, -0.655, 0.04), n * 2),
    arms: make(new THREE.CapsuleGeometry(0.052, 0.4, 3, 8).translate(0, -0.22, 0), n * 2),
    hands: make(new THREE.SphereGeometry(0.055, 8, 6).translate(0, -0.49, 0), n * 2),
    bag: make(new THREE.BoxGeometry(0.1, 0.26, 0.26).translate(0, -0.66, 0)),
  };
}
