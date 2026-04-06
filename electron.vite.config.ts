import { resolve } from 'path'
import { defineConfig, externalizeDepsPlugin } from 'electron-vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  main: {
    plugins: [externalizeDepsPlugin()],
    resolve: {
      alias: {
        '@shared': resolve('src/shared'),
      },
    },
  },
  preload: {
    plugins: [externalizeDepsPlugin()],
  },
  renderer: {
    plugins: [react()],
    resolve: {
      alias: {
        '@shared': resolve('src/shared'),
        '@domain': resolve('src/domain'),
        '@renderer': resolve('src/renderer'),
      },
    },
    build: {
      rollupOptions: {
        input: {
          widget:        resolve(__dirname, 'src/renderer/widget/index.html'),
          'main-window': resolve(__dirname, 'src/renderer/main-window/index.html'),
          popup:         resolve(__dirname, 'src/renderer/popup/index.html'),
        },
      },
    },
  },
})
