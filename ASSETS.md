# 外部素材

许可都是 CC0（公有领域贡献，可商用、可修改、不强制署名），2026-12-26 下载。原始文件在 `assets-src/`，`node tools/convert-assets.mjs` 转成 `src/assets/` 里的网页用文件，打包时内联进 `dist/index.html`。

| 用途 | 原始文件 | 作者与来源 | 许可 | 处理 |
|---|---|---|---|---|
| 猫的模型、待机和走路动画 | `Animal Pack Vol.2 by @Quaternius.zip` 里的 `FBX/Cat.fbx` | Quaternius，[OpenGameArt](https://opengameart.org/content/animated-animales-low-poly) | CC0 | 转精简 JSON，平滑法线，按调色板上色；坐姿和跳跃是用它的骨骼另摆的 |
| 雨声循环 | `Rain OGG.zip` 里的 `1.ogg` | [OpenGameArt](https://opengameart.org/content/rain-loopable) | CC0 | 截 16 秒做无缝循环，压成 AAC |
| 猫叫 | `Maullido de gata hembra joven.ogg` | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Maullido_de_gata_hembra_joven.ogg) | CC0 | 滤掉低频底噪，淡入淡出，压成 AAC |

其余模型、贴图和声音都由代码生成。宇治、北京、上海三个沙盘没有新增外部素材。

## 没采用的候选
- 樱花树皮、屋瓦、盆栽（[Poly Haven](https://polyhaven.com)，CC0）：写实扫描，和现在的模型风格不搭，体积也大。
- 电车驶过声、鸟鸣：还没找到许可明确的录音，继续用合成声音。
