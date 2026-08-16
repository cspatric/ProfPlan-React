import { fileURLToPath, URL } from 'node:url'
import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')

  // Backend target in the dev environment. The frontend calls relative
  // paths (/api/...) and Vite forwards them here.
  const apiTarget = env.DEV_API_TARGET ?? 'http://api.localhost'

  return {
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
      },
    },
    test: {
      // jsdom for the hook and component tests; the pure ones do not need it,
      // and paying for a DOM per file would make the suite slow enough that
      // nobody runs it.
      environment: 'jsdom',
      include: ['src/**/*.test.{ts,tsx}'],
      // The DOM matchers and unmounting between cases: see src/test-setup.ts.
      setupFiles: ['./src/test-setup.ts'],
    },
    server: {
      // Proxy, dev-only: keeps the auth HttpOnly cookie first-party.
      // Without it, frontend (localhost) and API (api.localhost) would be
      // cross-site and the SameSite=Lax cookie wouldn't come back on the
      // boot's /auth/me.
      proxy: {
        '/api': {
          target: apiTarget,
          changeOrigin: true, // rewrites Host to the target (Traefik routes by Host)
          cookieDomainRewrite: '', // pins the cookie to the dev server's host
        },
        // The icon catalog's SVGs are served by the API from /static, outside
        // the /api prefix. Without this they fall through to Vite's index.html
        // and every subject icon renders as a broken image.
        '/static': {
          target: apiTarget,
          changeOrigin: true,
        },
      },
    },
  }
})
