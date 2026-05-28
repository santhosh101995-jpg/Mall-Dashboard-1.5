import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { copyFileSync, existsSync } from 'fs';
import { resolve } from 'path';

// List of static files at the repo root that need to end up in dist/
const STATIC_FILES = [
  'manifest.webmanifest',
  'sw.js',
  'apple-touch-icon.png',
  'icon-192.png',
  'icon-512.png',
  'icon-maskable-512.png',
];

function copyStaticFiles() {
  return {
    name: 'copy-static-files',
    closeBundle() {
      const outDir = resolve(__dirname, 'dist');
      STATIC_FILES.forEach(f => {
        const src = resolve(__dirname, f);
        if (existsSync(src)) {
          copyFileSync(src, resolve(outDir, f));
        }
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), copyStaticFiles()],
  publicDir: false, // disable Vite's default public dir since files are at root
});
