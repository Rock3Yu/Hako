import * as THREE from 'three';
import { U } from '../core/materials.js';

// 倒影：以路面（或河面）为镜面再画一遍场景。只在地面湿的时候开，有河的沙盘一直开。
export function createReflection(renderer, scene, scale) {
  const rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.UnsignedInt101111Type, format: THREE.RGBFormat });
  const cam = new THREE.PerspectiveCamera(), plane = new THREE.Plane(), clip = new THREE.Vector4(), q = new THREE.Vector4(), dir = new THREE.Vector3(), rot = new THREE.Matrix4();
  const N = new THREE.Vector3(0, 1, 0), P = new THREE.Vector3(0, 0.06, 0);
  const blank = U.uReflect.value; // 画倒影时先换成空白图，免得一边写一边读
  let W = 4, H = 4, hide = [], water = false, tick = 0;
  const api = {
    enabled: scale > 0,
    resize(w, h) { W = Math.max(4, Math.round(w * scale)); H = Math.max(4, Math.round(h * scale)); },
    // hide：倒影里不画的东西；water：有没有河
    dress(list, hasWater) { hide = list; water = hasWater; tick = 0; },
    render(camera) {
      const on = api.enabled && (water || U.uWet.value > 0.02);
      U.uReflectOn.value = on ? 1 : 0;
      if (on) rt.setSize(W, H); else { if (rt.width > 4) rt.setSize(4, 4); return; } // 用不着就不占显存
      if (water && U.uWet.value < 0.02 && rt.width === W && tick++ % 2) return; // 晴天的河面隔一帧画一次就够
      const mirror = (v) => { v.y = 2 * P.y - v.y; return v; };
      cam.position.copy(camera.position); mirror(cam.position);
      dir.set(0, 0, -1).applyMatrix4(rot.extractRotation(camera.matrixWorld)).add(camera.position); mirror(dir);
      cam.up.set(0, 1, 0).applyMatrix4(rot).reflect(N); cam.lookAt(dir);
      cam.near = camera.near; cam.far = camera.far; cam.updateMatrixWorld(); cam.projectionMatrix.copy(camera.projectionMatrix);
      U.uReflectMat.value.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(cam.projectionMatrix).multiply(cam.matrixWorldInverse);
      plane.setFromNormalAndCoplanarPoint(N, P).applyMatrix4(cam.matrixWorldInverse);
      clip.set(plane.normal.x, plane.normal.y, plane.normal.z, plane.constant);
      const e = cam.projectionMatrix.elements;
      q.set((Math.sign(clip.x) + e[8]) / e[0], (Math.sign(clip.y) + e[9]) / e[5], -1, (1 + e[10]) / e[14]);
      clip.multiplyScalar(2 / clip.dot(q)); e[2] = clip.x; e[6] = clip.y; e[10] = clip.z + 1; e[14] = clip.w;
      const was = hide.map((o) => o.visible); hide.forEach((o) => { o.visible = false; });
      const auto = renderer.shadowMap.autoUpdate; renderer.shadowMap.autoUpdate = false;
      U.uReflect.value = blank; renderer.setRenderTarget(rt); renderer.clear(); renderer.render(scene, cam); renderer.setRenderTarget(null); U.uReflect.value = rt.texture;
      renderer.shadowMap.autoUpdate = auto; hide.forEach((o, i) => { o.visible = was[i]; });
    },
  };
  return api;
}
