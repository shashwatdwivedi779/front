import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import { allowApiRequest, backendOrigin } from './web-config.mjs'

const apiGuard = {
  name: 'ezytek-api-guard',
  configureServer(server) {
    server.middlewares.use('/api', allowApiRequest)
  },
  configurePreviewServer(server) {
    server.middlewares.use('/api', allowApiRequest)
  },
}

export default defineConfig(({ command, mode, isPreview }) => {
  const env = loadEnv(mode, process.cwd(), 'BACKEND_URL')
  const proxy = command === 'serve' || isPreview ? {
    '^/api(?:/|[?]|$)': {
      target: backendOrigin(env.BACKEND_URL),
      changeOrigin: true,
      rewrite(path) {
        const backendPath = path.slice(4)
        return backendPath.startsWith('/') ? backendPath : '/' + backendPath
      },
      configure(server) {
        server.on('proxyRes', (response) => {
          response.headers['cache-control'] = 'no-store'
        })
      },
    },
  } : undefined

  return {
    plugins: [apiGuard, react()],
    server: { proxy },
    preview: { proxy },
    build: {
      rollupOptions: {
        output: {
          manualChunks: {
            'vendor-react': ['react', 'react-dom', 'react-router-dom'],
            'vendor-icons': ['lucide-react'],
          },
        },
      },
    },
  }
})
