import { defineConfig } from 'vite';
import { viteStaticCopy } from 'vite-plugin-static-copy';
import { resolve } from 'path';

export default defineConfig({
  base: '/TW-Mahjong-CV.git/',
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        other: resolve(__dirname, 'ruleTable.html'), // Replace 'other.html' with your second file's exact name
      },
    },
  },
  plugins: [
    viteStaticCopy({
      targets: [
        {
          // Copy ONNX Runtime WASM binaries to the root so the browser can load them
          src: 'node_modules/onnxruntime-web/dist/*.wasm',
          dest: '.'
        }
      ]
    })
  ],
  optimizeDeps: {
    // Prevent Vite from breaking internal WASM worker paths
    exclude: ['onnxruntime-web']
  },
  assetsInclude: ['**/*.onnx']
  
});
