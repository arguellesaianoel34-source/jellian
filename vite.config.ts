import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  // The site is served from https://<user>.github.io/jellian/, so every asset
  // and route has to be prefixed. Override with BASE_PATH=/ for root hosting.
  base: process.env.BASE_PATH ?? '/jellian/',
  plugins: [react(), tailwindcss()],
})
