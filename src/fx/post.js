import * as THREE from 'three';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
import { PLAQUE } from '../core/layout.js';

const TAPS = 20;

// 场景(MSAA) → 四分之一分辨率的辉光 → 最后一遍：移轴虚化 + 叠辉光 + 调色 + 色调映射
// 全屏的遍数越少越省电，所以虚化不拆横竖两遍，辉光也不单独叠
export function createPost(renderer) {
  const type = THREE.UnsignedInt101111Type, format = THREE.RGBFormat; // 每像素 4 字节的 HDR 格式，比半浮点省一半带宽
  const main = new THREE.WebGLRenderTarget(4, 4, { type, format, samples: 4 });
  const bloom = new UnrealBloomPass(new THREE.Vector2(4, 4), 0.3, 0.55, 0.9), rts = [...bloom.renderTargetsHorizontal, ...bloom.renderTargetsVertical, bloom.renderTargetBright];
  for (const rt of rts) { rt.texture.type = type; rt.texture.format = format; }

  // 虚化取样点：黄金角螺旋，越靠外权重越小
  const taps = Array.from({ length: TAPS }, (_, i) => { const r = Math.sqrt((i + 0.5) / TAPS), a = i * 2.39996; return `T(${(Math.cos(a) * r).toFixed(4)},${(Math.sin(a) * r).toFixed(4)},${Math.exp(-r * r * 2.2).toFixed(4)})`; }).join('\n');
  const last = new THREE.ShaderMaterial({
    depthTest: false, depthWrite: false,
    uniforms: { lite: { value: 0 }, tex: { value: main.texture }, glow: { value: bloom.renderTargetsHorizontal[0].texture }, step1: { value: new THREE.Vector2() }, focus: { value: 0.5 }, amt: { value: 0.7 }, keep: { value: new THREE.Vector4(-9, -9, 0.01, 0.01) }, sat: { value: 1 }, vignette: { value: 0 }, lift: { value: new THREE.Color(1, 1, 1) } },
    vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy,0.,1.); }',
    fragmentShader: /* glsl */`
      varying vec2 v; uniform sampler2D tex, glow; uniform vec2 step1; uniform float focus, amt, sat, vignette, lite; uniform vec4 keep; uniform vec3 lift;
      vec3 tilt(){
        vec2 e = abs(v-keep.xy)/keep.zw; float k = smoothstep(.13, .62, abs(v.y-focus))*amt*smoothstep(1.05, 2.2, max(e.x, e.y));
        if(k < .02) return texture2D(tex, v).rgb;
        vec3 s = min(texture2D(tex, v).rgb, vec3(12.)); float w = 1.; vec2 d = step1*k;
        #define T(x,y,g) s += min(texture2D(tex, v+vec2(x,y)*d).rgb, vec3(12.))*g; w += g;
        ${taps}
        return s/w;
      }
      void main(){
        vec3 c = lite > .5 ? texture2D(tex, v).rgb : tilt() + texture2D(glow, v).rgb;
        c = max(mix(vec3(dot(c, vec3(.2126,.7152,.0722))), c, sat), 0.)*lift; vec2 p = v-.5; c *= 1. - vignette*smoothstep(.12,.62,dot(p,p)*1.6);
        gl_FragColor = vec4(c,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        gl_FragColor.rgb += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898,78.233)))*43758.5453)-.5)/255.;
      }`,
  });
  const quad = new FullScreenQuad(last), p = new THREE.Vector3(), u = last.uniforms;
  const pass = (material, target) => { quad.material = material; renderer.setRenderTarget(target); quad.render(renderer); };

  // 与 UnrealBloomPass 的算法相同，只是不做最后那遍全屏叠加
  const { BlurDirectionX: X, BlurDirectionY: Y } = UnrealBloomPass, comp = bloom.compositeMaterial.uniforms;
  function glow() {
    bloom.highPassUniforms.tDiffuse.value = main.texture; bloom.highPassUniforms.luminosityThreshold.value = bloom.threshold;
    pass(bloom.materialHighPassFilter, bloom.renderTargetBright);
    let input = bloom.renderTargetBright;
    for (let i = 0; i < bloom.nMips; i++) {
      const m = bloom.separableBlurMaterials[i], h = bloom.renderTargetsHorizontal[i], v = bloom.renderTargetsVertical[i];
      m.uniforms.colorTexture.value = input.texture; m.uniforms.direction.value = X; pass(m, h);
      m.uniforms.colorTexture.value = h.texture; m.uniforms.direction.value = Y; pass(m, v);
      input = v;
    }
    comp.bloomStrength.value = bloom.strength; comp.bloomRadius.value = bloom.radius; comp.bloomTintColors.value = bloom.bloomTintColors;
    pass(bloom.compositeMaterial, bloom.renderTargetsHorizontal[0]);
  }

  // 铭牌在画面上的位置，这一块不虚化
  function keepSharp(camera) {
    if (camera.position.z < PLAQUE.z + 0.5) { u.keep.value.set(-9, -9, 0.01, 0.01); return; }
    let x0 = 9, x1 = -9, y0 = 9, y1 = -9;
    for (const sx of [-0.5, 0.5]) for (const sy of [-0.5, 0.5]) { p.set(sx * PLAQUE.w, PLAQUE.y + sy * PLAQUE.h, PLAQUE.z).project(camera); if (p.z > 1) continue; const x = p.x * 0.5 + 0.5, y = p.y * 0.5 + 0.5; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    if (x1 > x0 && y1 > y0) u.keep.value.set((x0 + x1) / 2, (y0 + y1) / 2, (x1 - x0) / 2, (y1 - y0) / 2);
  }

  return {
    lite: false, // 省着画：不算虚化和辉光
    main, last, passes: [bloom.materialHighPassFilter, ...bloom.separableBlurMaterials, bloom.compositeMaterial],
    resize(w, h) { main.setSize(w, h); bloom.setSize(w / 2, h / 2); const r = 0.0085; u.step1.value.set((r * h) / w, r); },
    apply(m) { bloom.strength = m.bloom.strength; bloom.threshold = m.bloom.threshold; u.sat.value = m.grade.sat; u.vignette.value = m.grade.vignette; u.lift.value.copy(m.grade.lift); },
    render(scene, camera, target) {
      keepSharp(camera); u.lite.value = this.lite ? 1 : 0; u.focus.value = p.copy(target).project(camera).y * 0.5 + 0.5;
      renderer.setRenderTarget(main); renderer.clear(); renderer.render(scene, camera);
      const auto = renderer.autoClear; renderer.autoClear = false; if (!this.lite) glow(); pass(last, null); renderer.autoClear = auto;
    },
  };
}
