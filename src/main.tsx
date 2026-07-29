import { StrictMode, Suspense, lazy } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import App from './App.tsx'
import './index.css'

// Admin is a separate, rarely-visited area — load it on demand so public
// visitors never download the dashboard code.
//
// A deploy replaces every hashed chunk, so a browser holding a cached
// index.html will request a chunk filename that no longer exists and the
// import rejects with a bare 404. Reloading once picks up the fresh HTML.
// The sessionStorage guard means a genuinely broken chunk surfaces as an error
// instead of an infinite reload loop.
const RELOAD_KEY = 'chunk-reload-attempted'

const AdminApp = lazy(() =>
  import('./admin/AdminApp.tsx')
    .then((m) => {
      sessionStorage.removeItem(RELOAD_KEY)
      return { default: m.AdminApp }
    })
    .catch((error) => {
      if (sessionStorage.getItem(RELOAD_KEY)) throw error
      sessionStorage.setItem(RELOAD_KEY, '1')
      window.location.reload()
      // Never resolves — the reload takes over before React can render.
      return new Promise<never>(() => {})
    }),
)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <Routes>
        <Route path="/" element={<App />} />
        <Route
          path="/admin/*"
          element={
            <Suspense
              fallback={
                <div className="flex min-h-screen items-center justify-center bg-bg">
                  <div className="h-8 w-8 animate-spin rounded-full border-2 border-line border-t-brand" />
                </div>
              }
            >
              <AdminApp />
            </Suspense>
          }
        />
      </Routes>
    </BrowserRouter>
  </StrictMode>,
)
