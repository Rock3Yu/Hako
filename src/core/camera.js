import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const FULL = { az: 33, el: 25, d: 47, t: [0, 1.7, 0.3] };
const deg = Math.PI / 180;

export function createCamera(canvas, view = 'full') {
  const camera = new THREE.PerspectiveCamera(30, 1, 1, 700), controls = new OrbitControls(camera, canvas);
  Object.assign(controls, { enableDamping: true, dampingFactor: 0.06, rotateSpeed: 0.55, zoomSpeed: 0.7, panSpeed: 0.6, minPolarAngle: 28 * deg, maxPolarAngle: 84 * deg, minDistance: 8 });
  let fit = 1, v = FULL, wide = true, touched = false;
  const place = () => {
    const d = v.d * (wide ? fit : Math.min(fit, 1.25));
    controls.target.set(...v.t);
    camera.position.set(Math.sin(v.az * deg) * Math.cos(v.el * deg), Math.sin(v.el * deg), Math.cos(v.az * deg) * Math.cos(v.el * deg)).multiplyScalar(d).add(controls.target);
  };
  controls.addEventListener('start', () => { touched = true; });
  return {
    camera, controls,
    // views：这个沙盘的店前、近景机位。用户已经转过视角就不动它
    dress(views) { v = views[view] ?? views.full ?? FULL; wide = !views[view] || view === 'full'; if (!touched) { place(); controls.update(); } },
    resize(w, h) {
      camera.aspect = w / h;
      fit = Math.max(1, Math.min(2.8, 1.5 / camera.aspect)); // 竖屏要退远才装得下底座
      controls.maxDistance = 70 * fit;
      camera.updateProjectionMatrix();
      if (!touched) place();
    },
    update(dt) {
      controls.target.set(THREE.MathUtils.clamp(controls.target.x, -8, 8), THREE.MathUtils.clamp(controls.target.y, 0.6, 6), THREE.MathUtils.clamp(controls.target.z, -7, 8));
      controls.update(dt);
    },
  };
}
