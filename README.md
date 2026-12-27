# 箱庭 Hako

**中文** | [English](README.en.md)

用 Three.js 搭的四个微缩沙盘：日本街角、京都宇治、北京胡同、上海弄堂。

**在线看：[hako.rock3yu.com](https://hako.rock3yu.com)**

[![四个沙盘：街角的晴天、宇治的黄昏、北京的雪、上海的夜](docs/preview.jpg)](https://hako.rock3yu.com)

每个沙盘都是悬浮底座上的一角，有店铺、小巷、电线杆和一段轨道。电车定时驶过，行人和猫在街上走，下雨了会去躲雨。

## 怎么玩

| 操作 | 效果 |
|---|---|
| 拖动、滚轮或双指 | 转动、缩放 |
| `1`–`4` | 晴、雨、黄昏、夜 |
| `5`–`8` | 街角、宇治、北京、上海 |
| `M` | 静音 |
| `H` | 隐藏或显示底部控件 |

声音在第一次点击后响起。

也可以用网址直接打开某个画面，比如[北京下雪](https://hako.rock3yu.com/?place=beijing&mood=rain)、[上海夜景](https://hako.rock3yu.com/?place=shanghai&mood=night)：

- `place`：`machi`、`uji`、`beijing`、`shanghai`
- `mood`：`clear`、`rain`、`dusk`、`night`

## 彩蛋

很多东西都能点：贩卖机、猫、门、树、电车、自行车、行人、电线。宇治、北京、上海还有自己的。

<details>
<summary>剧透</summary>

- **宇治**：点船，船夫会撑篙；点鸭子，它们会快游
- **北京**：点信号灯，红灯时火车会停下；点城楼下层正中的窗；点右侧的果树；雨天会变成下雪
- **上海**：点电视塔，会射出光束，后面写字楼的灯也跟着变

</details>

## 本地运行

需要 Node.js。

```bash
npm install
npm run dev
```

`npm run build` 会打包成一个 `dist/index.html`，不需要后端，双击就能打开。推送到 `main` 后，GitHub Actions 会自动发布到 GitHub Pages。

## 实现

- Three.js + Vite + 原生 ES modules，没有用框架
- 大部分模型、贴图和声音由代码生成
- 静止物件按材质合并，重复物件用实例化，draw call 控制在 300 以内
- 为了不让电脑发烫，平时限 30 帧，操作时升到 60 帧，闲置时降到 20 帧；设备较慢时自动降低画质

代码结构、布局和检查工具见 [CLAUDE.md](CLAUDE.md)。

## 参与贡献

欢迎[提 issue](https://github.com/Rock3Yu/Hako/issues)：遇到问题、想到新彩蛋、想看哪座城市的一角，都可以说。报告问题时，请附上设备、浏览器和截图。

也欢迎直接提 PR。每个沙盘是 `src/places/` 下的一个文件夹，照着现有的写一个，在 `src/places/index.js` 登记，就会出现在切换控件里。几点约定：

- 店名和招牌请虚构，不用真实品牌
- 外部素材请用 CC0 等许可明确的，并记在 `ASSETS.md`
- 提交前先 `npm run build`，打开看看四种氛围；大一点的改动建议先开 issue 聊聊

## 许可证和素材

代码以 [MIT 许可证](LICENSE)开源，可以自由使用、修改和分发，保留版权声明即可。


猫的模型、雨声和猫叫来自外部，都是 CC0 许可，来源见 [ASSETS.md](ASSETS.md)。店名和招牌都是虚构的。
