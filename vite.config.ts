import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'path'
import { salesRouteHtml } from './tooling/route-html'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), salesRouteHtml()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          'react-vendor': ['react', 'react-dom', 'react-router-dom'],
          'framer-motion': ['framer-motion'],
          'ui-vendor': ['lucide-react', 'clsx', 'tailwind-merge', 'class-variance-authority'],
        },
      },
    },
    // Increase warning threshold slightly since we're now splitting intentionally
    chunkSizeWarningLimit: 600,
  },
})
