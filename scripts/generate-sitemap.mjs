import fs from 'node:fs'
import { loadEnvFile } from 'node:process'
import { fileURLToPath } from 'node:url'
import { backendOrigin } from '../web-config.mjs'

try {
  loadEnvFile(fileURLToPath(new URL('../.env', import.meta.url)))
} catch (error) {
  if (error.code !== 'ENOENT') throw error
}

const target = backendOrigin(process.env.BACKEND_URL)
const siteOrigin = (process.env.SITE_URL || 'https://ezytekglobal.com').replace(/\/+$/, '')
const outPath = fileURLToPath(new URL('../public/sitemap.xml', import.meta.url))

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

function escapeXml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;')
}

async function main() {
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

  let products = []
  try {
    const response = await fetch(`${target}/products?category=All`, {
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(12000),
    })
    if (response.ok) {
      const payload = await response.json().catch(() => null)
      if (Array.isArray(payload?.data)) products = payload.data
    }
  } catch (err) {
    console.warn(`[sitemap] Backend unreachable (${err.message}); keeping existing public/sitemap.xml.`)
    return
  }

  if (products.length === 0) {
    console.warn('[sitemap] Backend returned 0 products; keeping existing public/sitemap.xml.')
    return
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
  fs.writeFileSync(outPath, xml, 'utf8')
  console.log(`[sitemap] Generated public/sitemap.xml with ${staticEntries.length} static + ${productEntries.length} product URLs (${staticEntries.length + productEntries.length} total).`)
}

main()
