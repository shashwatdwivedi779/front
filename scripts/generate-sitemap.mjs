import fs from 'node:fs'
import { loadEnvFile } from 'node:process'
import { fileURLToPath } from 'node:url'
import { CATEGORY_SEO_LIST, slugifyProduct } from '../src/seoCatalog.js'
import { backendOrigin } from '../web-config.mjs'

try {
  loadEnvFile(fileURLToPath(new URL('../.env', import.meta.url)))
} catch (error) {
  if (error.code !== 'ENOENT') throw error
}

const target = backendOrigin(process.env.BACKEND_URL)
const siteOrigin = (process.env.SITE_URL || 'https://ezytekglobal.com').replace(/\/+$/, '')
const outPath = fileURLToPath(new URL('../public/sitemap.xml', import.meta.url))

function escapeXml(value) {
  return String(value ?? '')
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
    { path: '/setup', changefreq: 'weekly', priority: '0.9' },
    ...CATEGORY_SEO_LIST.map((entry) => ({
      path: `/${entry.slug}`,
      changefreq: 'weekly',
      priority: '0.9',
    })),
    { path: '/workproof', changefreq: 'weekly', priority: '0.8' },
    { path: '/info?topic=about', changefreq: 'monthly', priority: '0.7' },
    { path: '/info?topic=industries', changefreq: 'monthly', priority: '0.75' },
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
    const image = product.main_image && /^https?:\/\//i.test(product.main_image) ? product.main_image : null
    productEntries.push({
      path: productPath,
      changefreq: 'weekly',
      priority: '0.8',
      lastmod,
      image,
      title: product.productName,
    })
  }

  const urls = [...staticEntries, ...productEntries].map((entry) => {
    const loc = escapeXml(`${siteOrigin}${entry.path}`)
    const lastmodTag = entry.lastmod ? `\n    <lastmod>${escapeXml(entry.lastmod)}</lastmod>` : ''
    const imageTag = entry.image
      ? `\n    <image:image>\n      <image:loc>${escapeXml(entry.image)}</image:loc>\n      <image:title>${escapeXml(entry.title || '')}</image:title>\n    </image:image>`
      : ''
    return `  <url>
    <loc>${loc}</loc>
    <xhtml:link rel="alternate" hreflang="en-IN" href="${loc}" />
    <xhtml:link rel="alternate" hreflang="en" href="${loc}" />
    <xhtml:link rel="alternate" hreflang="x-default" href="${loc}" />${lastmodTag}${imageTag}
    <changefreq>${entry.changefreq}</changefreq>
    <priority>${entry.priority}</priority>
  </url>`
  })

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"\n        xmlns:xhtml="http://www.w3.org/1999/xhtml"\n        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${urls.join('\n')}\n</urlset>\n`
  fs.writeFileSync(outPath, xml, 'utf8')
  console.log(`[sitemap] Generated public/sitemap.xml with ${staticEntries.length} static + ${productEntries.length} product URLs (${staticEntries.length + productEntries.length} total).`)
}

main()
