import * as THREE from 'three';
import { HALF } from '../core/layout.js';

export function createSky(scene) {
  const u = { top: { value: new THREE.Color() }, mid: { value: new THREE.Color() }, low: { value: new THREE.Color() }, glow: { value: new THREE.Color() }, glowAmt: { value: 0 }, stars: { value: 0 }, dir: { value: new THREE.Vector3(0, 1, 0) }, time: { value: 0 } };
  const dome = new THREE.Mesh(new THREE.SphereGeometry(320, 32, 20), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, uniforms: u,
    vertexShader: 'varying vec3 d; void main(){ d = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: /* glsl */`
      varying vec3 d; uniform vec3 top, mid, low, glow, dir; uniform float glowAmt, stars, time;
      float h(vec3 p){ p = fract(p*.1031); p += dot(p, p.zyx+31.32); return fract((p.x+p.y)*p.z); }
      void main(){
        vec3 n = normalize(d); float y = n.y;
        vec3 c = mix(low, mid, smoothstep(-.68, -.42, y)); c = mix(c, top, smoothstep(-.44, -.06, y));
        c += glow*glowAmt*(pow(max(dot(n, normalize(vec3(dir.x, dir.y*.3-.25, dir.z*-.6))),0.), 5.)*.35);
        vec3 g = floor(n*260.); float s = h(g);
        vec3 f = fract(n*260.)-.5; c += stars*step(.9972, s)*smoothstep(.42,.05,length(f))*(.45+.4*sin(time*1.5+s*900.))*smoothstep(-.7,.1,y);
        gl_FragColor = vec4(c,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  }));
  dome.name = 'sky'; dome.renderOrder = -10; dome.frustumCulled = false;
  // 底座正下方很淡的影子，看得出是悬浮的
  const shade = new THREE.Mesh(new THREE.PlaneGeometry(HALF * 5, HALF * 5).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { tint: u.top },
    vertexShader: 'varying vec2 v; void main(){ v = uv-.5; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: 'varying vec2 v; uniform vec3 tint; void main(){ vec2 q = max(abs(v)-.1, 0.); float a = smoothstep(.34, 0., length(q)); gl_FragColor = vec4(tint*.32, a*a*.42);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}',
  }));
  shade.position.y = -6.5; shade.name = 'shade';
  scene.add(dome, shade);
  return {
    objects: [shade], dome,
    apply(m, dir) { for (const k of ['top', 'mid', 'low', 'glow']) u[k].value.copy(m.sky[k]); u.glowAmt.value = m.sky.glowAmt; u.stars.value = m.sky.stars; u.dir.value.copy(dir); },
    update(t, camera) { u.time.value = t; dome.position.copy(camera.position); },
  };
}
