import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      "/ask": "http://localhost:3000",
      "/stats": "http://localhost:3000",
      "/reset-cache": "http://localhost:3000"
  }}
})
