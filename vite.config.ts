import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from "path"

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  server: {
    proxy: {
      // All requests to /api/* are forwarded to the UAT backend.
      // This runs server-side, so CORS restrictions don't apply.
      '/api': {
        target: 'https://uat.tripura.gov.in/2026Test/tjbbilling',
        changeOrigin: true,
        secure: true,
        rewrite: (path) => path, // keep /api/v1/... as-is
      },
    },
  },
})
