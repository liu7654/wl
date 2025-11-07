import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import { fileURLToPath, URL } from 'node:url';
import pxToViewport from 'postcss-px-to-viewport-8-plugin';

export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url))
    }
  },
  css: {
    postcss: {
      plugins: [
        pxToViewport({
          unitToConvert: 'px',
          viewportWidth: (file) =>
            file.includes('big-screen') || file.includes('layouts') ? 1920 : 375,
          unitPrecision: 5,
          propList: ['*'],
          viewportUnit: 'vw',
          fontViewportUnit: 'vw',
          selectorBlackList: ['ignore-vw', 'el-'],
          minPixelValue: 2,
          mediaQuery: true,
          replace: true,
          exclude: [/node_modules/],
          landscape: false
        })
      ]
    }
  },
  server: {
    host: true, // ✅ 允许通过局域网 IP 访问
    port: 5173, // 可自定义端口
    proxy: {
      '/api': {
        target: 'http://localhost:3000',
        changeOrigin: true,
        secure: false
      }
    }
  }
});
