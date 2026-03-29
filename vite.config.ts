import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    /**
     * Proxy /api requests to the Express backend during development.
     *
     * This lets the frontend use relative URLs (e.g., fetch("/api/recipe"))
     * instead of hardcoding http://localhost:3001. The browser sees a
     * same-origin request (no CORS needed), and the same URL works in
     * production behind a reverse proxy.
     */
    proxy: {
      '/api': {
        target: 'http://localhost:3001',
        changeOrigin: true,
      },
    },
  },
})
