import express from 'express'
import { createProxyMiddleware } from 'http-proxy-middleware'
import { loadEnvFile } from 'node:process'
import { fileURLToPath } from 'node:url'
import { allowApiRequest, backendOrigin } from './web-config.mjs'

try {
  loadEnvFile(fileURLToPath(new URL('./.env', import.meta.url)))
} catch (error) {
  if (error.code !== 'ENOENT') throw error
}

const app = express()
const target = backendOrigin(process.env.BACKEND_URL)
const dist = fileURLToPath(new URL('./dist/', import.meta.url))
const index = fileURLToPath(new URL('./dist/index.html', import.meta.url))

app.disable('x-powered-by')
app.use((_req, res, next) => {
  res.set({
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Content-Security-Policy': "default-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'; form-action 'self'; img-src 'self' data: blob: https: http:; frame-src https://www.youtube-nocookie.com https://www.youtube.com",
  })
  next()
})

app.use('/api', allowApiRequest, createProxyMiddleware({
  target,
  changeOrigin: true,
  on: {
    proxyRes(response) {
      response.headers['cache-control'] = 'no-store'
    },
    error(_error, _req, res) {
      if (res.headersSent) return res.end()
      res.writeHead(502, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' })
      res.end(JSON.stringify({ message: 'Could not reach the backend. Please try again.' }))
    },
  },
}))

app.use(express.static(dist))
app.get('/{*path}', (req, res, next) => {
  if (!req.accepts('html')) return next()
  return res.sendFile(index)
})

const port = Number(process.env.PORT || 3000)
app.listen(port, () => console.log('Ezytek WebReact listening on port ' + port))
