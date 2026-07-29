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
    // The `app` prefix is deliberate. `index.js` and `index.css` spent a while
    // 404ing under an earlier hashed-filename build, and browsers cache a 404
    // like any other response — so clients that requested those exact paths
    // during that window keep serving the failure from disk and never re-ask.
    // A cached 404 on the entry bundle cannot be recovered from inside the app,
    // because the app never boots. Naming the outputs something that has never
    // 404d sidesteps every such poisoned cache entry.
    rollupOptions: {
      output: {
        entryFileNames: 'assets/app.js',
        chunkFileNames: 'assets/app-[name].js',
        assetFileNames: 'assets/app.[ext]',
      },
    },
  },
})
