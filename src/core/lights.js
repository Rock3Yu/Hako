import * as THREE from 'three';
import { PALETTE } from './palette.js';

const deg = Math.PI / 180;

// 环境反射：一个渐变球加几块柔光板，烘成 PMREM
function environment(renderer) {
  const s = new THREE.Scene(), g = new THREE.SphereGeometry(10, 24, 16), c = new Float32Array(g.attributes.position.count * 3), col = new THREE.Color();
  for (let i = 0; i < c.length / 3; i++) { const y = g.attributes.position.getY(i) / 10; col.set(PALETTE[y > 0 ? 'white' : 'pavingLine']).multiplyScalar(y > 0 ? 0.55 + y * 0.6 : 0.4 + y * 0.2).toArray(c, i * 3); }
  g.setAttribute('color', new THREE.BufferAttribute(c, 3));
  s.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })));
  for (const [x, y, z, k] of [[-6, 5, 3, 5], [5, 6, -4, 2.5], [2, 3, 7, 2]]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(4, 3), new THREE.MeshBasicMaterial({ color: new THREE.Color(k, k, k), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); }
  const p = new THREE.PMREMGenerator(renderer), rt = p.fromScene(s, 0.03);
  p.dispose();
  return rt.texture;
}

export function createLights(scene, renderer, q) {
  scene.environment = environment(renderer);
  const hemi = new THREE.HemisphereLight(), sun = new THREE.DirectionalLight();
  sun.castShadow = true;
  Object.assign(sun.shadow.camera, { left: -17, right: 17, top: 17, bottom: -17, near: 5, far: 85 });
  sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.035; sun.shadow.radius = 2.6;
  const setShadow = (size) => { sun.shadow.mapSize.set(size, size); sun.shadow.map?.dispose(); sun.shadow.map = null; };
  setShadow(q.shadow);
  scene.add(hemi, sun, sun.target);

  // 点光源的数量固定，换沙盘只挪位置：数量一变，所有着色器都要重新编译
  const lamps = Array.from({ length: q.low ? 4 : 7 }, () => { const l = new THREE.PointLight(0xffffff, 0, 1, 1.8); l.userData = { group: 'small', k: 0 }; scene.add(l); return l; });
  // list：[组, 颜色, x, y, z, 照多远, 强度倍数]，重要的放前面，低画质只用前四盏
  const place = (list) => lamps.forEach((l, i) => { const [group, key, x, y, z, dist, k = 1] = list[i] ?? ['small', 'lampWarm', 0, -50, 0, 1, 0]; l.color.set(PALETTE[key]); l.position.set(x, y, z); l.distance = dist; l.userData = { group, k }; });

  const dir = new THREE.Vector3();
  const apply = (m) => {
    sun.color.copy(m.sun.color); sun.intensity = m.sun.intensity;
    dir.set(Math.sin(m.sun.az * deg) * Math.cos(m.sun.el * deg), Math.sin(m.sun.el * deg), Math.cos(m.sun.az * deg) * Math.cos(m.sun.el * deg));
    sun.position.copy(dir).multiplyScalar(42);
    hemi.color.copy(m.hemi.sky); hemi.groundColor.copy(m.hemi.ground); hemi.intensity = m.hemi.intensity;
    scene.environmentIntensity = m.env;
    for (const l of lamps) l.intensity = m.lamps[l.userData.group] * l.userData.k;
  };
  return { apply, dir, setShadow, place };
}
