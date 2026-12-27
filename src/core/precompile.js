import * as THREE from 'three';

const SHADOW_SIDE = { [THREE.FrontSide]: THREE.BackSide, [THREE.BackSide]: THREE.FrontSide, [THREE.DoubleSide]: THREE.DoubleSide };

// 首帧前把场景、阴影、后期三组着色器一起交给显卡并行编译，免得在第一帧里排队
export function precompile(renderer, scene, camera, post) {
  const jobs = [], run = (target, s, cam) => { renderer.setRenderTarget(target); jobs.push(renderer.compileAsync(s, cam)); };
  const target = post?.main ?? null;
  run(target, scene, camera);

  // 阴影用的深度材质由 three 内部生成，这里照同样的参数临时换上去，编译请求发出后马上换回
  const swapped = [], cache = {};
  scene.traverse((o) => {
    if (!o.isMesh || !o.castShadow) return;
    const m = o.material, key = `${m.side}|${m.alphaTest}`;
    swapped.push([o, m]);
    o.material = o.customDepthMaterial ?? (cache[key] ??= new THREE.MeshDepthMaterial({ side: SHADOW_SIDE[m.side], alphaTest: m.alphaTest, map: m.alphaTest > 0 ? m.map : null }));
  });
  run(target, scene, camera);
  for (const [o, m] of swapped) o.material = m;

  if (post) {
    const quad = new THREE.PlaneGeometry(2, 2), cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), sceneOf = (list) => { const s = new THREE.Scene(); for (const m of list) s.add(new THREE.Mesh(quad, m)); return s; };
    run(post.main, sceneOf(post.passes), cam); run(null, sceneOf([post.last]), cam);
  }
  renderer.setRenderTarget(null);
  return Promise.all(jobs);
}
