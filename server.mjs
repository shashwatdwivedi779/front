import express from 'express'
import { createProxyMiddleware } from 'http-proxy-middleware'
import fs from 'node:fs'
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
const siteOrigin = (process.env.SITE_URL || 'https://ezytekglobal.com').replace(/\/+$/, '')
const dist = fileURLToPath(new URL('./dist/', import.meta.url))
const indexPath = fileURLToPath(new URL('./dist/index.html', import.meta.url))

const PRODUCT_CATEGORIES = [
  'Automatic Car Washer',
  'High Pressure Washer',
  'Plunger Pump',
  'Dry Cleaner & Vacuum Cleaner',
  'Underbody & Top Wash Cleaner',
  'Heavy Vehicle Washing Plant',
  'Steam Cleaner',
  'ABC Setup',
  'Accessories',
  'Sweeper & Scrubber',
  'Consumable Items',
  'Other',
]

function slugifyProduct(name) {
  return String(name || '')
    .toLowerCase()
    .trim()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

const NOINDEX_PREFIXES = ['/admin', '/account', '/login', '/reset-password', '/saved', '/quotes', '/orders', '/complaints', '/quote/']

function escapeXml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;')
}

function escapeAttr(value) {
  return String(value).replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
}

let sitemapCache = { xml: '', productCount: 0, expiresAt: 0 }
let lastGoodSitemap = { xml: '', productCount: 0 }

async function fetchProductsForSitemap() {
  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      const response = await fetch(`${target}/products?category=All`, {
        headers: { Accept: 'application/json' },
        signal: AbortSignal.timeout(10000),
      })
      if (!response.ok) continue
      const payload = await response.json().catch(() => null)
      const products = Array.isArray(payload?.data) ? payload.data : []
      if (products.length > 0) return products
    } catch {
      // retry once on transient network / cold-start timeout
    }
  }
  return []
}

async function buildDynamicSitemap() {
  const now = Date.now()
  if (sitemapCache.xml && sitemapCache.expiresAt > now) {
    return sitemapCache
  }

  const staticEntries = [
    { path: '/', changefreq: 'weekly', priority: '1.0' },
    { path: '/catalog', changefreq: 'daily', priority: '0.9' },
    ...PRODUCT_CATEGORIES.map((category) => ({
      path: '/catalog?category=' + encodeURIComponent(category),
      changefreq: 'weekly',
      priority: '0.85',
    })),
    { path: '/workproof', changefreq: 'weekly', priority: '0.8' },
    { path: '/setup', changefreq: 'monthly', priority: '0.7' },
    { path: '/info?topic=about', changefreq: 'monthly', priority: '0.7' },
    { path: '/info?topic=industries', changefreq: 'monthly', priority: '0.7' },
    { path: '/info?topic=contact', changefreq: 'monthly', priority: '0.8' },
    { path: '/privacy-policy', changefreq: 'yearly', priority: '0.4' },
    { path: '/terms-and-conditions', changefreq: 'yearly', priority: '0.4' },
  ]

  const products = await fetchProductsForSitemap()
  if (products.length === 0 && lastGoodSitemap.xml) {
    // Serve last known good product sitemap rather than dropping products on a transient backend hiccup
    sitemapCache = { ...lastGoodSitemap, expiresAt: now + 60 * 1000 }
    return sitemapCache
  }

  const seenPaths = new Set(staticEntries.map((entry) => entry.path))
  const productEntries = []
  for (const product of products) {
    if (!product?._id) continue
    const slug = slugifyProduct(product.productName)
    let productPath = '/product/' + encodeURIComponent(slug || product._id)
    if (seenPaths.has(productPath)) {
      productPath = '/product/' + encodeURIComponent(product._id)
    }
    if (seenPaths.has(productPath)) continue
    seenPaths.add(productPath)
    const lastmod = product.updatedAt ? new Date(product.updatedAt).toISOString().slice(0, 10) : null
    productEntries.push({
      path: productPath,
      changefreq: 'weekly',
      priority: '0.8',
      lastmod,
    })
  }

  const urls = [...staticEntries, ...productEntries].map((entry) => {
    const loc = escapeXml(`${siteOrigin}${entry.path}`)
    const lastmodTag = entry.lastmod ? `\n    <lastmod>${escapeXml(entry.lastmod)}</lastmod>` : ''
    return `  <url>
    <loc>${loc}</loc>
    <xhtml:link rel="alternate" hreflang="en-IN" href="${loc}" />
    <xhtml:link rel="alternate" hreflang="en" href="${loc}" />
    <xhtml:link rel="alternate" hreflang="x-default" href="${loc}" />${lastmodTag}
    <changefreq>${entry.changefreq}</changefreq>
    <priority>${entry.priority}</priority>
  </url>`
  })

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"\n        xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join('\n')}\n</urlset>\n`
  const productCount = productEntries.length
  const ttlMs = productCount > 0 ? 10 * 60 * 1000 : 30 * 1000
  sitemapCache = { xml, productCount, expiresAt: now + ttlMs }
  if (productCount > 0) {
    lastGoodSitemap = { xml, productCount }
  }
  return sitemapCache
}

function buildVerificationTags() {
  const tags = []
  if (process.env.GOOGLE_SITE_VERIFICATION) {
    tags.push(`<meta name="google-site-verification" content="${escapeAttr(process.env.GOOGLE_SITE_VERIFICATION.trim())}" />`)
  }
  if (process.env.BING_SITE_VERIFICATION) {
    tags.push(`<meta name="msvalidate.01" content="${escapeAttr(process.env.BING_SITE_VERIFICATION.trim())}" />`)
  }
  return tags.join('\n    ')
}

let cachedHtml = null
function readIndexHtml() {
  if (!cachedHtml && fs.existsSync(indexPath)) {
    cachedHtml = fs.readFileSync(indexPath, 'utf8')
  }
  return cachedHtml || ''
}

function routeMetaFor(cleanPath, query) {
  if (cleanPath === '/catalog') {
    const cat = query.category ? String(query.category) : ''
    if (cat) {
      return {
        title: `${cat} Manufacturer & Supplier India | Ezytek Clean Pvt. Ltd.`,
        description: `Explore ${cat} by Ezytek Clean Pvt. Ltd. (Ezytek India) — Industrial Cleaning Equipment & Car Wash Machine Manufacturer.`,
      }
    }
    return {
      title: 'Ezytek Products | Industrial Cleaning & Car Wash Equipment Catalog India',
      description: 'Browse Automatic Car Washers, High Pressure Washers, Triplex Plunger Pumps, Industrial Vacuum Cleaners, Bus & Truck Washing Plants, and Floor Scrubbers by Ezytek Clean.',
    }
  }
  if (cleanPath === '/workproof') {
    return {
      title: 'Car Wash Machine Demonstrations & Installation Videos | Ezytek Clean',
      description: 'Watch live demonstrations and installations of Ezytek Clean Automatic Car Washers, Bus & Truck Washing Plants, and Industrial Pressure Washers.',
    }
  }
  if (cleanPath === '/setup') {
    return {
      title: 'Turnkey Automatic Car Washing Solution & Bay Setup | Ezytek Clean India',
      description: 'Plan your commercial car-washing centre or ABC Washing Setup with engineering guidance from Ezytek Clean Pvt. Ltd.',
    }
  }
  if (cleanPath === '/privacy-policy') {
    return {
      title: 'Privacy Policy | Ezytek Clean Pvt. Ltd.',
      description: 'Official Privacy Policy, data retention, and account deletion procedure of Ezytek Clean Pvt. Ltd.',
    }
  }
  if (cleanPath === '/terms-and-conditions') {
    return {
      title: 'Terms & Conditions | Ezytek Clean Pvt. Ltd.',
      description: 'Website and application Terms & Conditions of Ezytek Clean Pvt. Ltd.',
    }
  }
  return null
}

function renderHtmlForRoute(req) {
  let html = readIndexHtml()
  if (!html) return null

  const cleanPath = req.path === '/' ? '/' : req.path.replace(/\/+$/, '')
  const isNoIndex = NOINDEX_PREFIXES.some((prefix) => cleanPath === prefix || cleanPath.startsWith(prefix + '/') || (prefix.endsWith('/') && cleanPath.startsWith(prefix)))
  const canonicalPath = cleanPath === '/catalog' && req.query.category
    ? `/catalog?category=${encodeURIComponent(String(req.query.category))}`
    : cleanPath === '/info' && req.query.topic
      ? `/info?topic=${encodeURIComponent(String(req.query.topic))}`
      : cleanPath
  const canonicalUrl = `${siteOrigin}${canonicalPath}`
  const meta = routeMetaFor(cleanPath, req.query)

  html = html.replace('<!--SEO_VERIFICATION_TAGS-->', buildVerificationTags())
  if (meta) {
    html = html.replace(/<title>[^<]*<\/title>/, `<title>${escapeXml(meta.title)}</title>`)
    html = html.replace(/<meta name="description" content="[^"]*" \/>/, `<meta name="description" content="${escapeAttr(meta.description)}" />`)
    html = html.replace(/<meta property="og:title" content="[^"]*" \/>/, `<meta property="og:title" content="${escapeAttr(meta.title)}" />`)
    html = html.replace(/<meta property="og:description" content="[^"]*" \/>/, `<meta property="og:description" content="${escapeAttr(meta.description)}" />`)
  }
  html = html.replace(/<link rel="canonical" href="[^"]*" \/>/, `<link rel="canonical" href="${escapeAttr(canonicalUrl)}" />`)
  html = html.replace(/<meta property="og:url" content="[^"]*" \/>/, `<meta property="og:url" content="${escapeAttr(canonicalUrl)}" />`)
  html = html.replace(/<link rel="alternate" hreflang="en-IN" href="[^"]*" \/>/, `<link rel="alternate" hreflang="en-IN" href="${escapeAttr(canonicalUrl)}" />`)
  html = html.replace(/<link rel="alternate" hreflang="en" href="[^"]*" \/>/, `<link rel="alternate" hreflang="en" href="${escapeAttr(canonicalUrl)}" />`)
  html = html.replace(/<link rel="alternate" hreflang="x-default" href="[^"]*" \/>/, `<link rel="alternate" hreflang="x-default" href="${escapeAttr(canonicalUrl)}" />`)

  if (isNoIndex) {
    html = html.replace(/<meta name="robots" content="[^"]*" \/>/, '<meta name="robots" content="noindex, nofollow" />')
  }

  return html
}

app.disable('x-powered-by')
app.use((_req, res, next) => {
  res.set({
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Content-Security-Policy': "default-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'; form-action 'self'; img-src 'self' data: blob: https: http:; frame-src https://www.youtube-nocookie.com https://www.youtube.com https://maps.google.com https://www.google.com",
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

app.get('/sitemap.xml', async (_req, res) => {
  const { xml, productCount } = await buildDynamicSitemap()
  res.set({
    'Content-Type': 'application/xml; charset=utf-8',
    'Cache-Control': productCount > 0 ? 'public, max-age=600' : 'no-cache',
    'X-Sitemap-Products': String(productCount),
  })
  res.send(xml)
})

app.use('/assets', express.static(dist + 'assets', {
  maxAge: '1y',
  immutable: true,
}))

app.use(express.static(dist, {
  maxAge: '1d',
  index: false,
}))

app.get('/{*path}', (req, res, next) => {
  if (!req.accepts('html')) return next()
  const html = renderHtmlForRoute(req)
  if (!html) return res.sendFile(indexPath)
  res.set({
    'Content-Type': 'text/html; charset=utf-8',
    'Cache-Control': 'no-cache, no-store, must-revalidate',
  })
  return res.send(html)
})

const port = Number(process.env.PORT || 3000)
app.listen(port, () => console.log('Ezytek WebReact listening on port ' + port))
