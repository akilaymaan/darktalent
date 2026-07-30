import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import wasm from 'vite-plugin-wasm';
import topLevelAwait from 'vite-plugin-top-level-await';
import path from 'node:path';

export default defineConfig({
  define: {
    global: 'globalThis',
  },
  plugins: [wasm(), topLevelAwait(), react()],
  resolve: {
    alias: {
      '@contracts': path.resolve(__dirname, '../contracts'),
      buffer: 'buffer/',
    },
  },
  build: {
    target: 'esnext',
    commonjsOptions: {
      transformMixedEsModules: true,
    },
  },
  server: {
    port: 3000,
    fs: { allow: ['..'] },
  },
  optimizeDeps: {
    include: ['buffer'],
    exclude: ['@midnight-ntwrk/ledger-v8'],
    esbuildOptions: {
      target: 'esnext',
      define: { global: 'globalThis' },
    },
  },
});
