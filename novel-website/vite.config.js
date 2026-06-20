import { defineConfig } from 'vite';
import { resolve } from 'path';

export default defineConfig({
  root: '.',
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        kongzhitai: resolve(__dirname, 'kongzhitai/index.html'),
        'mock-alipay': resolve(__dirname, 'mock-alipay.html'),
        guide: resolve(__dirname, 'guide.html'),
      },
    },
    outDir: 'dist',
    emptyOutDir: true,
  },
});
