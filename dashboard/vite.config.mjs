import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { cpSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';

const copyStaticSuratPages = {
  name: 'copy-static-surat-pages',
  closeBundle() {
    const source = resolve('public/surat');
    if (existsSync(source)) {
      cpSync(source, resolve('dist/surat'), { recursive: true });
    }
  },
};

export default defineConfig({
  plugins: [react(), copyStaticSuratPages],
  publicDir: false,
  build: {
    outDir: 'dist',
    emptyOutDir: true,
  },
});
