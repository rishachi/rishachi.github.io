import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import fs from 'node:fs';
import path from 'node:path';

function copyStaticAssets() {
  return {
    name: 'copy-static-assets',
    closeBundle() {
      const root = process.cwd();
      const out = path.resolve(root, 'dist');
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
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss(), copyStaticAssets()],
  build: {
    outDir: 'dist',
    emptyOutDir: true,
  },
});
