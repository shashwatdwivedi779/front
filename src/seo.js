import { useEffect } from 'react'
import { isPriceOnRequestCategory } from './catalog'

export const SITE_ORIGIN = 'https://ezytekglobal.com'
export const SITE_NAME = 'Ezytek Clean Pvt. Ltd.'
export const DEFAULT_OG_IMAGE = `${SITE_ORIGIN}/assets/hero/wash-systems.webp`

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
    alternateName: 'Ezytek Clean',
    url: `${SITE_ORIGIN}/`,
    logo: `${SITE_ORIGIN}/assets/brand/logo_op.webp`,
    image: DEFAULT_OG_IMAGE,
    foundingDate: '2012',
    description: 'Leading Indian manufacturer and exporter of Automatic Car Washing Plants, Touchless Car Wash Machines, High Pressure Washers, Floor Scrubbers, Vacuum Cleaners, Plunger Pumps, and Heavy Vehicle Washing Plants.',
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
    ],
    sameAs: [
      'https://ezytekglobal.com/',
      'https://ezytekclean.com/',
    ],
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

export function productSchema(product, canonicalPath, resolvedImageUrl) {
  if (!product) return null
  const url = toAbsoluteUrl(canonicalPath)
  const image = resolvedImageUrl ? toAbsoluteUrl(resolvedImageUrl) : DEFAULT_OG_IMAGE
  const isPriced = !isPriceOnRequestCategory(product.category) &&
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

const CATEGORY_SEO = {
  'Automatic Car Washer': {
    title: 'Automatic Car Wash Machine & Non-Contact Touchless Car Wash Equipment | Ezytek Clean',
    description: 'Explore Ezytek Clean Automatic Car Wash Machines, Non-Contact Car Wash Systems, and Touchless Car Wash Equipment engineered for dealerships, wash centres, and commercial fleets.',
  },
  'High Pressure Washer': {
    title: 'High Pressure Water Compressor & Industrial High Pressure Washer | Ezytek Clean',
    description: 'Heavy-duty High Pressure Water Compressors and commercial High Pressure Washers built by Ezytek Clean Pvt. Ltd. for car wash bays, workshops, and industrial cleaning.',
  },
  'Plunger Pump': {
    title: 'Industrial Triplex Plunger Pumps & Pressure Pump Assemblies | Ezytek Clean',
    description: 'Compare precision-engineered high-pressure Plunger Pumps and spare pump assemblies from Ezytek Clean for car wash plants and industrial pressure washers.',
  },
  'Dry Cleaner & Vacuum Cleaner': {
    title: 'Commercial Dry Cleaner & Industrial Vacuum Cleaner | Ezytek Clean',
    description: 'High-suction commercial wet & dry Vacuum Cleaners and interior Dry Cleaning equipment for automotive detailing studios, workshops, and industrial facilities.',
  },
  'Underbody & Top Wash Cleaner': {
    title: 'Automatic Underbody & Top Wash Cleaner Systems | Ezytek Clean',
    description: 'Automated Underbody Chassis Wash and Top Wash Cleaners by Ezytek Clean for thorough mud, salt, and grime removal in service bays and wash centres.',
  },
  'Heavy Vehicle Washing Plant': {
    title: 'Heavy Vehicle, Bus, Truck & Train Washing Plants | Ezytek Clean',
    description: 'Turnkey Heavy Vehicle Washing Plants and automated gantry systems for buses, trucks, transport depots, and railway operations across India and global markets.',
  },
  'Steam Cleaner': {
    title: 'Commercial Steam Cleaner Machines for Car Detailing & Sanitation | Ezytek Clean',
    description: 'Water-saving commercial Steam Cleaners for vehicle interior detailing, engine bay degreasing, and industrial surface sanitation by Ezytek Clean.',
  },
  'ABC Setup': {
    title: 'Complete Car Wash & Workshop ABC Setup Solutions | Ezytek Clean',
    description: 'End-to-end car wash bay and workshop ABC Setup packages with installation guidance and after-sales support from Ezytek Clean Pvt. Ltd.',
  },
  Accessories: {
    title: 'Car Wash Equipment Accessories, Nozzles & Spare Parts | Ezytek Clean',
    description: 'Genuine foam lances, hoses, high-pressure spray guns, nozzles, and replacement accessories for Ezytek Clean washing machines and plants.',
  },
  'Sweeper & Scrubber': {
    title: 'Industrial Floor Sweeper & Scrubber Dryer Machines | Ezytek Clean',
    description: 'Walk-behind and ride-on industrial Sweepers and Floor Scrubbers engineered for warehouses, factories, malls, and commercial facilities by Ezytek Clean.',
  },
  'Consumable Items': {
    title: 'Car Wash Consumable Items, Cleaning Chemicals & Supplies | Ezytek Clean',
    description: 'Professional car wash shampoos, snow foam, degreasers, microfiber cloths, and cleaning consumable items supplied by Ezytek Clean Pvt. Ltd.',
  },
  Other: {
    title: 'Specialised Industrial Cleaning Equipment & Other Products | Ezytek Clean',
    description: 'Explore specialised cleaning tools, workshop utilities, and additional industrial equipment from Ezytek Clean Pvt. Ltd.',
  },
}

export function getCategorySeo(category) {
  if (category && Object.hasOwn(CATEGORY_SEO, category)) {
    return CATEGORY_SEO[category]
  }
  return {
    title: 'Industrial Cleaning & Car Wash Equipment Catalog | Ezytek Clean',
    description: 'Browse Ezytek Clean’s complete catalog of Automatic Car Wash Machines, Non-Contact Touchless Washers, High Pressure Water Compressors, Vacuum Cleaners, and Heavy Vehicle Washing Plants.',
  }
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
  canonical = '/',
  image = DEFAULT_OG_IMAGE,
  imageAlt = 'Ezytek Clean industrial cleaning and automatic car wash equipment',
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

    const baseSchemas = noIndex ? [] : [organizationSchema(), websiteSchema()]
    const parsedExtra = JSON.parse(serializedSchemas)
    setJsonLd([...baseSchemas, ...(Array.isArray(parsedExtra) ? parsedExtra : [parsedExtra])])
  }, [title, description, canonical, image, imageAlt, type, noIndex, serializedSchemas])
}
