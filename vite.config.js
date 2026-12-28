import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDir = path.dirname(fileURLToPath(import.meta.url));

function dualStaticBuild() {
  return {
    name: 'dual-static-build',
    configureServer(server) {
      server.middlewares.use((req, _res, next) => {
        if (req.url === '/' || req.url === '/index.html') {
          req.url = '/app.html';
        }
        next();
      });
    },
    closeBundle() {
      const root = process.cwd();
      const out = path.resolve(root, 'dist');
      const appHtml = path.resolve(out, 'app.html');
      const distIndex = path.resolve(out, 'index.html');
      if (fs.existsSync(appHtml)) {
        fs.renameSync(appHtml, distIndex);
      }

      const copies = [
        ['assets/img', 'assets/img'],
        ['assets/video', 'assets/video'],
        ['assets/favicon.svg', 'assets/favicon.svg'],
        ['data', 'data'],
        ['.nojekyll', '.nojekyll'],
        ['site.webmanifest', 'site.webmanifest'],
      ];
      for (const [srcRel, dstRel] of copies) {
        const src = path.resolve(root, srcRel);
        const dst = path.resolve(out, dstRel);
        if (!fs.existsSync(src)) continue;
        fs.cpSync(src, dst, { recursive: true });
      }

      if (!process.env.GITHUB_ACTIONS) {
        const rootAppAssets = path.resolve(root, 'assets/app');
        const distAppAssets = path.resolve(out, 'assets/app');
        if (fs.existsSync(rootAppAssets)) {
          fs.rmSync(rootAppAssets, { recursive: true, force: true });
        }
        if (fs.existsSync(distAppAssets)) {
          fs.cpSync(distAppAssets, rootAppAssets, { recursive: true });
        }
        if (fs.existsSync(distIndex)) {
          fs.copyFileSync(distIndex, path.resolve(root, 'index.html'));
        }
      }
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss(), dualStaticBuild()],
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    assetsDir: 'assets/app',
    rollupOptions: {
      input: path.resolve(rootDir, 'app.html'),
    },
  },
});
