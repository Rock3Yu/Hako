import * as THREE from 'three';
import { U } from '../core/materials.js';
import { rng } from '../core/layout.js';

// 热气：几团软软的白雾从锅口往上飘，散开。只有一个 draw call，位置由沙盘给
export function createSteam(scene, light) {
  const EACH = 9, MAX = 3, g = new THREE.InstancedBufferGeometry(), quad = new THREE.PlaneGeometry(1, 1), r = rng(17), from = new Float32Array(EACH * MAX * 4);
  g.index = quad.index; g.setAttribute('position', quad.attributes.position); g.setAttribute('from', new THREE.InstancedBufferAttribute(from, 4));
  g.setAttribute('seed', new THREE.InstancedBufferAttribute(Float32Array.from({ length: EACH * MAX * 2 }, r), 2)); g.instanceCount = 0;
  const mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { uTime: U.uTime, uWind: U.uWind, light },
    vertexShader: /* glsl */`attribute vec4 from; attribute vec2 seed; uniform float uTime, uWind; varying vec2 v; varying float a;
      void main(){ float t = fract(uTime*.22 + seed.x); v = position.xy*2.; a = smoothstep(0.,.15,t)*(1.-t)*(1.-t)*.34;
        vec3 p = from.xyz + vec3(t*t*uWind*.7 + sin(uTime*.9+seed.y*9.)*.08*t, t*1.3*from.w, t*t*uWind*.25); float s = (.22 + t*.75)*from.w;
        vec4 mv = viewMatrix*vec4(p,1.); mv.xy += position.xy*s; gl_Position = projectionMatrix*mv; }`,
    fragmentShader: 'varying vec2 v; varying float a; uniform vec3 light; void main(){ float d = 1.-smoothstep(0.,1.,length(v)); gl_FragColor = vec4(light*1.1, a*d);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}',
  }));
  mesh.frustumCulled = false; mesh.name = 'steam'; scene.add(mesh);
  return {
    mesh,
    // list：[x, y, z, 大小]
    dress(list = []) { g.instanceCount = list.length * EACH; mesh.visible = list.length > 0; list.forEach((p, i) => { for (let k = 0; k < EACH; k++) from.set([p[0], p[1], p[2], p[3] ?? 1], (i * EACH + k) * 4); }); g.attributes.from.needsUpdate = true; },
  };
}
