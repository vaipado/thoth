import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // Em desenvolvimento, /api é redirecionado para o backend (sem problemas de CORS).
    proxy: {
      '/api': process.env.VITE_DEV_API_TARGET || 'http://localhost:5000',
    },
  },
})
