import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// Where the site is mounted depends on the host, so the base path cannot be a
// constant. GitHub Pages serves a project site under /<repo>/, while Vercel and
// Netlify serve from the domain root — hardcoding either one 404s every asset
// on the other.
//
// Vercel sets VERCEL=1, and the Pages workflow sets BASE_PATH explicitly.
// Defaulting to '/' keeps `vite dev` and any unknown host working.
const base = process.env.BASE_PATH ?? '/'

// Use content-hashed filenames on Vercel so every deployment immediately busts
// browser caches without requiring users to clear history. Keep stable names
// only when building for GitHub Pages (BASE_PATH set without VERCEL).
const useStableNames = !process.env.VERCEL && Boolean(process.env.BASE_PATH)

export default defineConfig({
  base,
  plugins: [react(), tailwindcss()],
  build: {
    rollupOptions: useStableNames
      ? {
          output: {
            entryFileNames: 'assets/app.js',
            chunkFileNames: 'assets/app-[name].js',
            assetFileNames: 'assets/app.[ext]',
          },
        }
      : undefined,
  },
})
