import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@barber': fileURLToPath(new URL('./src/demos/barber', import.meta.url)),
      '@job': fileURLToPath(new URL('./src/demos/job', import.meta.url)),
    },
  },
})
