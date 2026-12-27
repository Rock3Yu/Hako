# Hako 箱庭

[中文](README.md) | **English**

Four miniature dioramas built with Three.js: a Japanese street corner, Uji in Kyoto, a Beijing hutong and a Shanghai lane.

**See it live: [hako.rock3yu.com](https://hako.rock3yu.com)**

[![The four dioramas: the street corner on a clear day, Uji at dusk, Beijing in snow, Shanghai at night](docs/preview.jpg)](https://hako.rock3yu.com)

Each diorama is one small corner of a place on a floating base, with shops, an alley, utility poles and a stretch of railway. Trains pass on a schedule, people and cats wander the street, and they run for shelter when it rains.

*Hako* comes from *hakoniwa* (箱庭), a Japanese miniature garden in a box.

## How to play

| Input | What it does |
|---|---|
| Drag, scroll or pinch | Rotate and zoom |
| `1`–`4` | Clear, rain, dusk, night |
| `5`–`8` | Street corner, Uji, Beijing, Shanghai |
| `M` | Mute |
| `H` | Hide or show the bottom controls |

Sound starts after your first click.

You can also link straight to a scene, such as [Beijing in snow](https://hako.rock3yu.com/?place=beijing&mood=rain) or [Shanghai at night](https://hako.rock3yu.com/?place=shanghai&mood=night):

- `place`: `machi`, `uji`, `beijing`, `shanghai`
- `mood`: `clear`, `rain`, `dusk`, `night`

## Easter eggs

Lots of things respond to a click: vending machines, cats, doors, trees, trains, bicycles, people and power lines. Uji, Beijing and Shanghai also have a few of their own.

<details>
<summary>Spoilers</summary>

- **Uji**: click the boat and the boatman starts poling; click the ducks and they hurry off
- **Beijing**: click the railway signal, and trains stop at red; click the middle window on the tower's lower floor; click the fruit tree on the right; rain turns into snow
- **Shanghai**: click the TV tower to fire beams of light and change the lights in the office buildings behind it

</details>

## Run it locally

You need Node.js.

```bash
npm install
npm run dev
```

`npm run build` packs everything into a single `dist/index.html`. There is no backend, so you can open the file with a double-click. Pushing to `main` publishes to GitHub Pages through GitHub Actions.

## How it's built

- Three.js, Vite and native ES modules, with no UI framework
- Most models, textures and sounds are generated in code
- Static objects are merged by material and repeated ones are instanced, keeping draw calls under 300
- To keep laptops cool, it runs at 30 fps, rises to 60 while you interact and drops to 20 when idle. Slower devices get lower quality automatically

Code structure, layout and the checking tools are described in [CLAUDE.md](CLAUDE.md) (in Chinese).

## Contributing

[Issues](https://github.com/Rock3Yu/Hako/issues) are welcome, in English or Chinese: bugs, easter egg ideas, or a city corner you'd like to see. For bugs, please include your device, browser and a screenshot.

Pull requests are welcome too. Each diorama is a folder in `src/places/`. Model yours on an existing one, register it in `src/places/index.js`, and it will appear in the controls. A few conventions:

- Shop names and signs should be fictional, with no real brands
- External assets need a clear licence such as CC0, and an entry in `ASSETS.md`
- Run `npm run build` and look at all four moods before submitting. For larger changes, please open an issue first

## Licence and assets

The code is released under the [MIT License](LICENSE): use, modify and share it freely, as long as you keep the copyright notice.

The cat model, rain and meow recordings come from external sources, all under CC0. See [ASSETS.md](ASSETS.md) (in Chinese). All shop names and signs are fictional.
