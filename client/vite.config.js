import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss()
  ],
  server: {
    port: 5173,
    proxy: {
      '/auth': 'http://localhost:3000',
      '/movies': 'http://localhost:3000',
      '/sessions': 'http://localhost:3000',
      '/bookings': 'http://localhost:3000'
    }
  }
})
