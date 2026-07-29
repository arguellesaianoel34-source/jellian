import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  // The site is served from https://<user>.github.io/jellian/, so every asset
  // and route has to be prefixed. Change this to '/' when hosting at a domain
  // root; everything else derives from it via import.meta.env.BASE_URL.
  base: '/jellian/',
  plugins: [react(), tailwindcss()],
  build: {
    // Stable filenames instead of per-build content hashes.
    //
    // GitHub Pages serves EVERYTHING with `Cache-Control: max-age=600` and
    // gives you no way to set headers, so hashed filenames buy no extra cache
    // lifetime here — the usual immutable-asset payoff simply doesn't exist.
    // What they do buy is breakage: a deploy renames every chunk and deletes
    // the old ones, so any browser or CDN edge still holding a 10-minute-old
    // index.html requests filenames that no longer exist and hard-404s on the
    // app's own JS and CSS.
    //
    // With fixed names a stale index.html keeps resolving. The worst case
    // becomes serving a slightly old but internally consistent app for up to
    // ten minutes, which then self-heals — rather than a blank page.
    rollupOptions: {
      output: {
        entryFileNames: 'assets/[name].js',
        chunkFileNames: 'assets/[name].js',
        assetFileNames: 'assets/[name].[ext]',
      },
    },
  },
})
