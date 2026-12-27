import * as THREE from 'three';
import { PALETTE } from '../core/palette.js';
import { MAT } from '../core/materials.js';
import data from '../assets/cat.json';

// 猫的模型和动画来自外部素材（见 ASSETS.md），这里只负责还原骨架、按调色板上色
const clips = data.clips.map((c) => new THREE.AnimationClip(c.name, c.duration, c.tracks.map((t) => new (t.name.endsWith('quaternion') ? THREE.QuaternionKeyframeTrack : THREE.VectorKeyframeTrack)(t.name, t.times, t.values))));

function geometry(furKeys) {
  const g = new THREE.BufferGeometry(), f = (a, n) => new THREE.Float32BufferAttribute(a, n), c = new THREE.Color();
  g.setAttribute('position', f(data.pos, 3)); g.setAttribute('normal', f(data.nor, 3));
  g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(data.si, 4)); g.setAttribute('skinWeight', f(data.sw, 4));
  g.setAttribute('color', f(data.mat.flatMap((m) => c.set(PALETTE[furKeys[m]]).toArray()), 3));
  g.setIndex(data.index);
  return g;
}

// furKeys：[背毛, 口鼻和肚皮, 耳朵鼻子, 眼睛] 的调色板键名
export function buildCat(furKeys) {
  const root = new THREE.Group(), arm = new THREE.Group(); arm.matrix.fromArray(data.arm); arm.matrixAutoUpdate = false; root.add(arm);
  const bones = data.bones.map((b) => { const o = new THREE.Bone(); o.name = b.n; o.position.fromArray(b.t); o.quaternion.fromArray(b.q); o.scale.fromArray(b.s); return o; });
  data.bones.forEach((b, i) => (b.p < 0 ? arm : bones[b.p]).add(bones[i]));
  const mesh = new THREE.SkinnedMesh(geometry(furKeys), MAT.figure);
  mesh.bind(new THREE.Skeleton(bones, data.bones.map((b) => new THREE.Matrix4().fromArray(b.inv))), new THREE.Matrix4());
  mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false; mesh.name = 'cat'; root.add(mesh);
  const mixer = new THREE.AnimationMixer(root), actions = Object.fromEntries(clips.map((c) => { const a = mixer.clipAction(c); a.play(); a.setEffectiveWeight(c.name === 'sit' ? 1 : 0); return [c.name, a]; }));
  return { root, mixer, actions, head: bones.find((b) => b.name === 'Bone003') };
}
