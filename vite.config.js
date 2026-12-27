import { defineConfig } from 'vite';

// 把打包后的脚本内联进 index.html：双击就能打开（file:// 下浏览器不加载外部 ES module），
// 同一个文件也能直接放上 GitHub Pages。
const inlineScript = () => ({
  name: 'inline-script',
  enforce: 'post',
  generateBundle(_, bundle) {
    const html = bundle['index.html'];
    for (const [name, file] of Object.entries(bundle)) {
      if (file.type !== 'chunk') continue;
      const tag = new RegExp(`<script[^>]*src="[^"]*${file.fileName}"[^>]*></script>`);
      const code = file.code.replace(/<\/script/g, '<\\/script');
      html.source = html.source.replace(tag, () => `<script type="module">${code}</script>`);
      delete bundle[name];
    }
  },
});

export default defineConfig({
  base: './',
  build: { target: 'es2022', modulePreload: false, chunkSizeWarningLimit: 1500 },
  plugins: [inlineScript()],
});
