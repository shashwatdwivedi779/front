import express from 'express'
import { createProxyMiddleware } from 'http-proxy-middleware'
import fs from 'node:fs'
import { loadEnvFile } from 'node:process'
import { fileURLToPath } from 'node:url'
import {
  buildProductSeo,
  CATALOG_SEO,
  CATEGORY_BY_NAME,
  CATEGORY_BY_SLUG,
  CATEGORY_SEO_LIST,
  categoryPath,
  DEFAULT_OG_IMAGE,
  HOME_SEO,
  SETUP_SEO,
  SITE_NAME,
  slugifyProduct,
  WORKPROOF_SEO,
} from './src/seoCatalog.js'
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

const NOINDEX_PREFIXES = [
  '/admin',
  '/account',
  '/login',
  '/reset-password',
  '/saved',
  '/quotes',
  '/orders',
  '/complaints',
  '/track',
  '/quote/',
]

const PRICE_ON_REQUEST_CATS = new Set(['Automatic Car Washer', 'Heavy Vehicle Washing Plant'])

function escapeXml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;')
}

function escapeAttr(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
}

function safeJsonLd(schema) {
  return JSON.stringify(schema).replace(/</g, '\\u003c')
}

function productUrlPath(product) {
  if (!product?._id) return '/catalog'
  const slug = slugifyProduct(product.productName)
  return '/product/' + encodeURIComponent(slug || product._id)
}

function absoluteMediaUrl(raw) {
  const value = String(raw || '').trim()
  if (!value) return DEFAULT_OG_IMAGE
  if (/^https?:\/\//i.test(value)) return value
  return `${siteOrigin}${value.startsWith('/') ? value : '/' + value}`
}

// ─── Cached Product Catalog for Fast SSR Meta, JSON-LD & Dynamic Sitemap ───
let productCache = { items: [], expiresAt: 0 }
let productInFlight = null
let sitemapCache = { xml: '', productCount: 0, expiresAt: 0 }
let lastGoodSitemap = { xml: '', productCount: 0 }

async function fetchProductsCached() {
  const now = Date.now()
  if (productCache.items.length > 0 && productCache.expiresAt > now) {
    return productCache.items
  }
  if (productInFlight) return productInFlight

  productInFlight = (async () => {
    for (let attempt = 0; attempt < 2; attempt += 1) {
      try {
        const response = await fetch(`${target}/products?category=All`, {
          headers: { Accept: 'application/json' },
          signal: AbortSignal.timeout(4500),
        })
        if (!response.ok) continue
        const payload = await response.json().catch(() => null)
        const products = Array.isArray(payload?.data) ? payload.data : []
        if (products.length > 0) {
          productCache = { items: products, expiresAt: Date.now() + 10 * 60 * 1000 }
          return products
        }
      } catch {
        // Retry once on transient timeout
      }
    }
    if (productCache.items.length > 0) {
      productCache = { items: productCache.items, expiresAt: Date.now() + 60 * 1000 }
      return productCache.items
    }
    return []
  })().finally(() => {
    productInFlight = null
  })

  return productInFlight
}

function findProductByParam(products, rawParam) {
  if (!rawParam || !products.length) return null
  const decoded = decodeURIComponent(String(rawParam)).trim()
  if (/^[a-f\d]{24}$/i.test(decoded)) {
    return products.find((p) => String(p._id) === decoded) || null
  }
  const targetSlug = decoded.toLowerCase()
  return (
    products.find((p) => slugifyProduct(p.productName) === targetSlug) ||
    products.find((p) => {
      const base = slugifyProduct(p.productName)
      return base && targetSlug === `${base}-${String(p._id || '').slice(-6).toLowerCase()}`
    }) ||
    null
  )
}

async function buildDynamicSitemap() {
  const now = Date.now()
  if (sitemapCache.xml && sitemapCache.expiresAt > now) {
    return sitemapCache
  }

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

  const products = await fetchProductsCached()
  if (products.length === 0 && lastGoodSitemap.xml) {
    sitemapCache = { ...lastGoodSitemap, expiresAt: now + 60 * 1000 }
    return sitemapCache
  }

  const seenPaths = new Set(staticEntries.map((entry) => entry.path))
  const productEntries = []
  for (const product of products) {
    if (!product?._id) continue
    let productPath = productUrlPath(product)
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

function buildBaseSchemas() {
  return [
    {
      '@context': 'https://schema.org',
      '@type': 'Organization',
      '@id': `${siteOrigin}/#organization`,
      name: SITE_NAME,
      alternateName: ['Ezytek', 'Ezytek Clean', 'Ezytek India'],
      url: `${siteOrigin}/`,
      logo: `${siteOrigin}/assets/brand/logo_op.webp`,
      telephone: '+91-9217175025',
      email: 'info@ezytekclean.com',
      address: {
        '@type': 'PostalAddress',
        streetAddress: '27, 28, 29/39, Amrit Steel Compound, South Side G.T. Road Industrial Area',
        addressLocality: 'Ghaziabad',
        addressRegion: 'Uttar Pradesh',
        postalCode: '201001',
        addressCountry: 'IN',
      },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      '@id': `${siteOrigin}/#website`,
      name: SITE_NAME,
      url: `${siteOrigin}/`,
      potentialAction: {
        '@type': 'SearchAction',
        target: `${siteOrigin}/catalog?search={search_term_string}`,
        'query-input': 'required name=search_term_string',
      },
    },
  ]
}

function renderSsrFallbackHtml({ h1, description, links = [], specs = [], faqs = [] }) {
  const linkItems = links
    .slice(0, 30)
    .map(({ href, label }) => `<li><a href="${escapeAttr(href)}">${escapeXml(label)}</a></li>`)
    .join('')
  const specItems = specs
    .slice(0, 15)
    .map(({ key, value }) => `<dt>${escapeXml(key)}</dt><dd>${escapeXml(value)}</dd>`)
    .join('')
  const faqItems = faqs
    .slice(0, 6)
    .map(({ question, answer }) => `<h3>${escapeXml(question)}</h3><p>${escapeXml(answer)}</p>`)
    .join('')

  return `<main class="ssr-seo-shell" style="max-width:960px;margin:0 auto;padding:24px;font-family:system-ui,sans-serif">` +
    `<h1>${escapeXml(h1)}</h1>` +
    `<p>${escapeXml(description)}</p>` +
    (specItems ? `<dl>${specItems}</dl>` : '') +
    (linkItems ? `<nav aria-label="Equipment links"><ul>${linkItems}</ul></nav>` : '') +
    (faqItems ? `<section>${faqItems}</section>` : '') +
    `</main>`
}

let cachedHtml = null
function readIndexHtml() {
  if (!cachedHtml && fs.existsSync(indexPath)) {
    cachedHtml = fs.readFileSync(indexPath, 'utf8')
  }
  return cachedHtml || ''
}

async function resolveRouteSeo(cleanPath, query) {
  const slug = cleanPath.replace(/^\/+/, '')

  // 1. Clean Category Landing Pages (e.g. /automatic-car-washing-plant, /steam-car-washer)
  if (slug && Object.hasOwn(CATEGORY_BY_SLUG, slug)) {
    const catMeta = CATEGORY_BY_SLUG[slug]
    const allProducts = await fetchProductsCached()
    const matching = allProducts.filter((p) => p.category === catMeta.category)
    const canonicalPath = `/${catMeta.slug}`
    const schemas = [
      ...buildBaseSchemas(),
      {
        '@context': 'https://schema.org',
        '@type': 'CollectionPage',
        name: catMeta.h1,
        description: catMeta.description,
        url: `${siteOrigin}${canonicalPath}`,
        mainEntity: {
          '@type': 'ItemList',
          numberOfItems: matching.length,
          itemListElement: matching.slice(0, 24).map((p, idx) => ({
            '@type': 'ListItem',
            position: idx + 1,
            name: p.productName,
            url: `${siteOrigin}${productUrlPath(p)}`,
          })),
        },
      },
      {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${siteOrigin}/` },
          { '@type': 'ListItem', position: 2, name: 'Equipment Catalog', item: `${siteOrigin}/catalog` },
          { '@type': 'ListItem', position: 3, name: catMeta.category, item: `${siteOrigin}${canonicalPath}` },
        ],
      },
    ]
    if (catMeta.faqs?.length) {
      schemas.push({
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: catMeta.faqs.map(({ question, answer }) => ({
          '@type': 'Question',
          name: question,
          acceptedAnswer: { '@type': 'Answer', text: answer },
        })),
      })
    }
    return {
      title: catMeta.title,
      description: catMeta.description,
      keywords: catMeta.keywords,
      canonicalPath,
      ogType: 'website',
      ogImage: DEFAULT_OG_IMAGE,
      schemas,
      ssrHtml: renderSsrFallbackHtml({
        h1: catMeta.h1,
        description: `${catMeta.description} ${catMeta.buyerGuide?.intro || ''}`.trim(),
        links: matching.map((p) => ({ href: productUrlPath(p), label: p.productName })),
        faqs: catMeta.faqs || [],
      }),
    }
  }

  // 2. Individual Product Detail Pages (/product/:slugOrId)
  if (cleanPath.startsWith('/product/')) {
    const param = cleanPath.slice('/product/'.length)
    const allProducts = await fetchProductsCached()
    const product = findProductByParam(allProducts, param)
    if (product) {
      const canonicalPath = productUrlPath(product)
      const pSeo = buildProductSeo(product, canonicalPath)
      const ogImage = absoluteMediaUrl(product.main_image)
      const isPriced =
        !PRICE_ON_REQUEST_CATS.has(product.category) &&
        product.finalPrice != null &&
        product.finalPrice !== '' &&
        Number.isFinite(Number(product.finalPrice))
      const productLd = {
        '@context': 'https://schema.org',
        '@type': 'Product',
        name: product.productName,
        description: (product.description || product.specifications || pSeo.description).slice(0, 500),
        category: product.category,
        image: [ogImage],
        url: `${siteOrigin}${canonicalPath}`,
        sku: String(product._id),
        brand: { '@type': 'Brand', name: 'Ezytek Clean' },
        offers: {
          '@type': 'Offer',
          url: `${siteOrigin}${canonicalPath}`,
          priceCurrency: 'INR',
          ...(isPriced ? { price: String(Number(product.finalPrice)) } : {}),
          itemCondition: 'https://schema.org/NewCondition',
          availability: 'https://schema.org/InStock',
        },
      }
      const catUrl = categoryPath(product.category)
      const schemas = [
        ...buildBaseSchemas(),
        productLd,
        {
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${siteOrigin}/` },
            { '@type': 'ListItem', position: 2, name: 'Equipment Catalog', item: `${siteOrigin}/catalog` },
            { '@type': 'ListItem', position: 3, name: product.category, item: `${siteOrigin}${catUrl}` },
            { '@type': 'ListItem', position: 4, name: product.productName, item: `${siteOrigin}${canonicalPath}` },
          ],
        },
      ]
      const related = allProducts.filter((p) => p.category === product.category && String(p._id) !== String(product._id))
      return {
        title: pSeo.title,
        description: pSeo.description,
        keywords: pSeo.keywords,
        canonicalPath,
        ogType: 'product',
        ogImage,
        schemas,
        ssrHtml: renderSsrFallbackHtml({
          h1: product.productName,
          description: product.description || product.specifications || pSeo.description,
          specs: Array.isArray(product.technical_specification) ? product.technical_specification : [],
          links: [
            { href: catUrl, label: `All ${product.category}` },
            ...related.slice(0, 8).map((p) => ({ href: productUrlPath(p), label: p.productName })),
          ],
        }),
      }
    }
  }

  // 3. Catalog Page (/catalog or /catalog?category=...)
  if (cleanPath === '/catalog') {
    const cat = query.category ? String(query.category) : ''
    if (cat && Object.hasOwn(CATEGORY_BY_NAME, cat)) {
      const catMeta = CATEGORY_BY_NAME[cat]
      return {
        title: catMeta.title,
        description: catMeta.description,
        keywords: catMeta.keywords,
        canonicalPath: `/${catMeta.slug}`,
        ogType: 'website',
        ogImage: DEFAULT_OG_IMAGE,
        schemas: buildBaseSchemas(),
        ssrHtml: renderSsrFallbackHtml({
          h1: catMeta.h1,
          description: catMeta.description,
          links: CATEGORY_SEO_LIST.map((c) => ({ href: `/${c.slug}`, label: c.h1 })),
          faqs: catMeta.faqs || [],
        }),
      }
    }
    const allProducts = await fetchProductsCached()
    return {
      title: CATALOG_SEO.title,
      description: CATALOG_SEO.description,
      keywords: CATALOG_SEO.keywords,
      canonicalPath: '/catalog',
      ogType: 'website',
      ogImage: DEFAULT_OG_IMAGE,
      schemas: buildBaseSchemas(),
      ssrHtml: renderSsrFallbackHtml({
        h1: 'Car Washing Machines, Automatic Wash Plants & Industrial Cleaning Equipment',
        description: CATALOG_SEO.description,
        links: [
          ...CATEGORY_SEO_LIST.map((c) => ({ href: `/${c.slug}`, label: c.h1 })),
          ...allProducts.slice(0, 20).map((p) => ({ href: productUrlPath(p), label: p.productName })),
        ],
      }),
    }
  }

  // 4. Turnkey Car Washing Setup Page
  if (cleanPath === '/setup' || cleanPath === '/car-washing-setup') {
    return {
      title: SETUP_SEO.title,
      description: SETUP_SEO.description,
      keywords: SETUP_SEO.keywords,
      canonicalPath: '/setup',
      ogType: 'website',
      ogImage: `${siteOrigin}/assets/hero/wash-plant.webp`,
      schemas: buildBaseSchemas(),
      ssrHtml: renderSsrFallbackHtml({
        h1: 'Turnkey Car Washing Setup & Automatic Car Wash Plant Cost in India',
        description: SETUP_SEO.description,
        links: CATEGORY_SEO_LIST.map((c) => ({ href: `/${c.slug}`, label: c.h1 })),
      }),
    }
  }

  // 5. Work Proof Demo Videos
  if (cleanPath === '/workproof') {
    return {
      title: WORKPROOF_SEO.title,
      description: WORKPROOF_SEO.description,
      keywords: WORKPROOF_SEO.keywords,
      canonicalPath: '/workproof',
      ogType: 'website',
      ogImage: DEFAULT_OG_IMAGE,
      schemas: buildBaseSchemas(),
      ssrHtml: renderSsrFallbackHtml({
        h1: 'Automatic Car Washing Plant & Car Wash Machine Demo Videos',
        description: WORKPROOF_SEO.description,
        links: CATEGORY_SEO_LIST.slice(0, 8).map((c) => ({ href: `/${c.slug}`, label: c.h1 })),
      }),
    }
  }

  // 6. Legal & Info Pages
  if (cleanPath === '/privacy-policy') {
    return {
      title: 'Privacy Policy | Ezytek Clean Pvt. Ltd.',
      description: 'Official Privacy Policy, data retention, and account deletion procedure of Ezytek Clean Pvt. Ltd.',
      canonicalPath: '/privacy-policy',
      ogType: 'website',
      ogImage: DEFAULT_OG_IMAGE,
      schemas: buildBaseSchemas(),
      ssrHtml: '',
    }
  }
  if (cleanPath === '/terms-and-conditions') {
    return {
      title: 'Terms & Conditions | Ezytek Clean Pvt. Ltd.',
      description: 'Website and application Terms & Conditions of Ezytek Clean Pvt. Ltd.',
      canonicalPath: '/terms-and-conditions',
      ogType: 'website',
      ogImage: DEFAULT_OG_IMAGE,
      schemas: buildBaseSchemas(),
      ssrHtml: '',
    }
  }

  // 7. Homepage (default)
  if (cleanPath === '/') {
    return {
      title: HOME_SEO.title,
      description: HOME_SEO.description,
      keywords: HOME_SEO.keywords,
      canonicalPath: '/',
      ogType: 'website',
      ogImage: DEFAULT_OG_IMAGE,
      schemas: buildBaseSchemas(),
      ssrHtml: renderSsrFallbackHtml({
        h1: 'Automatic Car Washing Plants, Car Washing Machines & Industrial Cleaning Equipment',
        description: HOME_SEO.description,
        links: [
          { href: '/setup', label: 'Turnkey Car Washing Setup Guide' },
          ...CATEGORY_SEO_LIST.map((c) => ({ href: `/${c.slug}`, label: c.h1 })),
        ],
      }),
    }
  }

  return null
}

async function renderHtmlForRoute(req) {
  let html = readIndexHtml()
  if (!html) return null

  const cleanPath = req.path === '/' ? '/' : req.path.replace(/\/+$/, '')
  const isNoIndex =
    NOINDEX_PREFIXES.some(
      (prefix) =>
        cleanPath === prefix ||
        cleanPath.startsWith(prefix + '/') ||
        (prefix.endsWith('/') && cleanPath.startsWith(prefix)),
    ) ||
    Boolean(req.query.search) ||
    Number(req.query.page) > 1

  const resolved =
    cleanPath === '/quote/quotation_sends_successfully'
      ? {
          title: 'Quotation Request Received | Ezytek Clean',
          description: 'Your equipment quotation request has been submitted successfully to Ezytek Clean Pvt. Ltd.',
          canonicalPath: '/quote/quotation_sends_successfully',
          ogType: 'website',
          ogImage: DEFAULT_OG_IMAGE,
          schemas: [],
          ssrHtml: renderSsrFallbackHtml({
            h1: 'Quotation Request Received',
            description: 'Thank you! Your quotation request has been submitted successfully to Ezytek Clean Pvt. Ltd. Our sales & engineering team will contact you shortly.',
            links: [
              { href: '/track?type=quotation', label: 'Track Quotation Status' },
              { href: '/catalog', label: 'Browse Equipment Catalog' },
            ],
          }),
        }
      : isNoIndex
        ? null
        : await resolveRouteSeo(cleanPath, req.query)
  const canonicalPath = resolved?.canonicalPath
    ? resolved.canonicalPath
    : cleanPath === '/info' && req.query.topic
      ? `/info?topic=${encodeURIComponent(String(req.query.topic))}`
      : cleanPath
  const canonicalUrl = `${siteOrigin}${canonicalPath}`

  html = html.replace('<!--SEO_VERIFICATION_TAGS-->', buildVerificationTags())
  if (resolved) {
    html = html.replace(/<title>[^<]*<\/title>/, `<title>${escapeXml(resolved.title)}</title>`)
    html = html.replace(
      /<meta name="description" content="[^"]*" \/>/,
      `<meta name="description" content="${escapeAttr(resolved.description)}" />`,
    )
    if (resolved.keywords) {
      html = html.replace(
        /<meta name="keywords" content="[^"]*" \/>/,
        `<meta name="keywords" content="${escapeAttr(resolved.keywords)}" />`,
      )
    }
    html = html.replace(
      /<meta property="og:type" content="[^"]*" \/>/,
      `<meta property="og:type" content="${escapeAttr(resolved.ogType || 'website')}" />`,
    )
    html = html.replace(
      /<meta property="og:title" content="[^"]*" \/>/,
      `<meta property="og:title" content="${escapeAttr(resolved.title)}" />`,
    )
    html = html.replace(
      /<meta property="og:description" content="[^"]*" \/>/,
      `<meta property="og:description" content="${escapeAttr(resolved.description)}" />`,
    )
    html = html.replace(
      /<meta property="og:image" content="[^"]*" \/>/,
      `<meta property="og:image" content="${escapeAttr(resolved.ogImage || DEFAULT_OG_IMAGE)}" />`,
    )
    html = html.replace(
      /<meta name="twitter:title" content="[^"]*" \/>/,
      `<meta name="twitter:title" content="${escapeAttr(resolved.title)}" />`,
    )
    html = html.replace(
      /<meta name="twitter:description" content="[^"]*" \/>/,
      `<meta name="twitter:description" content="${escapeAttr(resolved.description)}" />`,
    )
    html = html.replace(
      /<meta name="twitter:image" content="[^"]*" \/>/,
      `<meta name="twitter:image" content="${escapeAttr(resolved.ogImage || DEFAULT_OG_IMAGE)}" />`,
    )
    const ldScripts = (resolved.schemas || [])
      .map((s) => `<script type="application/ld+json">${safeJsonLd(s)}</script>`)
      .join('\n    ')
    html = html.replace('<!--SEO_JSONLD-->', ldScripts)
    html = html.replace('<!--SEO_SSR_FALLBACK-->', resolved.ssrHtml || '')
  } else {
    html = html.replace('<!--SEO_JSONLD-->', '')
    html = html.replace('<!--SEO_SSR_FALLBACK-->', '')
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
    'Content-Security-Policy': "default-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'; form-action 'self'; img-src 'self' data: blob: https: http:; media-src 'self' blob: https: http:; frame-src https://www.youtube-nocookie.com https://www.youtube.com https://maps.google.com https://www.google.com",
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

app.get('/{*path}', async (req, res, next) => {
  if (!req.accepts('html')) return next()
  try {
    const html = await renderHtmlForRoute(req)
    if (!html) return res.sendFile(indexPath)
    res.set({
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-cache, no-store, must-revalidate',
    })
    return res.send(html)
  } catch {
    return res.sendFile(indexPath)
  }
})

const port = Number(process.env.PORT || 3000)
app.listen(port, () => {
  // Warm product cache in background so first SSR request is instant
  void fetchProductsCached()
  console.log('Ezytek WebReact listening on port ' + port)
})
