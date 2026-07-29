import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  // The site is served from https://<user>.github.io/jellian/, so every asset
  // and route has to be prefixed. Change this to '/' when hosting at a domain
  // root; everything else derives from it via import.meta.env.BASE_URL.
  base: '/jellian/',
  plugins: [react(), tailwindcss()],
})
