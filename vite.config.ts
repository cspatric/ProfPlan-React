import { fileURLToPath, URL } from 'node:url'
import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')

  // Alvo do backend no ambiente de dev. O front chama caminhos relativos
  // (/api/...) e o Vite encaminha para ca.
  const apiTarget = env.DEV_API_TARGET ?? 'http://api.localhost'

  return {
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
      },
    },
    server: {
      // Proxy so no dev: mantem o cookie HttpOnly de autenticacao como
      // first-party. Sem isso, front (localhost) e API (api.localhost) seriam
      // cross-site e o cookie SameSite=Lax nao voltaria no /auth/me do boot.
      proxy: {
        '/api': {
          target: apiTarget,
          changeOrigin: true, // reescreve o Host para o alvo (Traefik roteia por Host)
          cookieDomainRewrite: '', // prende o cookie ao host do dev server
        },
      },
    },
  }
})
