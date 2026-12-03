import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite-plus'
import { docsPlugin } from './src/docs/plugin'

export default defineConfig({
  plugins: [tailwindcss(), docsPlugin()],
  server: {
    host: '0.0.0.0',
  },
  build: {
    rollupOptions: {
      input: {
        main: 'index.html',
      },
    },
  },
})
