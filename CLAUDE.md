# 箱庭

Three.js 微缩沙盘网页，四个沙盘在同一页切换：日本街角、京都宇治、北京胡同、上海弄堂。纯前端，没有后端，打包成一个 `dist/index.html`，双击可开，也能直接放 GitHub Pages。

## 命令
- `npm run dev` 开发；`npm run build` 打包。下面的检查都先 build，用本机 Chrome，同时最多跑两个
- `node tools/shoot.mjs [氛围,…] [full,shop,close] [--place=id,…] [--mobile] [--perf]` 固定机位截图与帧率
- `node tools/angles.mjs [氛围] [沙盘id]` 背面、俯视、小巷等角度，查穿模和悬空
- `node tools/check.mjs [沙盘id,…|common] [eggs]` 交互、躲雨、彩蛋（加 `eggs` 只查彩蛋）；`common` 查过渡、切换沙盘、声音、手机、低画质
- `node tools/flicker.mjs [沙盘id]` 查共面重叠的面和相机微移时的闪烁；`node tools/plaque.mjs` 看铭牌；`node tools/cats.mjs` 猫的姿势
- `node tools/eggs.mjs 沙盘id [氛围]` 触发每个彩蛋并拍近景，拼成 `shots/eggs-<id>.png`
- `node tools/gpu-ab.mjs 氛围 轮数 a.html b.html …` 几个版本轮流测每帧显卡耗时（macOS）
- `node tools/convert-assets.mjs` 把 `assets-src/` 的原始素材转成 `src/assets/`（macOS，用到 Chrome 和 afconvert）
- 发布：推到 GitHub 的 `main` 分支，`.github/workflows/deploy.yml` 会打包并发布到 GitHub Pages（hako.rock3yu.com）。`dist/` 不进仓库
- URL 参数：`place=machi|uji|beijing|shanghai`、`mood=clear|rain|dusk|night`、`cam=full|shop|close`、`quality=high|mid|low`、`lock`（关掉自动降级和限帧，截图、测速用）
- 按键：1–4 氛围，5–8 沙盘，M 静音，H 隐藏或显示底部控件（键标印在按钮上，触屏不显示；收起后只留一个小箭头）

## 约束
- 每个沙盘都是悬浮方形底座上的一角：小巷、玻璃门面的店（货架可见）、两台贩卖机、电线杆和电线、一段轨道。安静、治愈，像拍微缩模型。各有自己的季节和颜色：街角樱花、宇治红枫、北京银杏、上海梧桐。
- 画面上除底部小切换控件（四种氛围 + 四个沙盘 + 静音 + 隐藏）外没有其他 UI。
- Three.js 最新稳定版 + Vite + 原生 ES modules，不用 React，不要后端。
- 外部模型、图片、音频可以用，优先 CC0 等许可明确的素材，来源和许可记在 `ASSETS.md`。下载前先把文件名、来源、大小列给用户确认。
- 颜色只写在 `src/core/palette.js` 和 `src/mood/moods.js`，物件只用键名；材质只从 `src/core/materials.js` 取。
- 每类物件一个模块；相机、灯光、材质、氛围、动画、声音各自独立。
- 店名和招牌全部虚构，不用真实品牌。
- 声音在第一次点击后才播放，可静音。
- 相机：透视、约 30° 视角，OrbitControls 带阻尼，限制俯仰和距离，不能钻到底座下面。
- 氛围切换约 1.5 秒平滑过渡；每种氛围是一份完整配置（灯光、天空、雾、曝光、粒子、声音）。
- 性能：笔记本 60 fps，手机 30 fps 以上，draw call < 300，首屏 3 秒内，像素比上限 1.5。为了不发烫，平时限 30 fps，操作后几秒升到 60，窗口不在最前或一分钟没操作时降到 20（`quality.js` 的 `createPacer`）。重复物件用 InstancedMesh，静止物件按材质合并，低端设备关后期、降阴影。
- 物件宁少而精。
- 每次改完：打包 → 截图 → 自己看图 → 修好再交付，并报告 fps、draw call、加载时间。

## 布局（单位米，底座 24×24，原点在中心，+z 朝观众；下图是街角，其他沙盘大致相同）
```
 z=-12 ┌──────────────────────────────────────┐
       │  高架轨道（z -11.5…-7.3，桥面高 6）       │
       │  后巷                         │ 侧街  │
  -4   │ ┌─老屋/喫茶─┐小巷┌─便利店──┐ │ 止まれ │
       │ │ -11.2…-3.6│    │-0.8…7.2 │ │ x>8.2 │
   2   │ └─贩卖机────┘    └─雨棚─────┘ │       │
       │  人行道：电线杆、邮筒、旗子       │       │
  4.5  │  车道                 斑马线          │
  9.2  │  人行道                               │
  12   │  草地：樱花树、长椅、石灯笼、石头          │
       └──────────────────────────────────────┘
      x=-12                                  12
```
尺寸在各沙盘的 `src/places/<id>/layout.js`，共用的在 `src/core/layout.js`。默认机位下，前排高 h 的东西会挡住后方 dz 米处、高度低于 h − 0.47·dz 的部分，排后景时先算一下。

## 结构
- `src/main.js` 组装、主循环、切换沙盘 `go(id)`
- `src/places/<id>/` 每个沙盘一个文件夹，`index.js` 导出描述：标题、铭牌、贴图、地面、水洼、落叶、灯、贩卖机、机位、猫和行人的路线、`build(q)`。在 `src/places/index.js` 登记后就会出现在切换控件里
- `src/core/stage.js` 按描述搭场景，`dispose()` 拆掉。同一时间只有一个沙盘在内存里；渲染器、材质、灯、粒子、后期、声音是共用的
- `src/core/` 调色板、几何合批（`batch.js`）、材质、贴图、招牌图集、灯光、相机、画质档、声音、UI
- `src/objects/` 各沙盘共用的搭建函数：底座、屋顶、店面、招牌、小物、高架、树、电车、人、猫
- `src/assets/` 转换后的外部素材，打包时内联，所以保持小体积
- `src/motion/` 行人、猫、电车、贩卖机、点选；`eggs.js` 是四个沙盘共有的彩蛋和开关门
- `src/fx/` 天空、粒子、热气、倒影、后期、高度图
- `src/mood/` 四种氛围配置和过渡；`VARIANTS` 是替换用的天气（北京的「雨」是雪）

## 彩蛋
- 共有：门、树、火车、自行车、人、电线。宇治：船、鸭子。北京：信号灯、角楼的窗、果树、双人自行车、下雪。上海：电视塔变色和射线、楼里的灯。
- 沙盘自己的写在 `src/places/<id>/eggs.js`，由 `build()` 返回 `eggs`、`doors`、`treeEgg`；可点目标的写法见 `interaction.js`。自行车和电线由 `batch.mark()` 登记，不用另写。
- 没触发时要 `visible = false` 或跳过更新，不能增加平时的耗时。
- 音效都是合成的：`core/sfx.js`，人声和「老吴」猫叫在 `core/voice.js`。沙盘用 `voice`、`horn`、`cat`、`weather` 选用哪种。

## 容易踩的地方
- 动画混合器不会重写没变化的骨骼。在动画之上再转骨头，要先还原再叠加（`cats.js` 的 `rest`），否则会越转越多。
- `heightmap.js` 从正上方拍一张高度图，接触阴影、雨水遮挡、花瓣落点都靠它。新增的静止大物件要放进沙盘 `build()` 返回的 `fixed`。会动的东西必须是 Group（Mesh 关了自动更新矩阵）。
- 两个颜色不同的面不要放在同一平面上（至少错开 5 毫米），否则放大会闪。改几何体后跑 `flicker.mjs`。
- 底座铭牌用单独的高清贴图，后期的移轴模糊会避开它（`post.js` 的 `keep`），尺寸在 `core/layout.js` 的 `PLAQUE`。
- 摆动靠 `aSway` 顶点属性，只有 `wire` 和 `cloth` 两种材质有。
- 电车在底座边缘外化成小方块消散，材质要用 `train*` 那几个。
- 点光源数量固定（`lights.js` 的灯池），沙盘只改位置和颜色。改数量会让所有着色器重新编译，切换会卡。
- 省电：阴影隔帧更新，后期合成一遍，亮度为零的灯直接跳过，HDR 用每像素 4 字节的格式。改完用 `gpu-ab.mjs` 对比再留。
- 显存不够时浏览器会收回 3D 画布（日志里是 `kIOGPUCommandBufferCallbackErrorOutOfMemory`）。所以画布自己不开抗锯齿，2D 画布都带 `willReadFrequently`。`main.js` 会自动重载，最多四次，第二次起用中档画质；检查脚本遇到会换浏览器重试。
