import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Preserve the browser-facing host so the API's same-origin check also works
// through Vite. The string shorthand enables changeOrigin automatically.
const proxy = {
  '/api': { target: 'http://127.0.0.1:4111', changeOrigin: false },
}

export default defineConfig({
  plugins: [react()],
  base: '/portfolio/',
  server: { proxy },
  preview: { proxy },
})
