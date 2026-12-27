import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { PALETTE } from './palette.js';
import { MAT } from './materials.js';
import { region } from './atlas.js';

const color = new THREE.Color();
const SWAY = new Set(['cloth', 'wire']);   // 带摆动量 aSway 的材质
const UP = new THREE.Vector3(0, 1, 0);

export function paint(geo, key) {
  color.set(PALETTE[key] ?? '#ffffff');
  const n = geo.attributes.position.count;
  const a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) color.toArray(a, i * 3);
  geo.setAttribute('color', new THREE.BufferAttribute(a, 3));
  return geo;
}

// 收集几何体，最后按材质合并成少数几个 mesh。颜色写进顶点色。
// 约定：box / cyl 的 y 是物件底面；旋转绕物件中心。
export class Batch {
  constructor() { this.parts = new Map(); this.stack = [new THREE.Matrix4()]; this.marks = []; }

  // 记下一个可以点的东西（自行车、电线），points 换算成世界坐标，建好后放在 group.userData.marks
  mark(kind, points, data = {}) { this.marks.push({ kind, points: points.map((p) => new THREE.Vector3(...p).applyMatrix4(this.stack.at(-1))), ...data }); return this; }

  at(x, y, z, ry, fn) {
    const m = new THREE.Matrix4().makeRotationY(ry).setPosition(x, y, z);
    this.stack.push(this.stack.at(-1).clone().multiply(m));
    fn(this);
    this.stack.pop();
    return this;
  }

  add(mat, key, geo, matrix) {
    let g = geo.index ? geo.toNonIndexed() : geo;
    if (matrix) g.applyMatrix4(matrix);
    g.applyMatrix4(this.stack.at(-1));
    for (const name of Object.keys(g.attributes)) if (!['position', 'normal', 'uv', 'aSway', 'aCell'].includes(name)) g.deleteAttribute(name);
    if (SWAY.has(mat) && !g.attributes.aSway) g.setAttribute('aSway', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count), 1));
    paint(g, key);
    if (!this.parts.has(mat)) this.parts.set(mat, []);
    this.parts.get(mat).push(g);
    return this;
  }

  place(mat, key, geo, x, y, z, o = {}) {
    const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(o.rx ?? 0, o.ry ?? 0, o.rz ?? 0, 'YXZ'));
    return this.add(mat, key, geo, new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), q, new THREE.Vector3(o.sx ?? 1, o.sy ?? 1, o.sz ?? 1)));
  }

  box(mat, key, w, h, d, x, y, z, o = {}) {
    const g = o.r ? new RoundedBoxGeometry(w, h, d, o.seg ?? 1, o.r) : new THREE.BoxGeometry(w, h, d);
    return this.place(mat, key, g, x, y + h / 2, z, o);
  }

  cyl(mat, key, rt, rb, h, x, y, z, o = {}) {
    return this.place(mat, key, new THREE.CylinderGeometry(rt, rb, h, o.seg ?? 12, 1, o.open ?? false), x, y + h / 2, z, o);
  }

  ball(mat, key, r, x, y, z, o = {}) {
    return this.place(mat, key, new THREE.SphereGeometry(r, o.seg ?? 12, o.seg2 ?? 8), x, y, z, o);
  }

  torus(mat, key, r, tube, x, y, z, o = {}) {
    return this.place(mat, key, new THREE.TorusGeometry(r, tube, 6, o.seg ?? 20, o.arc ?? Math.PI * 2), x, y, z, o);
  }

  // 两点之间的圆杆
  strut(mat, key, a, b, r, seg = 6) {
    const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b);
    const d = vb.clone().sub(va), len = d.length();
    const m = new THREE.Matrix4().compose(va.add(vb).multiplyScalar(0.5), new THREE.Quaternion().setFromUnitVectors(UP, d.normalize()), new THREE.Vector3(1, 1, 1));
    return this.add(mat, key, new THREE.CylinderGeometry(r, r, len, seg), m);
  }

  // 贴图集里的一块，x/y/z 是中心，默认朝 +z
  decal(mat, name, w, h, x, y, z, o = {}) {
    const g = new THREE.PlaneGeometry(w, h, o.segX ?? 1, o.segY ?? 1);
    // part：只取这块画的一部分 [左, 右]，0 到 1
    const [ua, v0, ub, v1] = region(name), [p0, p1] = o.part ?? [0, 1], u0 = ua + (ub - ua) * p0, u1 = ua + (ub - ua) * p1, uv = g.attributes.uv;
    if (SWAY.has(mat)) g.setAttribute('aSway', new THREE.BufferAttribute(Float32Array.from({ length: uv.count }, (_, i) => 1 - uv.getY(i)), 1));
    for (let i = 0; i < uv.count; i++) uv.setXY(i, u0 + uv.getX(i) * (u1 - u0), v0 + uv.getY(i) * (v1 - v0));
    return this.place(mat, o.tint ?? 'none', g, x, y, z, o);
  }

  // 任意剖面沿 x 方向拉伸，剖面点为 [z, y]
  extrudeX(mat, key, pts, x0, x1) {
    const s = new THREE.Shape(pts.map(([z, y]) => new THREE.Vector2(-z, y)));
    const g = new THREE.ExtrudeGeometry(s, { depth: x1 - x0, bevelEnabled: false });
    return this.add(mat, key, g, new THREE.Matrix4().makeRotationY(Math.PI / 2).setPosition(x0, 0, 0));
  }

  build(name) {
    const group = new THREE.Group();
    group.name = name; group.userData.marks = this.marks;
    for (const [mat, list] of this.parts) {
      const material = MAT[mat];
      const mesh = new THREE.Mesh(mergeGeometries(list), material);
      mesh.name = `${name}:${mat}`;
      mesh.castShadow = material.userData.cast !== false;
      mesh.receiveShadow = material.userData.receive !== false;
      if (material.userData.depth) mesh.customDepthMaterial = material.userData.depth;
      group.add(mesh);
      list.length = 0;
    }
    return group;
  }
}

export function instanced(geo, material, count, { cast = true, receive = true } = {}) {
  if (!geo.attributes.color) paint(geo, 'none');
  const m = new THREE.InstancedMesh(geo, material, count);
  m.castShadow = cast; m.receiveShadow = receive; m.frustumCulled = false;
  return m;
}
