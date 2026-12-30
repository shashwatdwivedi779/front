import { useEffect } from 'react'
import { isPriceOnRequestCategory, productSlugPath } from './catalog'
import {
  buildProductSeo,
  categoryPath,
  DEFAULT_OG_IMAGE,
  getCategorySeo,
  SITE_NAME,
  SITE_ORIGIN,
} from './seoCatalog'

export { buildProductSeo, categoryPath, DEFAULT_OG_IMAGE, getCategorySeo, SITE_NAME, SITE_ORIGIN }

export function toAbsoluteUrl(pathOrUrl) {
  if (!pathOrUrl || typeof pathOrUrl !== 'string') return `${SITE_ORIGIN}/`
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl
  const normalized = pathOrUrl.startsWith('/') ? pathOrUrl : `/${pathOrUrl}`
  return `${SITE_ORIGIN}${normalized}`
}

export function organizationSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': `${SITE_ORIGIN}/#organization`,
    name: SITE_NAME,
    alternateName: ['Ezytek', 'Ezytek Clean', 'Ezytekclean', 'Ezytek India', 'Ezytek Clean Pvt Ltd'],
    url: `${SITE_ORIGIN}/`,
    logo: `${SITE_ORIGIN}/assets/brand/logo_op.webp`,
    image: DEFAULT_OG_IMAGE,
    foundingDate: '2012',
    description:
      'Indian manufacturer and global supplier of Automatic Car Washing Plants, Commercial Car Washing Machines, Turnkey Car Washing Setups, Steam Car Washers, High Pressure Washers, Industrial Vacuum Cleaners, Hydraulic Car Washing Lifts, Bus & Train Washing Plants, Floor Scrubbers, and Car Wash Cleaning Products.',
    knowsAbout: [
      'Automatic Car Washing Plant',
      'Automatic Car Washing Machine',
      'Car Washing Machine',
      'Car Washing Setup',
      'Touchless Car Wash Machine',
      'Automatic Brush Car Wash Plant',
      'Automatic Bike Wash Plant',
      'High Pressure Car Washing Machine',
      'Industrial Pressure Washer',
      'Triplex Plunger Pump',
      'Steam Car Washer',
      'Industrial Steam Cleaner',
      'Industrial Vacuum Cleaner',
      'Car Dry Cleaning Machine',
      'Underbody Car Washer',
      'Hydraulic Car Washing Lift',
      'Bus Washing Plant',
      'Truck Washing Plant',
      'Railway Coach Washing Equipment',
      'ABC Workshop Setup',
      'Industrial Floor Scrubber',
      'Floor Sweeper Machine',
      'Car Wash Consumables & Cleaning Products',
    ],
    email: 'info@ezytekclean.com',
    telephone: '+91-9217175025',
    address: {
      '@type': 'PostalAddress',
      streetAddress: '27, 28, 29/39, Amrit Steel Compound, South Side G.T. Road Industrial Area',
      addressLocality: 'Ghaziabad',
      addressRegion: 'Uttar Pradesh',
      postalCode: '201001',
      addressCountry: 'IN',
    },
    contactPoint: [
      {
        '@type': 'ContactPoint',
        telephone: '+91-9217175025',
        contactType: 'sales',
        areaServed: ['IN', 'Worldwide'],
        availableLanguage: ['en', 'hi'],
      },
      {
        '@type': 'ContactPoint',
        telephone: '+91-9217177088',
        contactType: 'sales',
        areaServed: ['IN', 'Worldwide'],
        availableLanguage: ['en', 'hi'],
      },
      {
        '@type': 'ContactPoint',
        telephone: '+91-9971963168',
        email: 'info@ezytekclean.com',
        contactType: 'customer support',
        areaServed: ['IN', 'Worldwide'],
        availableLanguage: ['en', 'hi'],
      },
      {
        '@type': 'ContactPoint',
        telephone: '+91-9971944328',
        email: 'service@ezytekclean.com',
        contactType: 'technical support',
        areaServed: ['IN', 'Worldwide'],
        availableLanguage: ['en', 'hi'],
      },
      {
        '@type': 'ContactPoint',
        telephone: '+91-9205989864',
        email: 'service@ezytekclean.com',
        contactType: 'repairs',
        areaServed: ['IN', 'Worldwide'],
        availableLanguage: ['en', 'hi'],
      },
    ],
    sameAs: [
      'https://ezytekglobal.com/',
      'https://ezytekclean.com/',
      'https://ezytek.in/',
      'https://ezytek.co/',
      'https://www.facebook.com/ezytekclean/',
      'https://www.instagram.com/ezytekclean.in/',
      'https://x.com/EzytekClean',
      'https://www.youtube.com/@EZYTEKCLEANPVTLTD',
    ],
  }
}

export function localBusinessSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    '@id': `${SITE_ORIGIN}/#localbusiness`,
    name: SITE_NAME,
    url: `${SITE_ORIGIN}/`,
    image: DEFAULT_OG_IMAGE,
    logo: `${SITE_ORIGIN}/assets/brand/logo_op.webp`,
    telephone: '+91-9217175025',
    email: 'info@ezytekclean.com',
    priceRange: '₹₹–₹₹₹',
    address: {
      '@type': 'PostalAddress',
      streetAddress: '27, 28, 29/39, Amrit Steel Compound, South Side G.T. Road Industrial Area',
      addressLocality: 'Ghaziabad',
      addressRegion: 'Uttar Pradesh',
      postalCode: '201001',
      addressCountry: 'IN',
    },
    geo: {
      '@type': 'GeoCoordinates',
      latitude: 28.6415,
      longitude: 77.4192,
    },
    openingHoursSpecification: [
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
        opens: '09:00',
        closes: '21:00',
      },
    ],
    areaServed: ['IN', 'Worldwide'],
    parentOrganization: { '@id': `${SITE_ORIGIN}/#organization` },
  }
}

export function websiteSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${SITE_ORIGIN}/#website`,
    name: SITE_NAME,
    url: `${SITE_ORIGIN}/`,
    publisher: { '@id': `${SITE_ORIGIN}/#organization` },
    inLanguage: 'en-IN',
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: `${SITE_ORIGIN}/catalog?search={search_term_string}`,
      },
      'query-input': 'required name=search_term_string',
    },
  }
}

export function breadcrumbSchema(items) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: toAbsoluteUrl(item.path),
    })),
  }
}

export function faqSchema(items) {
  if (!Array.isArray(items) || !items.length) return null
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map(({ question, answer }) => ({
      '@type': 'Question',
      name: question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: answer,
      },
    })),
  }
}

export function collectionPageSchema(meta, canonicalPath, products = []) {
  const url = toAbsoluteUrl(canonicalPath)
  return {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: meta.h1 || meta.title,
    description: meta.description,
    url,
    isPartOf: { '@id': `${SITE_ORIGIN}/#website` },
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: products.length,
      itemListElement: products.slice(0, 24).map((product, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: product.productName,
        url: toAbsoluteUrl(productSlugPath(product)),
      })),
    },
  }
}

export function productSchema(product, canonicalPath, resolvedImageUrl) {
  if (!product) return null
  const url = toAbsoluteUrl(canonicalPath)
  const image = resolvedImageUrl ? toAbsoluteUrl(resolvedImageUrl) : DEFAULT_OG_IMAGE
  const isPriced =
    !isPriceOnRequestCategory(product.category) &&
    product.finalPrice != null &&
    product.finalPrice !== '' &&
    Number.isFinite(Number(product.finalPrice))

  const schema = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.productName,
    description: (product.description || product.specifications || `${product.productName} by ${SITE_NAME}`).slice(0, 500),
    category: product.category,
    image: [image],
    url,
    sku: product._id,
    mpn: product._id,
    brand: {
      '@type': 'Brand',
      name: 'Ezytek Clean',
    },
    manufacturer: { '@id': `${SITE_ORIGIN}/#organization` },
  }

  if (isPriced) {
    schema.offers = {
      '@type': 'Offer',
      url,
      priceCurrency: 'INR',
      price: String(Number(product.finalPrice)),
      itemCondition: 'https://schema.org/NewCondition',
      availability: 'https://schema.org/InStock',
      seller: { '@id': `${SITE_ORIGIN}/#organization` },
    }
  } else {
    schema.offers = {
      '@type': 'Offer',
      url,
      priceCurrency: 'INR',
      itemCondition: 'https://schema.org/NewCondition',
      availability: 'https://schema.org/InStock',
      seller: { '@id': `${SITE_ORIGIN}/#organization` },
    }
  }

  if (Array.isArray(product.technical_specification) && product.technical_specification.length > 0) {
    schema.additionalProperty = product.technical_specification
      .filter((item) => item?.key && item?.value)
      .slice(0, 20)
      .map((item) => ({
        '@type': 'PropertyValue',
        name: String(item.key),
        value: String(item.value),
      }))
  }

  return schema
}

export function videoSchemasForProduct(product, productVideos = []) {
  if (!product || !Array.isArray(productVideos) || !productVideos.length) return []
  return productVideos.slice(0, 4).map((video, index) => ({
    '@context': 'https://schema.org',
    '@type': 'VideoObject',
    name: productVideos.length > 1 ? `${product.productName} — Demo Video ${index + 1}` : `${product.productName} — Working Demonstration`,
    description: video.description || `${product.productName} (${product.category}) live working demonstration by ${SITE_NAME}.`,
    thumbnailUrl: `https://img.youtube.com/vi/${video.youtubeId}/hqdefault.jpg`,
    embedUrl: `https://www.youtube-nocookie.com/embed/${video.youtubeId}`,
    contentUrl: `https://www.youtube.com/watch?v=${video.youtubeId}`,
    uploadDate: (product.updatedAt || product.createdAt || '2026-01-01T00:00:00Z').slice(0, 10),
    publisher: { '@id': `${SITE_ORIGIN}/#organization` },
  }))
}

function upsertMeta(attr, name, content) {
  if (!content) return
  let tag = document.head.querySelector(`meta[${attr}="${name}"]`)
  if (!tag) {
    tag = document.createElement('meta')
    tag.setAttribute(attr, name)
    document.head.appendChild(tag)
  }
  tag.setAttribute('content', content)
}

function upsertLink(rel, href, extra = {}) {
  const selectorParts = [`link[rel="${rel}"]`]
  for (const [key, val] of Object.entries(extra)) {
    selectorParts.push(`[${key}="${val}"]`)
  }
  let tag = document.head.querySelector(selectorParts.join(''))
  if (!tag) {
    tag = document.createElement('link')
    tag.setAttribute('rel', rel)
    for (const [key, val] of Object.entries(extra)) {
      tag.setAttribute(key, val)
    }
    document.head.appendChild(tag)
  }
  tag.setAttribute('href', href)
}

function setJsonLd(schemas) {
  const existing = document.head.querySelectorAll('script[data-seo-jsonld="true"]')
  existing.forEach((node) => node.remove())

  const list = (Array.isArray(schemas) ? schemas : [schemas]).filter(Boolean)
  for (const schema of list) {
    const script = document.createElement('script')
    script.type = 'application/ld+json'
    script.dataset.seoJsonld = 'true'
    script.textContent = JSON.stringify(schema)
    document.head.appendChild(script)
  }
}

export function useSeo({
  title,
  description,
  keywords = '',
  canonical = '/',
  image = DEFAULT_OG_IMAGE,
  imageAlt = 'Automatic car washing plant and industrial cleaning equipment by Ezytek Clean',
  type = 'website',
  noIndex = false,
  jsonLd = [],
}) {
  const serializedSchemas = JSON.stringify(jsonLd)

  useEffect(() => {
    const canonicalUrl = toAbsoluteUrl(canonical)
    const ogImage = toAbsoluteUrl(image)
    const robotsValue = noIndex
      ? 'noindex, nofollow'
      : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'

    if (title) document.title = title
    upsertMeta('name', 'description', description)
    if (keywords) upsertMeta('name', 'keywords', keywords)
    upsertMeta('name', 'robots', robotsValue)

    upsertMeta('property', 'og:type', type)
    upsertMeta('property', 'og:site_name', SITE_NAME)
    upsertMeta('property', 'og:title', title)
    upsertMeta('property', 'og:description', description)
    upsertMeta('property', 'og:url', canonicalUrl)
    upsertMeta('property', 'og:image', ogImage)
    upsertMeta('property', 'og:image:alt', imageAlt)
    upsertMeta('property', 'og:locale', 'en_IN')

    upsertMeta('name', 'twitter:card', 'summary_large_image')
    upsertMeta('name', 'twitter:title', title)
    upsertMeta('name', 'twitter:description', description)
    upsertMeta('name', 'twitter:image', ogImage)

    upsertLink('canonical', canonicalUrl)

    const existingAlternates = document.head.querySelectorAll('link[rel="alternate"][hreflang]')
    existingAlternates.forEach((node) => node.remove())
    if (!noIndex) {
      upsertLink('alternate', canonicalUrl, { hreflang: 'en-IN' })
      upsertLink('alternate', canonicalUrl, { hreflang: 'en' })
      upsertLink('alternate', canonicalUrl, { hreflang: 'x-default' })
    }

    const baseSchemas = noIndex ? [] : [organizationSchema(), localBusinessSchema(), websiteSchema()]
    const parsedExtra = JSON.parse(serializedSchemas)
    setJsonLd([...baseSchemas, ...(Array.isArray(parsedExtra) ? parsedExtra : [parsedExtra])])
  }, [title, description, keywords, canonical, image, imageAlt, type, noIndex, serializedSchemas])
}
