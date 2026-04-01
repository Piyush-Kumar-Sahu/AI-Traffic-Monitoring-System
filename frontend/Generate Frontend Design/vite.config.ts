import { defineConfig } from 'vite'
import path from 'path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  assetsInclude: ['**/*.svg', '**/*.csv'],

  server: {
    proxy: {
      '/auth':   { target: 'http://127.0.0.1:5000', changeOrigin: true },
      '/api':    { target: 'http://127.0.0.1:5000', changeOrigin: true },
      '/report': { target: 'http://127.0.0.1:5000', changeOrigin: true },
      '/media':  { target: 'http://127.0.0.1:5000', changeOrigin: true },
      '/profile': {
        target:       'http://127.0.0.1:5000',
        changeOrigin: true,
        bypass(req) {
          if (req.headers.accept?.includes('text/html')) {
            return '/index.html' 
          }
        },
      },

      '/admin': {
        target:       'http://127.0.0.1:5000',
        changeOrigin: true,
        bypass(req) {
          if (req.headers.accept?.includes('text/html')) {
            return '/index.html'
          }
        },
      },
    },
  },
})