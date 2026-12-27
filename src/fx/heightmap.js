import * as THREE from 'three';
import { HALF } from '../core/layout.js';
import { U } from '../core/materials.js';

// 从正上方拍一张高度图。用来算接触阴影、判断哪里淋得到雨、让花瓣和水花落在屋顶上。
export function bakeHeight(renderer, scene, world, groups) {
  const rt = new THREE.WebGLRenderTarget(512, 512, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter });
  const cam = new THREE.OrthographicCamera(-HALF, HALF, HALF, -HALF, 1, 60);
  cam.position.set(0, 40, 0); cam.up.set(0, 0, -1); cam.lookAt(0, 0, 0);
  const mat = new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    vertexShader: 'varying float y; void main(){ vec4 p = vec4(position,1.); \n#ifdef USE_INSTANCING\n p = instanceMatrix*p;\n#endif\n p = modelMatrix*p; y = p.y; gl_Position = projectionMatrix*viewMatrix*p; }',
    fragmentShader: 'varying float y; void main(){ if(y > 7.8) discard; gl_FragColor = vec4(max(y,0.)); }',
  });
  const all = [...scene.children.filter((c) => c !== world), ...world.children], shown = all.map((c) => c.visible);
  for (const c of all) c.visible = groups.includes(c);
  scene.overrideMaterial = mat;
  const shadow = renderer.shadowMap.autoUpdate; renderer.shadowMap.autoUpdate = false;
  renderer.setRenderTarget(rt); renderer.setClearColor(0x000000, 0); renderer.clear(); renderer.render(scene, cam); renderer.setRenderTarget(null);
  renderer.shadowMap.autoUpdate = shadow; scene.overrideMaterial = null;
  all.forEach((c, i) => { c.visible = shown[i]; });
  mat.dispose();
  U.uHeight.value = rt.texture;
  return () => rt.dispose();
}
