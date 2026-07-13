import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import path from 'path'

export default defineConfig({
  plugins: [vue()],
  define: {
    global: 'window'
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src')
    }
  },
  server: {
    port: 3000,
    proxy: {
      '/api': {
        target: 'http://localhost:8123',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, '')
      },
      '/video_cover': {
        target: 'http://localhost:8123',
        changeOrigin: true
      },
      '/avatar': {
        target: 'http://localhost:8123',
        changeOrigin: true
      },
      '/video': {
        target: 'http://localhost:8123',
        changeOrigin: true
      },
      '/comment_img': {
        target: 'http://localhost:8123',
        changeOrigin: true
      }
    }
  }
})