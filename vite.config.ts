import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(() => {
  let resolvedOutDir = 'dist';

  return {
    base: './',
    plugins: [
      react(),
      tailwindcss(),
      // Copies src/assets into the build output dir (dist/ or docs/) so relative
      // URLs like "./src/assets/images/..." resolve in production and GitHub Pages.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        configResolved(config) {
          resolvedOutDir = config.build.outDir;
        },
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const targetDir = path.resolve(import.meta.dirname, resolvedOutDir);
          const srcAssets = path.resolve(import.meta.dirname, 'src/assets');
          const targetAssets = path.resolve(targetDir, 'src/assets');
          if (fs.existsSync(targetDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, targetAssets, {recursive: true, force: true});
          }
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(import.meta.dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
