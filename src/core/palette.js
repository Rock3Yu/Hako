// 全场唯一的颜色来源。物件模块只写键名，不写色值。
export const PALETTE = {
  // 地面与底座
  asphalt: '#777a7d', asphaltDark: '#696c70', paving: '#c4bbac', pavingLine: '#a89f91', backlane: '#aaa69c',
  curb: '#d6d0c3', paint: '#f3efe4', paintWarn: '#e6b54a', grass: '#93ab69', grassDark: '#7c955a',
  soil: '#8a6d55', soilDark: '#6d5442', walnut: '#74543f', walnutDark: '#543a2b', brass: '#c9a25c',
  // 墙与屋顶
  plaster: '#efe6d4', plasterWarm: '#e4d2b4', shopWhite: '#f5f1e8', concrete: '#bdb9b0', concreteDark: '#98958e',
  kawara: '#5d6b78', kawaraDark: '#4a5663', roofGrey: '#b4b5b1', timber: '#6b4a35', timberDark: '#4a3427', timberLight: '#b98a5c',
  // 店铺品牌（虚构）
  brandTeal: '#2f8f86', brandCream: '#fbf3df', brandApricot: '#f0935a', brandDeep: '#1f5f5a',
  // 金属、玻璃、黑白灰
  metal: '#b9bfc2', metalDark: '#7c8488', steel: '#8b979b', rail: '#a7a39c', rust: '#9a6e52', ballast: '#8f877c',
  glass: '#cfe6e8', white: '#fbf9f3', offWhite: '#e9e5da', grey: '#8e9091', ink: '#33373b', rubber: '#3f4144',
  // 点缀
  red: '#d2503f', redDeep: '#b23c33', blue: '#4b86b8', blueDeep: '#35618f', navy: '#33476a', yellow: '#efc04d',
  orange: '#e98a3c', pink: '#f0a9b8', mint: '#9ccfbd', lilac: '#b7a6cf', olive: '#8b8f5a', cream: '#f6e7c4', terracotta: '#c4744f',
  // 樱花与植物
  sakuraA: '#ffe3ea', sakuraB: '#fbc9d6', sakuraC: '#f5afc3', sakuraD: '#fff3f5', bark: '#6a4f45',
  leaf: '#6f9a57', leafDark: '#567f4b', leafLight: '#9dbb67',
  // 电车
  trainCream: '#f6ecd6', trainStripe: '#d9735a', trainSkirt: '#6f7478',
  // 灯光材料
  lampWarm: '#ffdca3', lampCool: '#f1f7ff', lampRed: '#ff5a48', lampGreen: '#4fdc84', windowWarm: '#ffcf8a',
  // 宇治：朱桥、河水、茶田、红叶、竹
  vermilion: '#d5522f', vermilionDeep: '#ab3d26', water: '#47807a', stone: '#aaa598', stoneDark: '#8b877c', stoneLight: '#c6c1b3',
  teaLeaf: '#7ba34f', teaDark: '#4f7a3d', teaLight: '#a8c768', matcha: '#8dae49', matchaDeep: '#557433', matchaPale: '#e3e8c8',
  mapleA: '#d8402d', mapleB: '#ea6b30', mapleC: '#f1983e', mapleD: '#b82f2b', bamboo: '#8aa653', bambooDark: '#5f8142', bambooLeaf: '#7fa24d',
  trainMoss: '#4f7a4a', trainMossPale: '#dfe5cc',
  // 北京：灰砖灰瓦、朱门、彩画、银杏、绿皮车
  brick: '#94979a', brickDark: '#7a7e82', brickLight: '#a9abaa', tileGrey: '#70767a', tileGreyDark: '#596065', wallGrey: '#9a9890', wallGreyDark: '#85837b',
  palaceRed: '#ad3d32', palaceRedDeep: '#872f29', beamGreen: '#2f7f6c', beamBlue: '#30619a', gold: '#e2b64a',
  ginkgoA: '#f3c63e', ginkgoB: '#f7d766', ginkgoC: '#e6aa30', ginkgoD: '#dcc44c', trainGreen: '#3d6d4d', trainYellow: '#ebc95c', haw: '#c8322b', straw: '#d8b46a', pigeon: '#c9ccd2', pigeonDark: '#6f7682',
  // 上海：红砖、石库门、装饰艺术、梧桐、天际线
  brickRed: '#b3644c', brickRedDark: '#94503e', roofRed: '#a95d47', roofRedDark: '#8c4a39', deco: '#efe3c9', decoTrim: '#d8ba8e', decoDeep: '#8a5f45', shutter: '#3f7d6a', gateBlack: '#2e2c2c',
  planeA: '#8bab4f', planeB: '#a8bf5d', planeC: '#c8b750', planeD: '#728f3d', barkPlane: '#bbb29c',
  pearl: '#c8627f', towerBlue: '#8db2c9', towerSilver: '#c4d1d9', towerDeep: '#6c93ad', metroWhite: '#eef1f2', metroBlue: '#3c8fc4',
  // 雪、电火花、电视塔轮换的颜色和射线
  snow: '#e9eff6', spark: '#bfe4ff', sparkGold: '#ffd98a', black: '#000000',
  pearlB: '#9a63d6', pearlC: '#4a7fe0', pearlD: '#35b3b0', pearlE: '#e0913c',
  // 角楼上探头的人
  silkRose: '#e58fa6', silkDeep: '#a63a55', silkPale: '#fbeee6', blush: '#e99a90', lip: '#c03a3a',
  // 人与猫
  skin: '#f0c9a8', hairBlack: '#35302f', hairBrown: '#6d4c3a', hairGrey: '#b9b6b2',
  catWhite: '#f7f1e8', catGinger: '#dd9850', catGrey: '#6b6f77', catPink: '#e8a3a0',
};

// 货架、书架上随机取色用的一组
export const GOODS = ['red', 'yellow', 'orange', 'mint', 'blue', 'cream', 'pink', 'brandTeal', 'white', 'olive', 'lilac', 'terracotta', 'brandCream', 'navy'];
export const MAPLE = ['mapleA', 'mapleB', 'mapleA', 'mapleC', 'mapleD', 'mapleB'];
export const GINKGO = ['ginkgoA', 'ginkgoB', 'ginkgoA', 'ginkgoC', 'ginkgoD', 'ginkgoB'];
export const PLANE = ['planeA', 'planeB', 'planeD', 'planeA', 'planeC', 'planeB'];
export const PEARLS = ['pearl', 'pearlB', 'pearlC', 'pearlD', 'pearlE'];
export const SAKURA = ['sakuraA', 'sakuraB', 'sakuraC', 'sakuraD', 'sakuraB', 'sakuraA'];
