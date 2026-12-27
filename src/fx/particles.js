import * as THREE from 'three';
import { HALF, rng } from '../core/layout.js';
import { PALETTE } from '../core/palette.js';
import { U } from '../core/materials.js';
import { createSteam } from './steam.js';
import { petalGeometry } from '../objects/tree.js';

// 雨丝、水花、飘落的花瓣，全部在顶点着色器里算，CPU 不参与
const HEIGHT = `uniform sampler2D uHeight; uniform float uTime; const float HB = ${HALF.toFixed(1)};
float heightAt(vec2 p){ return textureLod(uHeight, vec2(p.x,-p.y)/(2.*HB)+.5, 0.).r; }
float h1(float n){ return fract(sin(n)*43758.5453); }`;
const OUT = '#include <tonemapping_fragment>\n#include <colorspace_fragment>';

function inst(base, count, material, name) {
  const g = new THREE.InstancedBufferGeometry(), r = rng(name.length * 91);
  g.index = base.index; g.setAttribute('position', base.attributes.position); if (base.attributes.uv) g.setAttribute('uv', base.attributes.uv);
  g.setAttribute('seed', new THREE.InstancedBufferAttribute(Float32Array.from({ length: count * 4 }, r), 4)); g.instanceCount = count;
  const m = new THREE.Mesh(g, material); m.frustumCulled = false; m.name = name;
  return m;
}

export function createParticles(scene, q) {
  const light = { value: new THREE.Color(1, 1, 1) }, amount = { value: 0 }, opacity = { value: 1 };
  const shared = { uTime: U.uTime, uHeight: U.uHeight, uRain: U.uRain, light };

  const rain = inst(new THREE.PlaneGeometry(1, 1), q.rain, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: shared,
    vertexShader: `${HEIGHT} uniform float uRain; attribute vec4 seed; varying float a; varying vec2 v;
      void main(){ v = uv; float top = 15.; float y = mod(seed.z*top - uTime*(15.+seed.w*4.), top); vec3 vel = vec3(.07, -1., .02);
        vec3 p = vec3((seed.x*2.-1.)*HB, y, (seed.y*2.-1.)*HB); p.xz -= vel.xz*y;
        float ok = step(heightAt(p.xz), y-.3)*step(seed.w, uRain)*step(abs(p.x),HB)*step(abs(p.z),HB);
        vec3 side = normalize(cross(vel, cameraPosition-p)); p += side*position.x*.02*ok + normalize(vel)*position.y*(.6+seed.w*.4)*ok;
        a = ok*(.16+.2*seed.w)*smoothstep(15.,12.,y); gl_Position = projectionMatrix*viewMatrix*vec4(p,1.); }`,
    fragmentShader: `varying float a; varying vec2 v; uniform vec3 light; void main(){ gl_FragColor = vec4(light*1.15, a*smoothstep(0.,.35,v.y)*smoothstep(1.,.7,v.y));\n${OUT}\n}`,
  }), 'rain');

  const splash = inst(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), Math.round(q.rain * 0.45), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: shared,
    vertexShader: `${HEIGHT} uniform float uRain; attribute vec4 seed; varying float a; varying vec2 v;
      void main(){ v = position.xz*2.; float c = uTime*(1.3+seed.w)+seed.z*9., t = fract(c), n = floor(c);
        vec2 xz = vec2(h1(seed.x*91.+n*3.7), h1(seed.y*57.+n*5.1))*2.-1.; xz *= HB-.1; float y = heightAt(xz);
        a = (1.-t)*step(seed.x, uRain)*.5; vec3 p = vec3(xz.x, y+.03, xz.y) + position*(.05+t*.26)*step(.001,a);
        gl_Position = projectionMatrix*viewMatrix*vec4(p,1.); }`,
    fragmentShader: `varying float a; varying vec2 v; uniform vec3 light; void main(){ float r = length(v); gl_FragColor = vec4(light*1.2, a*smoothstep(.62,.82,r)*smoothstep(1.,.86,r));\n${OUT}\n}`,
  }), 'splash');

  // 雪花：慢慢往下飘，左右晃，落到屋顶、地面就消失
  const snow = inst(new THREE.PlaneGeometry(1, 1), Math.round(q.rain * 0.8), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { ...shared, uSnow: U.uSnow, uWind: U.uWind },
    vertexShader: `${HEIGHT} uniform float uSnow, uWind; attribute vec4 seed; varying float a; varying vec2 v;
      void main(){ v = position.xy*2.; float top = 14., y = mod(seed.z*top - uTime*(.75+seed.w*.7), top);
        vec2 xz = (seed.xy*2.-1.)*HB + vec2(sin(uTime*.8+seed.w*30.), cos(uTime*.65+seed.z*30.))*(.25+uWind*.4);
        float ok = step(heightAt(xz), y)*step(seed.w, uSnow)*step(abs(xz.x),HB)*step(abs(xz.y),HB); a = ok*.92*smoothstep(14.,12.,y);
        vec4 mv = viewMatrix*vec4(xz.x, y, xz.y, 1.); mv.xy += position.xy*(.05+fract(seed.x*57.)*.065)*ok; gl_Position = projectionMatrix*mv; }`,
    fragmentShader: `varying float a; varying vec2 v; uniform vec3 light; void main(){ gl_FragColor = vec4(light*1.25, a*smoothstep(1.,.35,length(v)));\n${OUT}\n}`,
  }), 'snow');

  const COUNT = q.low ? 90 : 170, from = { value: new THREE.Vector3() }, box = { value: new THREE.Vector2(4.6, 3.6) }, c0 = { value: new THREE.Color() }, c1 = { value: new THREE.Color() }, petals = inst(petalGeometry(), COUNT, new THREE.ShaderMaterial({
    side: THREE.DoubleSide, uniforms: { ...shared, amount, uWind: U.uWind, from, box, c0, c1 },
    vertexShader: `${HEIGHT} uniform vec3 from; uniform vec2 box; uniform float amount, uWind; attribute vec4 seed; varying float k;
      mat3 rot(vec3 a){ vec3 s=sin(a), c=cos(a); return mat3(c.y*c.z, c.y*s.z, -s.y, s.x*s.y*c.z-c.x*s.z, s.x*s.y*s.z+c.x*c.z, s.x*c.y, c.x*s.y*c.z+s.x*s.z, c.x*s.y*s.z-s.x*c.z, c.x*c.y); }
      void main(){ k = seed.w; float c = uTime/(11.+seed.w*7.)+seed.z, t = fract(c), n = floor(c); float r1 = h1(seed.x*31.+n*7.1), r2 = h1(seed.y*47.+n*3.3), r3 = h1(seed.w*83.+n);
        vec3 p = vec3(from.x+(r1-.5)*box.x, from.y+r3*3.2, from.z+(r2-.5)*box.y);
        float f = t*1.35; float drift = f*(3.+r2*13.)*(.5+uWind*.7);
        p.x += drift + sin(uTime*1.3+seed.x*20.)*.35; p.z += -f*(1.+r1*8.) + cos(uTime*1.1+seed.y*20.)*.3; p.y += sin(uTime*.8+seed.z*15.)*.25*(1.-t) - f*(4.2+r3*1.5);
        float g = heightAt(p.xz)+.015, inb = step(abs(p.x),HB)*step(abs(p.z),HB); float landed = inb*step(p.y,g); 
        vec3 a = vec3(uTime*(1.+seed.x)+seed.y*9., uTime*.8+seed.z*9., seed.w*9.); if(landed>.5){ p.y = g; a = vec3(-1.5708, 0., seed.w*9.); }
        float s = smoothstep(0.,.05,t)*smoothstep(1.,.93,t)*step(seed.w*.999, amount)*1.35; if(inb<.5) s *= smoothstep(-5.,-1.,p.y);
        gl_Position = projectionMatrix*viewMatrix*vec4(p + rot(a)*position*s, 1.); }`,
    fragmentShader: `varying float k; uniform vec3 light, c0, c1; void main(){ gl_FragColor = vec4(mix(c0,c1,k)*light, 1.);\n${OUT}\n}`,
  }), 'petals');
  scene.add(rain, splash, snow, petals);
  const L = new THREE.Color(), steam = createSteam(scene, light);
  return {
    wet: [splash, steam.mesh],
    // 换沙盘：从哪棵树上飘、飘什么
    dress({ kind, from: p, box: b, fall }, puffs) { steam.dress(puffs); const g = petalGeometry(kind); petals.geometry.index = g.index; petals.geometry.setAttribute('position', g.attributes.position); from.value.set(...p); box.value.set(...b); c0.value.set(PALETTE[fall[0]]); c1.value.set(PALETTE[fall[1]]); },
    apply(m) { amount.value = m.petals; rain.visible = splash.visible = m.rain > 0.01; snow.visible = m.snow > 0.01; light.value.copy(m.hemi.sky).multiplyScalar(m.hemi.intensity * 0.42).add(L.copy(m.sun.color).multiplyScalar(m.sun.intensity * 0.17)); light.value.addScalar(m.lamps.street * 0.014); },
  };
}
