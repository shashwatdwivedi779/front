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
    alternateName: ['Ezytek', 'Ezytek Clean', 'Ezytekclean', 'Ezytek India', 'Ezytek Clean Pvt Ltd'],
    url: `${SITE_ORIGIN}/`,
    logo: `${SITE_ORIGIN}/assets/brand/logo_op.webp`,
    image: DEFAULT_OG_IMAGE,
    foundingDate: '2012',
    description: 'Ezytek Clean Pvt. Ltd. (Ezytek India) is a leading Car Washing Machine Manufacturer, Automatic Car Wash Plant Manufacturer, and Industrial Cleaning Equipment Supplier in India offering Automatic Car Washers, High Pressure Washers, Truck & Bus Washing Plants, Industrial Vacuum Cleaners, Floor Scrubbers, Triplex Plunger Pumps, and Car Wash Consumables.',
    knowsAbout: [
      'Automatic Car Washer',
      'Automatic Car Washing Machine',
      'Automatic Car Wash Plant Manufacturer',
      'High Pressure Washer Manufacturer',
      'Industrial Pressure Washer',
      'Triplex Plunger Pump',
      'Industrial Vacuum Cleaner Supplier',
      'Underbody Car Washer',
      'Heavy Vehicle Washing Plant Manufacturer',
      'Truck Washing Plant',
      'Bus Washing Plant',
      'Railway Coach Washing Equipment',
      'Industrial Steam Cleaner',
      'ABC Washing Setup',
      'Industrial Floor Scrubber',
      'Floor Sweeper Machine',
      'Car Wash Consumables',
      'Commercial Vehicle Washing Solution',
      'Industrial Floor Cleaning Solutions',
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
    title: 'Automatic Car Washer & Automatic Car Washing Machine Manufacturer | Ezytek Clean India',
    description: 'Ezytek Clean Pvt. Ltd. — Leading Automatic Car Wash Plant Manufacturer in India. Explore Touch-Free & Brush Automatic Car Washers and Automatic Car Washing Solutions for dealerships, wash centres, and commercial fleets.',
  },
  'High Pressure Washer': {
    title: 'High Pressure Washer & Industrial Pressure Washer Manufacturer | Ezytek Clean India',
    description: 'Heavy-duty High Pressure Washers and Industrial Pressure Washers from Ezytek Clean, a trusted High Pressure Washer Manufacturer in India for workshops, car wash bays, and factory cleaning.',
  },
  'Plunger Pump': {
    title: 'High Pressure Plunger Pump & Triplex Plunger Pump Manufacturer | Ezytek Clean',
    description: 'Precision-engineered High Pressure Plunger Pumps and Triplex Plunger Pumps by Ezytek Clean Pvt. Ltd. for industrial pressure washers, car washing plants, and commercial cleaning machines.',
  },
  'Dry Cleaner & Vacuum Cleaner': {
    title: 'Industrial Vacuum Cleaner & Car Vacuum Cleaner Supplier India | Ezytek Clean',
    description: 'High-suction Industrial Vacuum Cleaners, wet & dry Car Vacuum Cleaners, and upholstery dry cleaners from Ezytek Clean — trusted Industrial Vacuum Cleaner Supplier in India.',
  },
  'Underbody & Top Wash Cleaner': {
    title: 'Underbody Car Washer & Top Wash System Manufacturer | Ezytek Clean India',
    description: 'Automated Underbody Car Washers, chassis wash lances, and Top Wash Systems engineered by Ezytek Clean for thorough mud, salt, and grime removal in service centres and wash bays.',
  },
  'Heavy Vehicle Washing Plant': {
    title: 'Truck Washing Plant, Bus Washing Plant & Heavy Vehicle Washing Plant Manufacturer | Ezytek Clean',
    description: 'Turnkey Heavy Vehicle Washing Plant Manufacturer in India. Automated Bus Washing Plants, Truck Washing Plants, Commercial Vehicle Washing Solutions, and Railway Coach Washing Equipment by Ezytek Clean.',
  },
  'Steam Cleaner': {
    title: 'Industrial Steam Cleaner & Car Steam Cleaner Machines | Ezytek Clean India',
    description: 'Water-saving Industrial Steam Cleaners and Car Steam Cleaners by Ezytek Clean for vehicle interior detailing, engine degreasing, and commercial surface sanitation.',
  },
  'ABC Setup': {
    title: 'ABC Washing Setup & Complete Car Wash Equipment Supplier India | Ezytek Clean',
    description: 'Turnkey ABC Washing Setup packages including wheel alignment, tyre changer, nitrogen inflator, air compressor, and washing bays from Ezytek Clean Pvt. Ltd.',
  },
  Accessories: {
    title: 'Car Wash Accessories & Pressure Washer Accessories | Ezytek Clean India',
    description: 'Genuine Car Wash Accessories and Pressure Washer Accessories — foam lances, high-pressure hoses, spray guns, nozzles, and spare parts by Ezytek Clean.',
  },
  'Sweeper & Scrubber': {
    title: 'Industrial Floor Scrubber & Floor Sweeper Machine | Ezytek Clean India',
    description: 'Walk-behind and ride-on Industrial Floor Scrubbers, Floor Sweeper Machines, and Industrial Floor Cleaning Solutions for factories, warehouses, and malls by Ezytek Clean.',
  },
  'Consumable Items': {
    title: 'Car Wash Consumables & Cleaning Chemicals Supplier | Ezytek Clean India',
    description: 'Professional Car Wash Consumables, snow foam shampoos, degreasers, microfiber cloths, and Cleaning Chemicals supplied by Ezytek Clean Pvt. Ltd.',
  },
  Other: {
    title: 'Industrial Cleaning Machines & Ezytek Cleaning Products | Ezytek Clean India',
    description: 'Explore specialised Industrial Cleaning Machines, workshop utilities, and Ezytek Cleaning Products manufactured and supplied across India by Ezytek Clean Pvt. Ltd.',
  },
}

export function getCategorySeo(category) {
  if (category && Object.hasOwn(CATEGORY_SEO, category)) {
    return CATEGORY_SEO[category]
  }
  return {
    title: 'Ezytek Products | Industrial Cleaning Equipment & Car Wash Equipment Catalog India',
    description: 'Browse Ezytek Clean’s complete catalog of Automatic Car Washers, High Pressure Washers, Triplex Plunger Pumps, Industrial Vacuum Cleaners, Bus & Truck Washing Plants, Floor Scrubbers, and Car Wash Consumables.',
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
