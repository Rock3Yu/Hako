import * as THREE from 'three';
import { HALF } from './layout.js';
import { PALETTE } from './palette.js';
import { noiseTexture, groundTexture, puddleTexture, leafTexture } from './textures.js';
import { buildAtlas, plaqueTexture } from './atlas.js';

// 所有材质共享的 uniform，氛围系统只改这里
export const U = {
  uTime: { value: 0 }, uWind: { value: 0.5 }, uWet: { value: 0 }, uRain: { value: 0 }, uSnow: { value: 0 },
  uNoise: { value: null }, uHeight: { value: null }, uPuddle: { value: null },
  uReflect: { value: null }, uReflectMat: { value: new THREE.Matrix4() }, uReflectOn: { value: 0 },
  uInterior: { value: 0.4 }, uSign: { value: 0.1 }, uWindow: { value: 0 }, uLamp: { value: 0 },
  uVendA: { value: 0 }, uVendB: { value: 0 }, uBlossom: { value: 0.1 }, uPearl: { value: 0.4 }, uSkyTint: { value: new THREE.Color(1, 1, 1) },
};
export const HEIGHT_MAX = 16;
export const MAT = {};

const PARS = /* glsl */`
varying vec3 vWP;
uniform float uTime, uWind, uWet, uRain, uSnow;
uniform sampler2D uNoise, uHeight;
const float HB = ${HALF.toFixed(1)};
float heightAt(vec2 p, float lod){ return textureLod(uHeight, vec2(p.x, -p.y)/(2.*HB)+.5, lod).r; }
`;
const FRAG = /* glsl */`
#ifdef USE_GLOW
uniform float uGlow;
#endif
float skyOcclusion(vec3 p, vec3 n){
  vec3 q = p + n*.22; float o = 0.;
  for(int i=0;i<8;i++){
    float a = float(i)*.7854 + .3; float r = (i%2==0) ? .5 : 1.5;
    float dh = heightAt(q.xz + vec2(cos(a),sin(a))*r, r>1. ? 3. : 1.5) - q.y;
    o += clamp(dh/(r*1.5), 0., 1.);
  }
  return 1. - o/8.;
}
float hash13(vec3 p){ p = fract(p*.1031); p += dot(p, p.zyx+31.32); return fract((p.x+p.y)*p.z); }
`;
export const DISSOLVE = /* glsl */`{ float e = abs(vWP.x) - HB; if(e>0. && hash13(floor(vWP*7.)+77.) < e/2.8 + .06) discard; }`;

// opts: glow(uniform 名) grain wood ao wet dissolve sway dim interior blossom
function patch(material, opts) {
  const o = { ao: true, ...opts };
  if (o.glow) material.defines = { ...material.defines, USE_GLOW: '' };
  material.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U);
    if (o.glow) s.uniforms.uGlow = U[o.glow];
    s.vertexShader = s.vertexShader
      .replace('#include <common>', `#include <common>\n${PARS}${o.sway === 'attr' || o.sway === 'cloth' ? 'attribute float aSway;' : ''}${o.blossom ? 'attribute vec4 aCrown;' : ''}${o.panes ? 'attribute vec2 aCell; varying vec2 vCell;' : ''}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\n${VERT[o.sway] ?? ''}${o.panes ? 'vCell = aCell;' : ''}`)
      .replace('#include <defaultnormal_vertex>', `#include <defaultnormal_vertex>\n${o.blossom ? 'transformedNormal = normalMatrix * aCrown.xyz;' : ''}`)
      .replace('#include <project_vertex>', `#include <project_vertex>
        { vec4 wp4 = vec4(transformed,1.);
        #ifdef USE_INSTANCING
          wp4 = instanceMatrix*wp4;
        #endif
        vWP = (modelMatrix*wp4).xyz; }`);
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>\n${PARS}${FRAG}${o.ground || o.water ? GROUND_PARS : ''}${o.panes ? 'varying vec2 vCell;' : ''}`)
      .replace('#include <lights_fragment_begin>', LIGHTS)
      .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>\n${o.dissolve ? DISSOLVE : ''}`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n${o.blossom ? 'normal = normalize(vNormal);' : ''}
        vec3 wN = transformDirectionByInverseViewMatrix(normal, viewMatrix);
        ${surface(o)}`)
      .replace('#include <aomap_fragment>', `#include <aomap_fragment>\n${o.ao ? `#ifdef SKY_AO
          { float so = skyOcclusion(vWP, wN); float k = mix(.34, 1., so);
            reflectedLight.indirectDiffuse *= k; reflectedLight.indirectSpecular *= k; reflectedLight.directDiffuse *= mix(.8, 1., so); }
        #endif` : ''}`);
  };
  material.customProgramCacheKey = () => JSON.stringify(o);
  return material;
}

// 点光源够不着或没开时跳过整段光照计算（画面不变，白天省得最多）
const LIGHTS = THREE.ShaderChunk.lights_fragment_begin.replace(/(getPointLightInfo\([^;]*;[\s\S]*?)(RE_Direct\([^;]*;)/, '$1if ( directLight.visible ) { $2 }');
if (!LIGHTS.includes('if ( directLight.visible ) {')) console.warn('点光源跳过没生效，three 的着色器片段改了');

const VERT = {
  attr: `{ float t = uTime*1.3 + position.x*.25 + position.z*.2; transformed.z += aSway*uWind*(sin(t)*.09 + sin(t*2.3)*.035); transformed.y += aSway*uWind*sin(t*1.7)*.025; }`,
  cloth: `{ float k = aSway; float t = uTime*2.1 + position.x*1.7 + position.y*1.4; transformed.z += k*uWind*(sin(t)*.13 + .06); transformed.x += k*uWind*sin(t*.7)*.05; }`,
  tree: `{ vec3 ip = (instanceMatrix*vec4(0.,0.,0.,1.)).xyz; float t = uTime*.9 + ip.x*.6 + ip.z*.5; vec3 d = vec3(sin(t)*.09, sin(t*2.1+ip.y)*.035, cos(t*.8)*.06)*uWind*aCrown.w; transformed += inverse(mat3(instanceMatrix))*d; }`,
};

// 积雪：露天的、朝上的面变白。平时 uSnow 是 0，整段跳过
const vec = (key) => { const c = new THREE.Color(PALETTE[key]); return `vec3(${[c.r, c.g, c.b].map((v) => v.toFixed(4)).join()})`; };
const SNOW = (o) => /* glsl */`if(uSnow > .001){
    float n = texture2D(uNoise, vWP.xz*.23).r*.6 + texture2D(uNoise, vWP.xz*1.7).r*.4;
    ${o.blossom ? 'float cov = smoothstep(.25, .95, wN.y + (n-.5)*.5)*.75;' : `float cov = smoothstep(${o.ground ? '.5, .1' : '.45, .1'}, heightAt(vWP.xz, ${o.ground ? '1.' : '0.'}) - vWP.y)*smoothstep(.3, .8, wN.y + (n-.5)*.4);`}
    ${o.ground ? 'cov *= mix(.94, .42 + .5*smoothstep(.35, .62, texture2D(uNoise, vWP.xz*vec2(.05, .55)).r), step(vWP.y, .07));' : ''}
    diffuseColor.rgb = mix(diffuseColor.rgb, ${vec('snow')}, cov*uSnow); roughnessFactor = mix(roughnessFactor, .92, cov*uSnow); }`;

// 高楼的窗格：每一格各自隔几秒亮起或熄灭。远看格子太密时渐渐抹平，免得闪
const PANES = /* glsl */`{
  vec2 c = floor(vCell), f = fract(vCell), w = max(fwidth(vCell), vec2(1e-4)); float far = smoothstep(.3, .8, max(w.x, w.y));
  vec2 e = smoothstep(vec2(.1,.16)-w, vec2(.1,.16)+w, f)*(1.-smoothstep(vec2(.9,.84)-w, vec2(.9,.84)+w, f)); float pane = mix(e.x*e.y, .55, far);
  float h = hash13(vec3(c+3., 1.)), t = uTime/(5.+h*11.) + h*23., k = floor(t);
  float on = mix(step(.62, hash13(vec3(c+3., k+7.))), step(.62, hash13(vec3(c+3., k+8.))), smoothstep(.93, 1., fract(t))); on = mix(on, .38, far);
  vec3 lit = mix(${vec('windowWarm')}, ${vec('lampCool')}, step(.62, hash13(vec3(c, 5.)))), frame = diffuseColor.rgb;
  diffuseColor.rgb = mix(frame, mix(mix(frame, vec3(1.), .22), lit*.62, on), pane);
  totalEmissiveRadiance += lit*pane*on*uGlow*.85; }`;

function surface(o) {
  let s = '';
  if (o.grain) s += /* glsl */`{
    vec2 guv = abs(wN.y)>.6 ? vWP.xz : vec2(vWP.x+vWP.z, vWP.y);
    float g = texture2D(uNoise, guv*.31).r*.55 + texture2D(uNoise, guv*1.9).r*.45;
    float streak = abs(wN.y)>.6 ? .5 : texture2D(uNoise, vec2((vWP.x+vWP.z)*.55, vWP.y*.035)).r;
    diffuseColor.rgb *= 1. + (g-.5)*.13 + (streak-.5)*.09; }`;
  if (o.wood) s += /* glsl */`{
    float g = texture2D(uNoise, abs(wN.y)>.6 ? vec2(vWP.x*.03, vWP.z*.9) : vec2((vWP.x+vWP.z)*.03, vWP.y*.9)).r;
    float f = texture2D(uNoise, abs(wN.y)>.6 ? vec2(vWP.x*.1, vWP.z*4.) : vec2((vWP.x+vWP.z)*.1, vWP.y*4.)).r;
    diffuseColor.rgb *= .78 + g*.34 + f*.16; }`;
  if (o.panes) s += PANES;
  if (o.ground) return s + GROUND + SNOW(o);
  if (o.water) return s + WATER;
  if (o.wet) s += /* glsl */`{
    float open = smoothstep(.45, .1, heightAt(vWP.xz, 0.) - vWP.y);
    float up = smoothstep(.35, .9, wN.y); float w = uWet*mix(.35, 1., up)*mix(.25, 1., open);
    diffuseColor.rgb *= 1. - w*.34; roughnessFactor = mix(roughnessFactor, .22, w*up*.85); }`;
  if (o.wet || o.blossom) s += SNOW(o);
  if (o.interior) s += 'totalEmissiveRadiance += diffuseColor.rgb*uGlow*(.5 + .28*max(wN.y,0.) + .3*max(wN.z,0.) + .16*abs(wN.x));';
  else if (o.dim) s += 'totalEmissiveRadiance += diffuseColor.rgb*uGlow*smoothstep(.12,.7,diffuseColor.r); diffuseColor.rgb *= mix(vec3(.4,.5,.58), vec3(.6), clamp(uGlow,0.,1.));';
  else if (o.glow && !o.panes) s += 'totalEmissiveRadiance += diffuseColor.rgb*uGlow;';
  return s;
}

const GROUND_PARS = /* glsl */`
uniform vec3 uSkyTint; uniform sampler2D uPuddle, uReflect; uniform mat4 uReflectMat; uniform float uReflectOn;
vec2 hash22(vec2 p){ vec3 a = fract(vec3(p.xyx)*vec3(.1031,.1030,.0973)); a += dot(a, a.yzx+33.33); return fract((a.xx+a.yz)*a.zy); }
vec2 ripples(vec2 p){
  vec2 acc = vec2(0.);
  for(int i=0;i<2;i++){
    vec2 q = p*(1.6+float(i)*.7) + float(i)*17.3, c = floor(q), h = hash22(c), f = fract(q)-.5-(h-.5)*.4;
    float t = fract(uTime*(.8+h.y*.4)+h.x*7.), r = length(f), w = r - t*.42;
    acc += f/(r+1e-3)*sin(w*46.)*smoothstep(.07,0.,abs(w))*(1.-t);
  }
  return acc;
}`;
const GROUND = /* glsl */`{
  float g = texture2D(uNoise, vWP.xz*.12).r; diffuseColor.rgb *= .93 + g*.14;
  if(uWet > .001 && wN.y > .5){
    float open = smoothstep(.5, .1, heightAt(vWP.xz, 1.) - vWP.y);
    vec2 mask = texture2D(uPuddle, vec2(vWP.x, -vWP.z)/(2.*HB)+.5).rg; float turf = smoothstep(.35, .65, mask.g); float w = uWet*mix(.2, 1., open)*(1.-turf*.55);
    float pud = mask.r + (g-.5)*.35;
    float pw = smoothstep(.42, .6, pud)*w*(1.-turf);
    diffuseColor.rgb *= mix(vec3(1.), vec3(.5,.52,.56), w);
    roughnessFactor = mix(roughnessFactor, mix(.42,.06,pw), w);
    if(uReflectOn > .5 && turf < .5 && vWP.y < .5){
      vec3 V = normalize(cameraPosition - vWP); float ndv = max(V.y, 0.);
      vec4 rc = uReflectMat*vec4(vWP,1.); vec2 ruv = rc.xy/rc.w;
      vec2 rip = ripples(vWP.xz)*uRain*open; vec2 n2 = (vec2(texture2D(uNoise, vWP.xz*1.7).r, texture2D(uNoise, vWP.zx*1.9).r)-.5);
      vec3 sharp = texture2D(uReflect, ruv + rip*.012 + n2*.002).rgb;
      vec3 soft = vec3(0.);
      for(int i=0;i<6;i++) soft += texture2D(uReflect, ruv + n2*.018 + vec2(0., (float(i)-2.5)*.011)).rgb;
      soft /= 6.;
      float fr = .1 + .9*pow(1.-ndv, 3.);
      totalEmissiveRadiance += min(mix(soft*.75, sharp*1.25, pw), vec3(3.))*fr*w;
      totalEmissiveRadiance += vec3(.5)*max(rip.x+rip.y,0.)*pw*.1;
    }
  }
}`;

// 河水：两层流动的细波，平视时映出对岸，俯视时看到水色
const WATER = /* glsl */`{
  vec2 p = vWP.xz; float t = uTime*.045;
  float a = texture2D(uNoise, p*vec2(.16,.3) + vec2(-t*1.3, t*.2)).r, b2 = texture2D(uNoise, p*vec2(.4,.75) + vec2(-t*2.1, -t*.4)).r, c2 = texture2D(uNoise, p.yx*vec2(.62,.34) + vec2(t*.5, -t*1.7)).r;
  vec2 n2 = vec2(a+b2-1., a+c2-1.); vec2 rip = ripples(p)*uRain;
  wN = normalize(vec3(n2.x*.16 + rip.x*.12, 1., n2.y*.16 + rip.y*.12)); normal = normalize((viewMatrix*vec4(wN, 0.)).xyz);
  vec3 V = normalize(cameraPosition - vWP); float fr = .13 + .87*pow(1.-max(dot(V, wN),0.), 3.2);
  diffuseColor.rgb *= .8 + a*.4; diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb*1.5 + .03, smoothstep(.6,.85,b2)*.35);
  vec3 seen = uSkyTint;
  if(uReflectOn > .5){ vec4 rc = uReflectMat*vec4(vWP,1.); vec2 ruv = rc.xy/rc.w + n2*vec2(.02,.035) + rip*.01; seen = min(texture2D(uReflect, ruv).rgb*.6 + texture2D(uReflect, ruv + vec2(.002,.006)).rgb*.4, vec3(3.)); }
  diffuseColor.rgb *= 1. - fr*.7; totalEmissiveRadiance += seen*fr*.95 + vec3(.4)*max(rip.x+rip.y,0.)*.12;
}`;

function std(name, params, opts = {}, data = {}) {
  const m = patch(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.88, metalness: 0, ...params }), opts);
  m.name = name; m.userData = data;
  return (MAT[name] = m);
}

const blank = () => { const t = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1); t.needsUpdate = true; return t; };

// 全场只建一次，换沙盘时只换贴图（见 dressMaterials），着色器不用重新编译
export function initMaterials(q) {
  const atlas = blank();
  U.uNoise.value = noiseTexture();
  const white = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); white.needsUpdate = true;
  U.uHeight.value = U.uReflect.value = U.uPuddle.value = white;

  std('matte', {}, { grain: true, wet: true });
  std('wood', { roughness: 0.5 }, { wood: true, ao: false });
  std('gloss', { roughness: 0.34 }, { wet: true });
  std('metal', { roughness: 0.45, metalness: 0.45 }, { wet: true });
  std('mirror', { roughness: 0.06, metalness: 1 }, { ao: false });
  std('figure', { roughness: 0.8 }, {});
  std('interior', { roughness: 0.8 }, { ao: false, interior: true, glow: 'uInterior' }, { cast: false });
  std('lamp', { roughness: 0.4 }, { ao: false, glow: 'uLamp' }, { cast: false });
  std('sign', { map: atlas, roughness: 0.5 }, { glow: 'uSign' });
  std('poster', { map: atlas, roughness: 0.7 }, {}, { cast: false });
  std('plaque', { map: atlas, roughness: 0.6 }, { ao: false }, { cast: false });
  std('window', { map: atlas, roughness: 0.25 }, { glow: 'uWindow', dim: true }, { cast: false });
  std('vendA', { map: atlas, roughness: 0.35 }, { ao: false, glow: 'uVendA' }, { cast: false });
  std('vendB', { map: atlas, roughness: 0.35 }, { ao: false, glow: 'uVendB' }, { cast: false });
  std('cloth', { map: atlas, side: THREE.DoubleSide }, { sway: 'cloth' });
  std('wire', { roughness: 0.7 }, { sway: 'attr', ao: false }, { receive: false });
  std('ground', { map: atlas, roughness: 0.93, vertexColors: false }, { ground: true }, { cast: false });
  std('blossom', { map: atlas, alphaTest: 0.45, side: THREE.DoubleSide, roughness: 1 }, { blossom: true, sway: 'tree', ao: false, glow: 'uBlossom' });
  std('water', { roughness: 0.16 }, { water: true, ao: false }, { cast: false });
  std('tower', { roughness: 0.25 }, { glow: 'uWindow', panes: true }, { cast: false });
  std('pearl', { roughness: 0.35 }, { ao: false, glow: 'uPearl' }, { cast: false }); // 颜色由上海的彩蛋改
  const plain = (name, params, data) => { const m = new THREE.MeshBasicMaterial({ vertexColors: true, ...params }); m.name = name; m.userData = data; MAT[name] = m; };
  plain('spark', { fog: false }, { cast: false, receive: false });
  plain('beam', { fog: false, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }, { cast: false, receive: false });
  std('petal', { side: THREE.DoubleSide, roughness: 0.9 }, { ao: false });
  std('glass', { color: PALETTE.glass, transparent: true, opacity: 0.16, roughness: 0.04, metalness: 0.1, depthWrite: false }, { ao: false }, { cast: false, receive: false });

  // 电车在底座边缘外化成小方块消散，影子也跟着消散
  const depth = new THREE.MeshDepthMaterial();
  depth.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP;').replace('#include <project_vertex>', '#include <project_vertex>\nvWP = (modelMatrix*vec4(transformed,1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vWP; const float HB = ${HALF.toFixed(1)};\nfloat hash13(vec3 p){ p = fract(p*.1031); p += dot(p, p.zyx+31.32); return fract((p.x+p.y)*p.z); }`)
      .replace('#include <clipping_planes_fragment>', DISSOLVE);
  };
  std('trainBody', { roughness: 0.36 }, { dissolve: true }, { depth });
  std('trainGlow', { roughness: 0.3 }, { dissolve: true, glow: 'uWindow', dim: true, ao: false }, { depth });
  std('trainLamp', { roughness: 0.3 }, { dissolve: true, glow: 'uLamp', ao: false }, { depth });
  setAO(q.ao);
  return MAT;
}

export function setAO(on) {
  for (const m of Object.values(MAT)) {
    if (m.isMeshBasicMaterial) continue;
    const d = { ...m.defines }; if (on) d.SKY_AO = ''; else delete d.SKY_AO;
    m.defines = d; m.needsUpdate = true;
  }
}

// 给一个沙盘换上它自己的招牌、地面、铭牌和树叶贴图，返回收拾它们的函数
const ATLAS = ['sign', 'poster', 'window', 'vendA', 'vendB', 'cloth'];
export function dressMaterials(q, place) {
  const atlas = buildAtlas(place.art), own = { plaque: plaqueTexture(place.plaque), ground: groundTexture(q.groundSize, place), blossom: leafTexture(place.leaves.kind) }, puddle = puddleTexture(place);
  for (const k of ATLAS) MAT[k].map = atlas;
  for (const k in own) MAT[k].map = own[k];
  U.uPuddle.value = puddle;
  return () => [atlas, puddle, ...Object.values(own)].forEach((t) => t.dispose());
}
