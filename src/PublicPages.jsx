import { useEffect, useMemo, useRef, useState } from 'react'
import { preload } from 'react-dom'
import {
  ArrowLeft, ArrowRight, Award, Building2, Car, CheckCircle2, ChevronLeft, ChevronRight,
  Cpu, Factory, Globe, Headphones, Heart, Mail, MapPin, Package, PackageSearch, Pause, Phone,
  Play, Quote, Search, Shield, ShieldCheck, SlidersHorizontal, Star, Train, Truck, Video, Wrench,
} from 'lucide-react'
import { Link, Navigate, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { api, assetUrl } from './api'
import { formatQuotationId, getUserPermissions, isObjectId, isPriceOnRequestCategory, PRODUCT_CATEGORIES, productSlugPath, SALES_PHONES, slugifyProduct, whatsappUrl } from './catalog'
import {
  applyNewYearDiscount,
  isNewYearAutoWasher,
  NEW_YEAR_AUTO_WASHER_DISCOUNT,
  NEW_YEAR_THEME_ENABLED,
  NEW_YEAR_YEAR,
  NewYearCategoryPill,
  NewYearDetailCallout,
  NewYearOfferBanner,
  NewYearPriceNote,
} from './newYear'
import { useAuth, useToast } from './context'
import {
  breadcrumbSchema,
  buildProductSeo,
  collectionPageSchema,
  faqSchema,
  getCategorySeo,
  productSchema,
  useSeo,
  videoSchemasForProduct,
} from './seo'
import { CATEGORY_SEO_LIST, categoryPath, HOME_SEO, WORKPROOF_SEO } from './seoCatalog'
import { useRequest } from './useRequest'
import './public.css'

const placeholder = '/assets/placeholders/product-placeholder.svg'
const productPath = (productOrId) => productSlugPath(productOrId)
const quotePath = (id) => '/quote/' + encodeURIComponent(id)
const catalogPath = (category) => categoryPath(category)
const adminProductPath = (id) => '/admin/product?id=' + encodeURIComponent(id)
const automaticWasher = PRODUCT_CATEGORIES[0]
const money = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 })
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const phonePattern = /^\+?[0-9\s()-]{7,20}$/

function priced(product) {
  return !isPriceOnRequestCategory(product.category) && product.finalPrice != null &&
    product.finalPrice !== '' && Number.isFinite(Number(product.finalPrice))
}

function priceFor(product) {
  return priced(product) ? money.format(Number(product.finalPrice)) : 'Price on request'
}

function discountFor(product) {
  const base = priced(product) && Number(product.discount) > 0 ? Number(product.discount) : 0
  return applyNewYearDiscount(product, base)
}

function RequestState({ request, label = 'Loading…', skeleton = null }) {
  if (request.loading) {
    if (skeleton) return <div role="status" aria-label={label}>{skeleton}</div>
    return <p className="public-state" role="status"><span className="spinner" />{label}</p>
  }
  if (request.error) {
    return <div className="public-state" role="alert">
      <p>{request.error.message || 'Could not load this page.'}</p>
      <button className="btn btn-secondary" onClick={request.retry}>Try again</button>
    </div>
  }
  return null
}

function ProductGridSkeleton({ count = 8, strip = false }) {
  return (
    <div className={strip ? 'public-products public-product-strip' : 'public-products'} aria-hidden="true">
      {Array.from({ length: count }, (_, idx) => (
        <div className="public-product skel-card" key={idx}>
          <div className="public-product-image skel-box" />
          <div className="public-product-body skel-body">
            {!strip && <span className="skel-line skel-w-40 skel-h-10" />}
            <span className="skel-line skel-w-85 skel-h-16" />
            <span className="skel-line skel-w-60 skel-h-14" />
            <span className="skel-line skel-w-100 skel-h-34 skel-btn" />
          </div>
        </div>
      ))}
    </div>
  )
}

function HomeCatalogSkeleton() {
  return (
    <div className="skel-home-groups" aria-hidden="true">
      {[0, 1].map((group) => (
        <div className="public-home-group" key={group}>
          <div className="public-group-header">
            <div className="public-group-title">
              <span className="skel-line skel-w-180 skel-h-22" />
              <span className="skel-line skel-w-60 skel-h-20 skel-pill" />
            </div>
            <span className="skel-line skel-w-80 skel-h-16" />
          </div>
          <ProductGridSkeleton count={5} strip />
        </div>
      ))}
    </div>
  )
}

function ProductDetailSkeleton() {
  return (
    <div className="public-detail-sections" aria-hidden="true">
      <div className="public-detail-heading">
        <span className="skel-line skel-w-140 skel-h-24 skel-pill" />
        <span className="skel-line skel-w-60 skel-h-30" />
      </div>
      <div className="public-product-detail">
        <div className="public-detail-column">
          <div className="public-panel skel-detail-box">
            <span className="skel-line skel-w-80 skel-h-18" />
            <div className="skel-box skel-detail-img" />
            <div className="skel-thumbs">
              {[0, 1, 2].map((idx) => <span className="skel-box skel-thumb" key={idx} />)}
            </div>
          </div>
        </div>
        <div className="public-detail-column">
          <div className="public-panel skel-detail-box">
            <span className="skel-line skel-w-120 skel-h-18" />
            <span className="skel-line skel-w-100 skel-h-14" />
            <span className="skel-line skel-w-95 skel-h-14" />
            <span className="skel-line skel-w-75 skel-h-14" />
            <span className="skel-line skel-w-45 skel-h-26 skel-mt" />
            <div className="skel-actions">
              <span className="skel-line skel-w-180 skel-h-42 skel-btn" />
              <span className="skel-line skel-w-140 skel-h-42 skel-btn" />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function WorkProofSkeleton() {
  return (
    <div className="public-videos" aria-hidden="true">
      {Array.from({ length: 6 }, (_, idx) => (
        <div className="public-video skel-card" key={idx}>
          <div className="public-video-preview skel-box" />
          <div className="public-video-copy skel-body">
            <span className="skel-line skel-w-80 skel-h-16" />
            <span className="skel-line skel-w-95 skel-h-12" />
            <span className="skel-line skel-w-60 skel-h-12" />
          </div>
        </div>
      ))}
    </div>
  )
}

function Empty({ title, children }) {
  return <div className="public-state public-empty">
    <PackageSearch aria-hidden="true" />
    <h2>{title}</h2>
    {children}
  </div>
}

function WebProductImage({ source, alt, priority = false }) {
  const [brokenSource, setBrokenSource] = useState(null)
  const url = source ? assetUrl(source) : ''
  return <img src={url && url !== brokenSource ? url : placeholder} alt={alt}
    loading={priority ? 'eager' : 'lazy'} decoding={priority ? 'sync' : 'async'}
    onError={() => { if (url && url !== brokenSource) setBrokenSource(url) }} />
}

function useShortlist({ list = false } = {}) {
  const { user, status } = useAuth()
  const toast = useToast()
  const master = user?.role === 'Admin' && !user._id && !user.id
  const key = master ? 'ezytek-web-saved-' + encodeURIComponent((user.email || '').trim().toLowerCase()) : null
  const [local, setLocal] = useState({ key: null, ids: [] })
  const [busy, setBusy] = useState(false)
  const mutating = useRef(false)
  const request = useRequest(user && !master ? '/user/card' : key && list ? '/products?category=All' : null)
  useEffect(() => {
    if (!key) return
    try {
      const ids = JSON.parse(localStorage.getItem(key) || '[]')
      setLocal({ key, ids: Array.isArray(ids) ? ids.filter((id) => typeof id === 'string') : [] })
    } catch {
      setLocal({ key, ids: [] })
    }
  }, [key])

  const ids = local.key === key ? local.ids : []
  const products = request.data?.data || []
  const isSaved = (id) => master ? ids.includes(id) : products.some((product) => product._id === id)
  const loading = status === 'loading' || request.loading || Boolean(key && local.key !== key)

  async function toggle(product) {
    const id = product._id
    if (!user || loading || mutating.current) return
    const saved = isSaved(id)
    mutating.current = true
    setBusy(true)
    try {
      if (master) {
        const next = saved ? ids.filter((entry) => entry !== id) : [...ids, id]
        localStorage.setItem(key, JSON.stringify(next))
        setLocal({ key, ids: next })
      } else {
        const encoded = encodeURIComponent(id)
        await api(saved ? '/user/cart/' + encoded : '/user/card/' + encoded, { method: saved ? 'DELETE' : 'POST' })
        request.retry()
      }
      toast(saved ? 'Removed from your shortlist.' : 'Equipment saved to your shortlist.')
    } catch (error) {
      toast(error.message || 'Could not update saved equipment.', 'error')
    } finally {
      mutating.current = false
      setBusy(false)
    }
  }

  const savedProducts = master ? products.filter((product) => ids.includes(product._id)) : products
  return { user, request, loading, busy, isSaved, toggle, products: savedProducts }
}

function SaveButton({ product, shortlist, detail = false }) {
  const { pathname, search } = useLocation()
  const saved = shortlist.isSaved(product._id)
  const label = shortlist.request.error ? 'Retry loading shortlist' : (saved ? 'Remove from shortlist: ' : 'Save equipment: ') + product.productName
  const content = <><Heart size={detail ? 17 : 15} fill={saved ? 'currentColor' : 'none'} aria-hidden="true" />{detail && (shortlist.request.error ? 'Retry shortlist' : saved ? 'Saved to shortlist' : 'Save equipment')}</>
  const className = detail ? 'btn btn-secondary public-save-detail' : 'public-save-button'
  if (!shortlist.user && !shortlist.loading) {
    return <Link className={className} aria-label={label} title={label} to="/login" state={{ from: pathname + search }}>{content}</Link>
  }
  return <button type="button" className={className} aria-label={label} title={label} aria-pressed={saved}
    disabled={shortlist.loading || shortlist.busy} onClick={() => shortlist.request.error ? shortlist.request.retry() : shortlist.toggle(product)}>{content}</button>
}

function ProductGrid({ products, shortlist, compact = false }) {
  return <div className={compact ? 'public-products public-product-strip' : 'public-products'}>
    {products.map((product, index) => {
      const discount = discountFor(product)
      const nyOffer = isNewYearAutoWasher(product)
      return <article className={'public-product' + (nyOffer ? ' is-ny-offer' : '')} key={product._id} style={{ '--stagger': index }}>
        <Link className="public-product-image" to={productPath(product)} tabIndex={-1} aria-hidden="true">
          <WebProductImage source={product.main_image} alt="" />
        </Link>
        {discount > 0 && (
          <span className={'public-discount' + (nyOffer ? ' is-ny-discount' : '')}>
            {nyOffer ? `✨ Up to ${discount}% NY ${NEW_YEAR_YEAR} Off` : `${discount}% off`}
          </span>
        )}
        <SaveButton product={product} shortlist={shortlist} />
        <div className="public-product-body">
          {!compact && <span className="public-product-category">{product.category}</span>}
          <h3 className="public-product-title">{product.productName}</h3>
          <p className="public-price">{priceFor(product)}{discount > 0 && !nyOffer && product.price != null && <del>{money.format(Number(product.price))}</del>}</p>
          <NewYearPriceNote product={product} />
          <Link className="btn btn-primary public-card-cta" to={productPath(product)} aria-label={'View details for ' + product.productName}>
            View details <ArrowRight size={14} aria-hidden="true" />
          </Link>
        </div>
      </article>
    })}
  </div>
}

const pageSize = 12

export function CatalogPage({ presetCategory = null } = {}) {
  const [params, setParams] = useSearchParams()
  const navigate = useNavigate()
  const category = presetCategory || params.get('category') || 'All'
  const query = params.get('search') || ''
  // Always fetch once via shared cached '/products?category=All' and filter client-side for instant category switching
  const request = useRequest('/products?category=All')
  const shortlist = useShortlist()
  const normalized = query.toLowerCase()
  const matches = useMemo(() => {
    const allProducts = Array.isArray(request.data?.data) ? request.data.data : []
    const categoryFiltered = category === 'All'
      ? [...allProducts].sort((a, b) => {
          const indexA = PRODUCT_CATEGORIES.indexOf(a.category)
          const indexB = PRODUCT_CATEGORIES.indexOf(b.category)
          const rankA = indexA === -1 ? PRODUCT_CATEGORIES.length : indexA
          const rankB = indexB === -1 ? PRODUCT_CATEGORIES.length : indexB
          return rankA - rankB
        })
      : allProducts.filter((product) => product.category === category)
    return categoryFiltered.filter((product) => !normalized ||
      [product.productName, product.category, product.description].some((value) => typeof value === 'string' && value.toLowerCase().includes(normalized)))
  }, [request.data, category, normalized])
  const pages = Math.max(1, Math.ceil(matches.length / pageSize))
  const activePage = Math.min(pages, Math.max(1, Math.floor(Number(params.get('page')) || 1)))
  const products = matches.slice((activePage - 1) * pageSize, activePage * pageSize)
  const options = [...new Set(['All', ...PRODUCT_CATEGORIES, category])]
  const seoMeta = getCategorySeo(category === 'All' ? null : category)
  const canonicalUrl = category === 'All' ? '/catalog' : catalogPath(category)

  useSeo({
    title: seoMeta.title,
    description: seoMeta.description,
    keywords: seoMeta.keywords,
    canonical: canonicalUrl,
    noIndex: Boolean(query) || activePage > 1,
    jsonLd: [
      breadcrumbSchema(
        category === 'All'
          ? [{ name: 'Home', path: '/' }, { name: 'Equipment Catalog', path: '/catalog' }]
          : [{ name: 'Home', path: '/' }, { name: 'Equipment Catalog', path: '/catalog' }, { name: category, path: canonicalUrl }],
      ),
      collectionPageSchema(seoMeta, canonicalUrl, matches),
      faqSchema(seoMeta.faqs),
    ].filter(Boolean),
  })

  function update(nextCategory, nextQuery, page = 1) {
    const targetPath = nextCategory === 'All' ? '/catalog' : catalogPath(nextCategory)
    const next = new URLSearchParams()
    if (nextQuery) next.set('search', nextQuery)
    if (page > 1) next.set('page', String(page))
    const qs = next.toString()
    if (presetCategory || targetPath !== '/catalog') {
      navigate(qs ? `${targetPath}?${qs}` : targetPath)
      return
    }
    setParams(next)
  }

  function submitSearch(event) {
    event.preventDefault()
    const search = new FormData(event.currentTarget).get('search').trim()
    update(category, search)
  }

  return <section className="container public-page">
    <nav className="public-breadcrumb" aria-label="Breadcrumb">
      <Link to="/">Home</Link>
      <span aria-hidden="true">/</span>
      {category === 'All' ? (
        <span aria-current="page">Equipment Catalog</span>
      ) : (
        <>
          <Link to="/catalog">Catalog</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">{category}</span>
        </>
      )}
    </nav>
    <header className="public-page-heading">
      <h1>{seoMeta.h1 || (category === 'All' ? 'Car Washing Machines & Industrial Cleaning Equipment Catalog' : category)}</h1>
      <p>{seoMeta.description}</p>
    </header>
    <div className="public-catalog-tools">
      <form key={query} className="public-search-row" onSubmit={submitSearch}>
        <label className="public-search">
          <Search size={18} aria-hidden="true" />
          <input type="search" name="search" aria-label="Search equipment" placeholder="Search car washing machine, steam washer, pressure washer…" maxLength={150} defaultValue={query} />
        </label>
        <button className="btn btn-primary">Search</button>
      </form>
      <div className="public-filters" role="group" aria-label="Product categories">
        {options.map((name) => <button key={name} type="button" className="public-filter" aria-pressed={category === name}
          onClick={() => update(name, query)}>{name === 'All' ? 'All equipment' : name}</button>)}
      </div>
      {!request.loading && !request.error && <div className="public-catalog-caption">
        <p>{matches.length} {matches.length === 1 ? 'product' : 'products'}{category === 'All' ? '' : ' in ' + category}</p>
        {(category !== 'All' || query) && <button className="public-text-button" onClick={() => update('All', '')}>Clear filters</button>}
      </div>}
      {category === automaticWasher && <NewYearDetailCallout product={{ category: automaticWasher }} />}
    </div>
    <RequestState request={request} label="Loading equipment…" skeleton={<ProductGridSkeleton count={8} />} />
    {!request.loading && !request.error && (products.length
      ? <ProductGrid products={products} shortlist={shortlist} />
      : <Empty title="No equipment found"><button className="btn btn-secondary" onClick={() => update('All', '')}>Show all equipment</button></Empty>)}
    {!request.loading && !request.error && pages > 1 && <nav className="public-pagination" aria-label="Catalog pages">
      <button className="btn btn-secondary" disabled={activePage <= 1} onClick={() => update(category, query, activePage - 1)}><ArrowLeft size={16} aria-hidden="true" />Previous</button>
      <span>Page {activePage} of {pages}</span>
      <button className="btn btn-secondary" disabled={activePage >= pages} onClick={() => update(category, query, activePage + 1)}>Next<ArrowRight size={16} aria-hidden="true" /></button>
    </nav>}
    {seoMeta.buyerGuide && (
      <section className="public-panel public-seo-guide" aria-labelledby="category-guide-heading">
        <h2 id="category-guide-heading">{seoMeta.buyerGuide.heading}</h2>
        <p className="public-seo-intro">{seoMeta.buyerGuide.intro}</p>
        {Array.isArray(seoMeta.buyerGuide.highlights) && seoMeta.buyerGuide.highlights.length > 0 && (
          <ul className="public-seo-highlights">
            {seoMeta.buyerGuide.highlights.map((point) => (
              <li key={point}><CheckCircle2 size={15} aria-hidden="true" /><span>{point}</span></li>
            ))}
          </ul>
        )}
        <div className="public-seo-actions">
          <Link className="btn btn-primary" to="/setup">Plan Complete Car Washing Setup <ArrowRight size={15} aria-hidden="true" /></Link>
          <Link className="btn btn-secondary" to="/info?topic=contact">Get Factory-Direct Quotation</Link>
        </div>
      </section>
    )}
    {Array.isArray(seoMeta.faqs) && seoMeta.faqs.length > 0 && (
      <section className="public-seo-faqs" aria-labelledby="category-faq-heading">
        <h2 id="category-faq-heading">Frequently Asked Questions — {category}</h2>
        <div className="public-faq-list">
          {seoMeta.faqs.map((faq) => (
            <details className="public-faq-item" key={faq.question}>
              <summary>{faq.question}</summary>
              <p>{faq.answer}</p>
            </details>
          ))}
        </div>
      </section>
    )}
  </section>
}

export function ProductPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const directById = isObjectId(id)
  const request = useRequest(directById ? '/products/' + encodeURIComponent(id) : '/products?category=All')
  const shortlist = useShortlist()
  const [gallery, setGallery] = useState({ id: null, index: 0 })
  const videoStripRef = useRef(null)

  let product = null
  let relatedProducts = []
  if (directById) {
    product = request.data?.data?.product || null
    relatedProducts = Array.isArray(request.data?.data?.relatedProducts) ? request.data.data.relatedProducts : []
  } else if (Array.isArray(request.data?.data)) {
    const allProducts = request.data.data
    const targetSlug = decodeURIComponent(String(id || '')).trim().toLowerCase()
    product = allProducts.find((item) => slugifyProduct(item.productName) === targetSlug)
      || allProducts.find((item) => {
        const base = slugifyProduct(item.productName)
        return base && targetSlug === `${base}-${String(item._id || '').slice(-6).toLowerCase()}`
      })
      || null
    if (product) {
      relatedProducts = allProducts.filter((item) => item.category === product.category)
    }
  }

  useEffect(() => {
    if (!directById || !product?.productName) return
    const cleanUrl = productPath(product)
    if (cleanUrl !== '/product/' + encodeURIComponent(id)) {
      navigate(cleanUrl, { replace: true })
    }
  }, [directById, id, navigate, product])

  const productId = product?._id || id
  const related = relatedProducts.filter((item) => item._id !== product?._id).slice(0, 6)
  const images = [...new Set([product?.main_image, ...(Array.isArray(product?.images) ? product.images : [])].filter(Boolean))]
  const active = gallery.id === productId ? gallery.index : 0
  const technical = Array.isArray(product?.technical_specification)
    ? product.technical_specification.filter((item) => item?.key && item?.value)
    : []
  const productVideos = (Array.isArray(product?.videos) ? product.videos : [])
    .map((video, index) => ({
      ...video,
      youtubeId: youtubeId(video?.youtubeUrl),
      key: `${video?.youtubeUrl || 'video'}-${index}`,
    }))
    .filter((video) => video.youtubeId)
  const discount = product ? discountFor(product) : 0
  const isAdmin = getUserPermissions(shortlist.user).isAdmin
  const canonicalProductUrl = product ? productPath(product) : productPath(id)
  const primaryImageUrl = images[0] ? assetUrl(images[0]) : undefined
  const productSeo = buildProductSeo(product, canonicalProductUrl)

  useSeo({
    title: productSeo.title,
    description: productSeo.description,
    keywords: productSeo.keywords,
    canonical: canonicalProductUrl,
    type: 'product',
    image: primaryImageUrl,
    imageAlt: product ? `${product.productName} — ${product.category} by Ezytek Clean` : 'Ezytek Clean equipment',
    jsonLd: product
      ? [
          productSchema(product, canonicalProductUrl, primaryImageUrl),
          breadcrumbSchema([
            { name: 'Home', path: '/' },
            { name: 'Equipment Catalog', path: '/catalog' },
            { name: product.category, path: catalogPath(product.category) },
            { name: product.productName, path: canonicalProductUrl },
          ]),
          ...videoSchemasForProduct(product, productVideos),
        ]
      : [],
  })

  return <section className="container public-page">
    <nav className="public-breadcrumb" aria-label="Breadcrumb">
      <Link to="/">Home</Link>
      <span aria-hidden="true">/</span>
      <Link to="/catalog">Catalog</Link>
      {product && <>
        <span aria-hidden="true">/</span>
        <Link to={catalogPath(product.category)}>{product.category}</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{product.productName}</span>
      </>}
    </nav>
    <RequestState request={request} label="Loading equipment details…" skeleton={<ProductDetailSkeleton />} />
    {product && !request.error && <div className="public-detail-sections">
      <header className="public-detail-heading">
        <Link className="public-category-pill" to={catalogPath(product.category)}>{product.category}</Link>
        <h1>{product.productName}</h1>
      </header>
      {(() => {
        const specsText = typeof product.specifications === 'string' ? product.specifications.trim() : ''
        const hasSpecs = specsText.length > 0
        const hasTechnical = technical.length > 0
        const hasVideos = productVideos.length > 0
        const hasManyVideos = productVideos.length > 2

        function scrollVideos(direction) {
          const node = videoStripRef.current
          if (!node) return
          node.scrollBy({ left: direction * Math.max(200, node.clientWidth * 0.78), behavior: 'smooth' })
        }

        // Videos always sit directly beneath Images (matching Images column width, 2-up with horizontal scroll for >2)
        const specsInLeft = hasSpecs
        const technicalInLeft = !hasSpecs && hasTechnical && !hasVideos
        const technicalInRight = hasTechnical && !technicalInLeft

        const videoCards = productVideos.map((video, index) => (
          <article className="public-detail-video-tile" key={video.key}>
            <div className="public-detail-video-head">
              <span className="public-detail-video-icon" aria-hidden="true">
                <Video size={14} />
              </span>
              <h3 title={productVideos.length > 1 ? `${product.productName} (${index + 1})` : product.productName}>
                {productVideos.length > 1 ? `${product.productName} (${index + 1})` : product.productName}
              </h3>
            </div>
            <a
              className="public-detail-video-btn"
              href={'https://www.youtube.com/watch?v=' + video.youtubeId}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Watch ${product.productName} video ${index + 1} on YouTube`}
            >
              <Video size={13} aria-hidden="true" /> Watch video
            </a>
          </article>
        ))

        const specsSection = (className = '') => (
          <section className={'public-panel public-equipment-specs' + (className ? ' ' + className : '')} aria-labelledby="product-specifications-heading">
            <h2 id="product-specifications-heading">Equipment specifications</h2>
            <p className="public-description">{specsText}</p>
          </section>
        )
        const technicalSection = (className = '') => (
          <section className={'public-technical-details' + (className ? ' ' + className : '')} aria-labelledby="product-technical-heading">
            <h2 id="product-technical-heading">Technical details</h2>
            <dl className="public-specs">{technical.map(({ key, value }, index) =>
              <div key={key + '-' + index}><dt>{key}</dt><dd>{value}</dd></div>)}</dl>
          </section>
        )

        return <>
          <div className="public-product-detail">
            <div className="public-detail-column">
              <section className="public-detail-gallery" aria-labelledby="product-images-heading">
                <h2 id="product-images-heading">Images</h2>
                <div className="public-detail-image">
                  <WebProductImage key={active} source={images[active]} alt={product.productName} priority />
                  {discount > 0 && (
                    <span className={'public-discount' + (isNewYearAutoWasher(product) ? ' is-ny-discount' : '')}>
                      {isNewYearAutoWasher(product) ? `✨ Up to ${discount}% Off — New Year ${NEW_YEAR_YEAR}` : `Save ${discount}%`}
                    </span>
                  )}
                </div>
                {images.length > 1 && <div className="public-thumbnails" role="group" aria-label="Product images">{images.map((source, index) =>
                  <button type="button" key={source} aria-label={'View image ' + (index + 1)} aria-pressed={index === active} onClick={() => setGallery({ id: productId, index })}>
                    <WebProductImage source={source} alt="" />
                  </button>)}</div>}
              </section>
              {hasVideos && (
                <section className="public-panel public-detail-videos" aria-labelledby="video-overview-heading">
                  <div className="public-detail-videos-head">
                    <div className="public-detail-videos-title">
                      <h2 id="video-overview-heading">Videos</h2>
                      <span className="public-count-pill">{productVideos.length}</span>
                    </div>
                    {hasManyVideos && (
                      <div className="public-group-arrows">
                        <button type="button" aria-label="Scroll videos left" onClick={() => scrollVideos(-1)}>
                          <ChevronLeft size={16} aria-hidden="true" />
                        </button>
                        <button type="button" aria-label="Scroll videos right" onClick={() => scrollVideos(1)}>
                          <ChevronRight size={16} aria-hidden="true" />
                        </button>
                      </div>
                    )}
                  </div>
                  <div
                    ref={videoStripRef}
                    className={'public-detail-videos-track' + (hasManyVideos ? ' is-scrollable' : '')}
                  >
                    {videoCards}
                  </div>
                </section>
              )}
              {specsInLeft && specsSection()}
              {technicalInLeft && technicalSection()}
            </div>
            <div className="public-detail-column">
              <section className="public-product-summary" aria-labelledby="product-description-heading">
                <div className="public-detail-description">
                  <h2 id="product-description-heading">Description</h2>
                  {product.description
                    ? <p className="public-description">{product.description}</p>
                    : <p className="public-muted">Description unavailable.</p>}
                </div>
                <div className="public-detail-purchase">
                  <p className="public-price">{priceFor(product)}{discount > 0 && !isNewYearAutoWasher(product) && product.price != null && <del>{money.format(Number(product.price))}</del>}</p>
                  <NewYearDetailCallout product={product} />
                  <p className="public-muted">{priced(product)
                    ? 'Taxes, delivery and installation are confirmed in your quotation.'
                    : 'Custom quotation tailored to your installation and operating requirements.'}</p>
                  <div className="public-actions">
                    <Link className="btn btn-primary" to={isAdmin ? adminProductPath(productId) : quotePath(productId)}>
                      {isAdmin ? 'Update product' : 'Request a quotation'} <ArrowRight size={17} aria-hidden="true" />
                    </Link>
                    {!isAdmin && (
                      <a
                        className="btn btn-secondary"
                        href={whatsappUrl(
                          SALES_PHONES[0].whatsapp,
                          `Hello Ezytek Clean, I would like to enquire about ${product.productName} (${product.category}).`,
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Quick WhatsApp Enquiry
                      </a>
                    )}
                    <SaveButton product={product} shortlist={shortlist} detail />
                  </div>
                  <p className="public-assurance"><Shield size={17} aria-hidden="true" /> Equipment selection advice, installation guidance &amp; after-sales support.</p>
                </div>
              </section>
              {technicalInRight && technicalSection()}
            </div>
          </div>
        </>
      })()}
      {related.length > 0 && <section className="public-section">
        <SectionHeading title="Similar equipment" link="View category" to={catalogPath(product.category)} />
        <ProductGrid products={related} shortlist={shortlist} compact />
      </section>}
    </div>}
    {!request.loading && !request.error && !product && <Empty title="Product not found" />}
  </section>
}

export function QuotePage() {
  const { id } = useParams()
  const { user, status } = useAuth()
  useSeo({
    title: 'Request a Quotation | Ezytek Clean',
    description: 'Submit your equipment quantity and site details to receive an official quotation from Ezytek Clean Pvt. Ltd.',
    canonical: quotePath(id),
    noIndex: true,
  })
  const request = useRequest(id ? '/costomer/quote/' + encodeURIComponent(id) : null)
  const product = request.data?.data
  return <section className="container public-page">
    <Link className="public-inline" to={product ? productPath(product) : productPath(id)}><ArrowLeft size={17} aria-hidden="true" /> Back to product</Link>
    <h1>Request a quotation</h1>
    {!user && status === 'ready' && (
      <p className="public-muted" style={{ marginBottom: 14 }}>
        No registration required — submit directly as a guest and track your status anytime with your unique Quotation ID.
      </p>
    )}
    <RequestState request={request} label="Preparing quotation form…" />
    {product && <QuoteForm key={product._id} product={product} user={user} email={user?.email || ''} userName={user?.userName || ''} />}
  </section>
}

const QUOTE_SUCCESS_PATH = '/quote/quotation_sends_successfully'
const QUOTE_SUCCESS_STORAGE_KEY = 'ezytek_last_quote_success'

function saveQuoteSuccessSummary(summary) {
  try {
    window.sessionStorage.setItem(QUOTE_SUCCESS_STORAGE_KEY, JSON.stringify(summary))
  } catch {
    // Ignore storage quota or private-mode errors
  }
}

function readQuoteSuccessSummary() {
  try {
    const raw = window.sessionStorage.getItem(QUOTE_SUCCESS_STORAGE_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export function QuoteSuccessPage() {
  const location = useLocation()
  const { user } = useAuth()
  const toast = useToast()
  const isCustomer = Boolean(user && !getUserPermissions(user).isStaff)

  useSeo({
    title: 'Quotation Request Received | Ezytek Clean',
    description: 'Your equipment quotation request has been received by Ezytek Clean Pvt. Ltd. Our engineering team will reach out shortly.',
    canonical: QUOTE_SUCCESS_PATH,
    noIndex: true,
  })

  const quoteSummary = useMemo(
    () => location.state?.quoteSummary || readQuoteSuccessSummary(),
    [location.state],
  )

  const defaultWaHref = whatsappUrl(
    SALES_PHONES[0].whatsapp,
    'Hello Ezytek Clean, I just submitted a quotation request on your website and would like to connect with the sales team.',
  )
  const waHref = quoteSummary?.waHref || defaultWaHref
  const trackTo = quoteSummary?.refCode
    ? '/track?type=quotation&id=' + encodeURIComponent(quoteSummary.refCode)
    : '/track?type=quotation'

  return (
    <section className="container public-page">
      <div className="public-panel" style={{ maxWidth: 680, margin: '0 auto', display: 'grid', gap: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <CheckCircle2 size={28} color="#16a34a" aria-hidden="true" style={{ flexShrink: 0 }} />
          <div>
            <h1 style={{ margin: 0, fontSize: 'clamp(1.35rem, 2.4vw, 1.75rem)' }}>Quotation Request Received</h1>
            <p className="public-muted" style={{ margin: '4px 0 0' }}>
              Thank you! Your quotation request has been submitted successfully. Our engineering &amp; sales team will contact you shortly.
            </p>
          </div>
        </div>

        {quoteSummary?.refCode && (
          <div style={{ padding: '14px 16px', borderRadius: 12, background: 'var(--bg)', border: '1px solid var(--line)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
            <div>
              <small className="public-muted" style={{ display: 'block' }}>Your Quotation ID</small>
              <strong style={{ fontSize: '1.25rem', letterSpacing: '0.03em' }}>{quoteSummary.refCode}</strong>
            </div>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => {
                navigator.clipboard?.writeText(quoteSummary.refCode).catch(() => {})
                toast('Quotation ID copied!')
              }}
            >
              Copy ID
            </button>
          </div>
        )}

        {quoteSummary?.productName && (
          <dl className="public-quote-amounts" style={{ margin: 0 }}>
            <div><dt>Equipment</dt><dd>{quoteSummary.productName}</dd></div>
            {quoteSummary.quantity && <div><dt>Quantity</dt><dd>{quoteSummary.quantity}</dd></div>}
            {quoteSummary.name && <div><dt>Name</dt><dd>{quoteSummary.name}</dd></div>}
            {quoteSummary.phone && <div><dt>Phone</dt><dd>{quoteSummary.phone}</dd></div>}
          </dl>
        )}

        <p className="public-muted" style={{ margin: 0 }}>
          {quoteSummary?.refCode
            ? 'Save your unique Quotation ID above to check live status updates anytime — no login needed.'
            : 'You can track your quotation status anytime using your Quotation ID, or chat directly with our sales team on WhatsApp.'}
        </p>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <a className="btn btn-primary" href={waHref} target="_blank" rel="noopener noreferrer">
            Continue on WhatsApp <ArrowRight size={16} aria-hidden="true" />
          </a>
          <Link className="btn btn-secondary" to={trackTo}>
            Track Quotation Status
          </Link>
          {isCustomer && (
            <Link className="btn btn-secondary" to="/quotes">
              View My Quotations
            </Link>
          )}
          <Link className="btn btn-secondary" to="/catalog">
            Browse More Equipment
          </Link>
        </div>
      </div>
    </section>
  )
}

function QuoteForm({ product, user, email, userName }) {
  const navigate = useNavigate()
  const [quantity, setQuantity] = useState('1')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const submitLock = useRef(false)
  const toast = useToast()
  const count = Number(quantity)
  const validQuantity = Number.isSafeInteger(count) && count >= 1 && count <= 100000
  const price = priced(product)

  async function submit(event) {
    event.preventDefault()
    if (submitLock.current) return
    const values = new FormData(event.currentTarget)
    const contact = {
      productId: product._id,
      quantity: count,
      name: values.get('name').trim(),
      email: values.get('email').trim().toLowerCase(),
      phone: values.get('phone').trim(),
      message: values.get('message').trim(),
    }
    if (!contact.name || !validQuantity || !emailPattern.test(contact.email) || !phonePattern.test(contact.phone)) {
      setError('Enter your name, a whole quantity between 1 and 100,000, a valid email address and a valid phone number.')
      return
    }
    setError('')
    submitLock.current = true
    setSubmitting(true)
    try {
      const result = await api('/costomer/quote', { method: 'POST', body: contact })
      const created = result.data || {}
      const refCode = formatQuotationId(created)
      const waText = [
        'Hello Ezytek Clean, I have submitted a quotation request.',
        refCode ? `Quotation ID: ${refCode}` : '',
        `Product: ${product.productName}`,
        `Quantity: ${contact.quantity}`,
        `Name: ${contact.name}`,
        `Phone: ${contact.phone}`,
        `Email: ${contact.email}`,
        contact.message ? `Requirements: ${contact.message}` : '',
      ].filter(Boolean).join('\n')
      const waHref = whatsappUrl('919217175025', waText)

      const quoteSummary = {
        refCode,
        productName: product.productName,
        category: product.category,
        quantity: contact.quantity,
        name: contact.name,
        phone: contact.phone,
        email: contact.email,
        waHref,
        productPath: productPath(product),
        createdAt: created.createdAt || new Date().toISOString(),
      }
      saveQuoteSuccessSummary(quoteSummary)
      toast(`Quotation ${refCode} submitted! Opening WhatsApp…`)
      navigate(QUOTE_SUCCESS_PATH, {
        replace: true,
        state: {
          quoteSummary,
          recentQuote: { ...created, product },
        },
      })
      window.setTimeout(() => {
        const popup = window.open(waHref, '_blank', 'noopener,noreferrer')
        if (!popup) {
          window.location.assign(waHref)
        }
      }, 250)
    } catch (failure) {
      setError(failure.message || 'Could not send your request.')
    } finally {
      submitLock.current = false
      setSubmitting(false)
    }
  }

  return <div className="public-quote-layout">
    <aside className="public-panel public-quote-summary">
      <div className="public-quote-product">
        <WebProductImage source={product.main_image} alt="" />
        <div><span className="public-product-category">{product.category}</span><h2>{product.productName}</h2></div>
      </div>
      <dl className="public-quote-amounts">
        <div><dt>{price ? 'Unit price' : 'Price'}</dt><dd>{priceFor(product)}</dd></div>
        <div><dt>Quantity</dt><dd>{quantity || '—'}</dd></div>
        {price && <div className="public-quote-total"><dt>Estimated equipment total</dt>
          <dd>{validQuantity ? money.format(Number(product.finalPrice) * count) : '—'}</dd></div>}
      </dl>
      <NewYearDetailCallout product={product} />
      <p className="public-muted">Taxes, delivery and installation are confirmed separately in your quotation.</p>
    </aside>
    <form className="public-panel public-form" onSubmit={submit}>
      <div><h2>Your requirements</h2><p>Share your details so our engineering team can prepare your quotation.</p></div>
      <label>Quantity<input name="quantity" type="number" min="1" max="100000" value={quantity} onChange={(event) => setQuantity(event.target.value)} required /></label>
      <label>Name<input name="name" autoComplete="name" maxLength={100} defaultValue={userName} required /></label>
      <label>Email address<input name="email" type="email" autoComplete="email" maxLength={254} defaultValue={email} required /></label>
      <label>Phone number<input name="phone" type="tel" autoComplete="tel" maxLength={20} placeholder="+91 98765 43210" required /></label>
      <label>Site details &amp; requirements (optional)<textarea name="message" rows="4" maxLength={1000} /></label>
      {error && <p className="public-form-error" role="alert">{error}</p>}
      <button className="btn btn-primary" disabled={submitting}>{submitting ? 'Sending request…' : 'Send quotation request'} <ArrowRight size={16} aria-hidden="true" /></button>
    </form>
  </div>
}

export function SavedPage() {
  const shortlist = useShortlist({ list: true })
  useSeo({
    title: 'Saved Equipment Shortlist | Ezytek Clean',
    description: 'Review your saved cleaning equipment shortlist on Ezytek Clean.',
    canonical: '/saved',
    noIndex: true,
  })
  return <section className="container public-page">
    <header className="public-page-heading"><h1>Saved equipment</h1>
      <p>{shortlist.user?.role === 'Admin' ? 'Your saved equipment.' : 'Your equipment shortlist, ready for quotation.'}</p>
    </header>
    <RequestState request={{ ...shortlist.request, loading: shortlist.loading }} label="Loading saved shortlist…" />
    {!shortlist.loading && !shortlist.request.error && (!shortlist.user
      ? <Empty title="Sign in to view saved equipment"><Link className="btn btn-primary" to="/login" state={{ from: '/saved' }}>Sign in</Link></Empty>
      : shortlist.products.length ? <ProductGrid products={shortlist.products} shortlist={shortlist} />
        : <Empty title="Your shortlist is empty"><p>Tap the heart icon on a machine to save it for easy comparison.</p>
          <Link className="btn btn-primary" to="/catalog">Browse equipment</Link></Empty>)}
  </section>
}

const slides = [
  {
    eyebrow: 'AUTOMATIC CAR WASHING PLANTS & CLEANING MACHINES',
    title: 'Automatic Car Washing Plants, Car Washing Machines & Cleaning Equipment',
    description: 'Factory-direct Touchless & Brush Automatic Car Wash Plants, Commercial High Pressure Washers, Steam Car Washers, Vacuum Cleaners, Hydraulic Lifts & Turnkey Car Washing Setups across India.',
    image: 'wash-systems.webp',
    action: 'Explore Equipment',
    secondaryLabel: 'Plan Car Wash Setup',
    secondaryTo: '/setup',
  },
  {
    eyebrow: 'PRECISION ENGINEERING',
    title: 'Engineered for Performance, Built to Last',
    description: 'From heavy-duty high pressure washers to fully robotic wash lines, our machinery is built to withstand rigorous industrial standards.',
    image: 'wash-plant.webp',
    action: 'View Washers',
    category: 'High Pressure Washer',
    secondaryLabel: 'Get a Demo',
    secondaryTo: '/workproof',
  },
  {
    eyebrow: 'OEM TRUSTED MANUFACTURER',
    eyebrowBadge: true,
    title: "Trusted by India's Leading Automotive & Govt Brands",
    description: 'As a preferred OEM supply partner, we deliver turnkey industrial cleaning systems to top automotive giants and national institutions across India.',
    image: 'industrial-system.webp',
    action: 'Our Story',
    actionTo: '/info?topic=about',
    secondaryLabel: 'Partner With Us',
    secondaryTo: '/info?topic=contact',
  },
  {
    eyebrow: 'COMPLETE WORKSHOP SOLUTIONS',
    title: 'Turnkey ABC Setup for Modern Service Centres',
    description: 'Equip your automotive workshop with our complete ABC Setup including Nitrogen Inflators, 3D Wheel Alignment, Wheel Balancers, Tyre Changers, and Air Compressors.',
    image: 'Hero1.webp',
    action: 'Explore ABC Setup',
    category: 'ABC Setup',
    secondaryLabel: 'Request a Quote',
    secondaryTo: '/info?topic=contact',
  },
  {
    eyebrow: 'INDUSTRIAL FLOOR CARE',
    title: 'High-Efficiency Scrubber & Drier Machines',
    description: 'From Single Disk Scrubbers to Walk-Behind and Ride-On Scrubber Driers, keep factories, malls, and warehouses spotless with minimal effort.',
    image: 'Hero2.webp',
    action: 'View Scrubbers',
    category: 'Sweeper & Scrubber',
    secondaryLabel: 'Request a Quote',
    secondaryTo: '/info?topic=contact',
  },
  {
    eyebrow: 'AUTOMATED WASH SYSTEMS',
    title: 'Automatic Brush Car Wash Plant',
    description: 'Complete 6-stage automated washing — Underbody Wash, Pre-Jet, Foam Spray, Brush Wash, Wax Spray, and Profile Dryer for high-volume wash bays.',
    image: 'Hero3.webp',
    action: 'View Car Washers',
    category: 'Automatic Car Washer',
    secondaryLabel: 'See Our Work',
    secondaryTo: '/workproof',
  },
]

const trustHighlights = [
  [Factory, 'Manufacturing Expertise', 'In-house R&D and precision production for quality-assured equipment.'],
  [Wrench, 'Customised Solutions', 'Tailored industrial setups engineered to your site and operational requirements.'],
  [Cpu, 'Advanced Technology', 'Modern automation, PLC integration and energy-efficient technology across our range.'],
  [Headphones, 'Technical Support', 'Dedicated after-sales service, spare parts supply and technical assistance.'],
]

const industrySolutions = [
  {
    icon: Car,
    title: 'Automotive Solutions',
    category: automaticWasher,
    items: [
      'Car washing centres and authorised dealerships',
      'Automobile service garages and body shops',
      'Vehicle detailing studios and coating centres',
      'Commercial fleet management operations',
    ],
  },
  {
    icon: Train,
    title: 'Railway Solutions',
    category: 'Heavy Vehicle Washing Plant',
    items: [
      'Automatic train exterior washing plants',
      'Metro rail and EMU washing systems',
      'Coach interior sanitisation equipment',
      'Railway depot bogie wash stations',
    ],
  },
  {
    icon: Factory,
    title: 'Industrial Solutions',
    category: 'High Pressure Washer',
    items: [
      'Precision component & parts washing machines',
      'Heavy factory floor cleaning & scrubbing',
      'Industrial aqueous degreasing systems',
      'Warehouse automated sweeping machinery',
    ],
  },
  {
    icon: Truck,
    title: 'Transport Solutions',
    category: 'Heavy Vehicle Washing Plant',
    items: [
      'Intercity bus and coach washing gantries',
      'Heavy commercial vehicle cleaning systems',
      'Truck chassis wash stations',
      'Public municipal transport sanitation',
    ],
  },
]

const strengths = [
  [Factory, 'Quality Manufacturing', 'Every machine is built with precision-engineered components, rigorous quality checks and durable materials for long-lasting performance.'],
  [Cpu, 'Advanced Technology', 'PLC-controlled automation, variable frequency drives and smart telemetry bring modern operational technology to your floor.'],
  [Wrench, 'Customised Engineering', 'Our design engineers build plants tailored to your physical floor space, utility limits and required cleaning cycles.'],
  [Headphones, 'Professional Support', 'Responsive after-sales service, preventative maintenance programmes and readily available spare parts to eliminate downtime.'],
  [Award, 'Industry Experience', 'Decades of verified experience serving the automotive, railway, defence and manufacturing sectors throughout India.'],
  [ShieldCheck, 'Reliable Solutions', 'Our high-uptime installations deliver proven performance across diverse demanding environments from small workshops to mega plants.'],
]

const dealerRegions = [
  {
    name: 'North India',
    centres: [
      ['Punjab', 'Chandigarh'],
      ['Uttarakhand', 'Dehradun'],
      ['Uttar Pradesh', 'Lucknow'],
      ['Jammu & Kashmir', 'Srinagar'],
      ['Himachal Pradesh', 'Shimla'],
      ['Haryana', 'Ambala'],
    ],
  },
  {
    name: 'East India',
    centres: [
      ['West Bengal', 'Kolkata'],
      ['Bihar', 'Patna'],
      ['Odisha', 'Bhubaneswar'],
      ['Assam', 'Guwahati'],
      ['Arunachal Pradesh', 'Itanagar'],
      ['Chhattisgarh', 'Raipur'],
    ],
  },
  {
    name: 'South India',
    centres: [
      ['Karnataka', 'Bengaluru'],
      ['Kerala', 'Thiruvananthapuram'],
      ['Telangana', 'Hyderabad'],
      ['Tamil Nadu', 'Chennai'],
      ['Andhra Pradesh', 'Amaravati'],
      ['Puducherry', 'Puducherry'],
    ],
  },
  {
    name: 'West India',
    centres: [
      ['Gujarat', 'Gandhinagar'],
      ['Maharashtra', 'Mumbai'],
      ['Rajasthan', 'Jaipur'],
      ['Goa', 'Panaji'],
      ['Madhya Pradesh', 'Bhopal'],
      ['Daman & Diu', 'Daman'],
    ],
  },
]

const testimonials = [
  {
    quote: 'The automatic car wash plant has reduced our bay turnaround time by nearly half while keeping water consumption remarkably low.',
    author: 'Rajesh Sharma',
    role: 'Authorised Dealership Head, Delhi NCR',
  },
  {
    quote: 'Robust high-pressure systems and reliable spare parts support. Our heavy fleet depot runs daily washes without unexpected downtime.',
    author: 'Vikram Patel',
    role: 'Fleet Operations Manager, Ahmedabad',
  },
  {
    quote: 'From site layout planning to final commissioning, the Ezytek engineering team delivered exactly what our workshop needed.',
    author: 'Suresh Nair',
    role: 'Industrial Facility Director, Pune',
  },
]

const featuredCategories = [
  {
    tag: 'CAR WASH SYSTEMS',
    badge: 'AUTOMATED',
    title: 'Automatic Car Washer',
    description: 'Touch-free and brush washing systems engineered for high-throughput car wash centres and authorised dealerships.',
    image: '/assets/categories/autometic_wash.webp',
    category: automaticWasher,
  },
  {
    tag: 'PRESSURE WASHERS',
    badge: 'HEAVY DUTY',
    title: 'High Pressure Washer',
    description: 'Heavy-duty cold and hot water pressure washers engineered for continuous commercial and industrial cleaning.',
    image: '/assets/categories/pressure_washer.webp',
    category: 'High Pressure Washer',
  },
  {
    tag: 'VACUUM & DRY CLEANERS',
    badge: 'COMMERCIAL',
    title: 'Dry & Vacuum Cleaner',
    description: 'High-suction wet-and-dry vacuum systems and upholstery cleaners built for workshops and detailing bays.',
    image: '/assets/categories/vaccum_cleaner.webp',
    category: 'Dry Cleaner & Vacuum Cleaner',
  },
  {
    tag: 'FLOOR & CHASSIS',
    badge: 'CHASSIS WASH',
    title: 'Underbody & Top Wash Cleaner',
    description: 'High-efficiency chassis, wheel-arch and top wash systems built for service bays and detailing centres.',
    image: '/assets/categories/floor_washing.webp',
    category: 'Underbody & Top Wash Cleaner',
  },
  {
    tag: 'PUMPS & GARAGE',
    badge: 'CORE UNITS',
    title: 'Plunger Pump & Garage Setup',
    description: 'Precision triplex plunger pumps, core assemblies, and workshop equipment designed for long duty cycles.',
    image: '/assets/categories/garage_equipment.webp',
    category: 'Plunger Pump',
  },
  {
    tag: 'INDUSTRIAL PLANTS',
    badge: 'TURNKEY',
    title: 'Heavy Vehicle Washing Plant',
    description: 'Automated multi-stage washing gantries custom-tailored for buses, trucks, railways and fleet depots.',
    image: '/assets/categories/industrial_plants.webp',
    category: 'Heavy Vehicle Washing Plant',
  },
]

const partners = [
  ['Tata Motors', 'tata'], ['Suzuki', 'suzuki'], ['Skoda', 'skoda'], ['Rolls-Royce', 'rolls-royce'],
  ['Nissan', 'nissan'], ['Mitsubishi', 'mitsubishi'], ['Land Rover', 'land-rover'], ['Volkswagen', 'volkswagen'],
  ['Force Motors', 'force-motors'], ['Renault', 'renault'],
]
const government = [
  ['Bharat Petroleum', 'BHARAT-PETROLEUM-1'], ['BHEL', 'BHEL'], ['Indian Navy', 'INDIAN-NAVY-1'],
  ['Indian Oil', 'INDIAN-OIL-1'], ['Indian Railways', 'INDIAN-RAILWAYS'], ['GeM', 'GEM'],
  ['HPCL', 'HP-1'], ['DAE', 'DAE'], ['HAL', 'HAL'], ['ISRO', 'ISRO-1'],
  ['NTPC', 'NTPC-1'], ['BEML', 'BEML'], ['DRDO', 'DRDO-1'],
  ['Indian Air Force', 'INDIAN-AIR-FORCE-1'], ['Indian Army', 'INDIAN-ARMY'],
]
const homeFaqs = [
  {
    question: 'What is the cost of setting up an Automatic Car Washing Plant or Car Washing Setup in India?',
    answer: 'Commercial car washing setup costs depend on whether you choose a manual high-pressure bay (3HP–5HP pressure washer, vacuum cleaner, foam cannon & lift), a Touchless Single/Double Arm Jet Car Wash Plant, or a 6-stage Automatic Brush Car Wash Plant with contour dryer and ETP water recycling. Request a factory-direct quotation from Ezytek Clean for exact project pricing.',
  },
  {
    question: 'Which High Pressure Car Washing Machine is best for a commercial car wash station?',
    answer: 'For daily commercial car wash operations, a 3HP to 7.5HP High Pressure Car Washing Machine (140–200 Bar) with a brass-head triplex ceramic plunger pump and copper induction motor delivers continuous-duty cleaning without overheating. For heavy vehicles and factory washdowns, 10HP to 20HP industrial pressure washers are recommended.',
  },
  {
    question: 'What is a Steam Car Washer used for and how much water does it save?',
    answer: 'An Electric (3kW–12kW) or Diesel Steam Car Washer uses 8–10 Bar pressurized dry/wet steam to wash car exteriors, degrease engines, and sanitize AC vents and upholstery using just 3–6 litres of water per vehicle — ideal for eco-friendly detailing studios and water-scarce zones.',
  },
  {
    question: 'Touchless Automatic Car Wash Machine vs Automatic Brush Car Wash Plant — which should I choose?',
    answer: 'Touchless Jet Arm car wash machines clean using high-pressure jets and snow foam without touching vehicle paint (ideal for luxury cars and detailing studios), while soft-foam Automatic Brush Car Wash Plants provide rapid mechanical scrubbing for heavily mudded SUVs and high-volume dealership service bays.',
  },
  {
    question: 'Do you supply Hydraulic Car Washing Lifts, Underbody Washers, and ABC Workshop Setups?',
    answer: 'Yes. We manufacture Robotic Underbody Car Washers (3 to 18 nozzles), Rotating Underbody Lances, Single Post & Scissor Hydraulic Car Washing Lifts, BOOM 360 swivel arms, and complete ABC Garage Setups (3D Wheel Alignment, Wheel Balancer, Tyre Changer, Air Compressor & Nitrogen Inflator).',
  },
  {
    question: 'Do you supply Bus Washing Plants, Truck Washing Plants, Floor Scrubbers, and Cleaning Products?',
    answer: 'Yes. Ezytek Clean Pvt. Ltd. manufactures Automatic Bus Washing Plants, Truck & Railway/Metro Train Washing Systems, Walk-Behind & Ride-On Industrial Floor Scrubbers & Sweepers, Industrial Wet & Dry Vacuum Cleaners (15L–80L), and Car Wash Consumables (Snow Foam, Jet Wax, Degreasers & Microfiber tools).',
  },
  {
    question: 'Does Ezytek Clean provide turnkey installation, training, and spare parts across India and globally?',
    answer: 'Yes. Our engineering team provides site layout planning, utility drawings, on-site installation, operator training, and pan-India & export spare parts support. Contact sales at +91-9217175025, +91-9217177088, or info@ezytekclean.com.',
  },
]

const contact = {
  phone: SALES_PHONES[0].whatsapp,
  phones: SALES_PHONES,
  email: 'info@ezytekclean.com',
  hours: 'Mon–Sat, 9 AM–9 PM IST',
}

function useRevealRef() {
  const ref = useRef(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const node = ref.current
    if (!node || typeof IntersectionObserver === 'undefined') {
      setVisible(true)
      return
    }
    const rect = node.getBoundingClientRect()
    if (rect.top < window.innerHeight * 0.95) {
      setVisible(true)
      return
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true)
          observer.disconnect()
        }
      },
      { threshold: 0.06, rootMargin: '0px 0px -24px 0px' },
    )
    observer.observe(node)
    const fallback = window.setTimeout(() => setVisible(true), 1200)
    return () => {
      observer.disconnect()
      window.clearTimeout(fallback)
    }
  }, [])

  return [ref, visible]
}

function RevealSection({ as: Tag = 'section', className = '', children, ...props }) {
  const [ref, visible] = useRevealRef()
  return <Tag ref={ref} className={className + ' public-reveal'} data-visible={visible} {...props}>{children}</Tag>
}

const SLIDE_DURATION_MS = 3000

function Hero() {
  const [current, setCurrent] = useState({ index: 0, revision: 0, previous: null })
  const [playing, setPlaying] = useState(true)
  const [copyFocused, setCopyFocused] = useState(false)
  const paused = !playing || copyFocused

  useEffect(() => {
    for (const slide of slides.slice(1)) {
      preload('/assets/hero/' + slide.image, { as: 'image', fetchPriority: 'low' })
    }
  }, [])

  useEffect(() => {
    if (paused) return undefined
    const timer = window.setTimeout(() => {
      setCurrent((prev) => ({
        index: (prev.index + 1) % slides.length,
        revision: prev.revision + 1,
        previous: { index: prev.index, revision: prev.revision },
      }))
    }, SLIDE_DURATION_MS)
    return () => window.clearTimeout(timer)
  }, [current.revision, paused])

  function showSlide(index) {
    if (index !== current.index) {
      setCurrent((prev) => ({
        index,
        revision: prev.revision + 1,
        previous: { index: prev.index, revision: prev.revision },
      }))
    }
  }

  function go(step) {
    showSlide((current.index + step + slides.length) % slides.length)
  }

  return <section className="public-hero" aria-label="Featured equipment" data-paused={paused}>
    <div className="public-hero-media" aria-hidden="true">
      {[current.previous, current].filter(Boolean).map(({ index, revision }) =>
        <div className="public-hero-frame" key={revision} data-active={revision === current.revision}>
          <img className="public-hero-image" src={'/assets/hero/' + slides[index].image} alt=""
            fetchPriority={revision === 0 ? 'high' : undefined} />
        </div>)}
    </div>
    <button type="button" className="public-hero-side-arrow public-hero-prev" aria-label="Previous slide" onClick={() => go(-1)}>
      <ChevronLeft size={20} aria-hidden="true" />
    </button>
    <button type="button" className="public-hero-side-arrow public-hero-next" aria-label="Next slide" onClick={() => go(1)}>
      <ChevronRight size={20} aria-hidden="true" />
    </button>
    <div className="container public-hero-content" onFocusCapture={() => setCopyFocused(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setCopyFocused(false)
      }}>
      {slides.map((slide, index) => {
        const active = index === current.index
        const HeadingTag = active ? 'h1' : 'h2'
        return <div className="public-hero-copy" key={slide.image} data-active={active} inert={!active}>
          <span className={slide.eyebrowBadge ? 'public-hero-badge' : 'public-hero-eyebrow'}>
            {slide.eyebrow}
          </span>
          <HeadingTag className="public-hero-title">{slide.title}</HeadingTag>
          <p>{slide.description}</p>
          <div className="public-actions">
            <Link className="btn btn-primary public-hero-cta" to={slide.actionTo || (slide.category ? catalogPath(slide.category) : '/catalog')}>
              {slide.action} <ArrowRight size={16} aria-hidden="true" />
            </Link>
            <Link className="btn public-hero-work" to={slide.secondaryTo || '/workproof'}>
              {slide.secondaryLabel || 'See our work'}
            </Link>
          </div>
        </div>
      })}
    </div>
    <div className="public-hero-bottom">
      <div className="container public-hero-bottom-inner">
        <div className="public-hero-bottom-spacer">
          <button type="button" className="public-hero-pause" aria-label={playing ? 'Pause slideshow' : 'Resume slideshow'}
            onClick={() => setPlaying((value) => !value)}>
            {playing ? <Pause size={13} aria-hidden="true" /> : <Play size={13} aria-hidden="true" />}
          </button>
        </div>
        <div className="public-slide-dots" role="group" aria-label="Choose a slide">
          {slides.map(({ title }, index) => <button key={title} type="button" aria-label={'Show ' + title}
            aria-pressed={current.index === index} onClick={() => showSlide(index)}>
            <span className="public-slide-track" aria-hidden="true">
              {current.index === index && <span className="public-slide-progress" key={current.revision} />}
            </span>
          </button>)}
        </div>
        <div className="public-hero-counter" aria-live="polite">
          <strong>{String(current.index + 1).padStart(2, '0')}</strong>
          <span>/ {String(slides.length).padStart(2, '0')}</span>
        </div>
      </div>
    </div>
  </section>
}

function SectionHeading({ title, subtitle, link, to, badge, centered = false }) {
  return <div className={centered ? 'public-section-heading is-centered' : 'public-section-heading'}>
    <div>
      {badge && <span className="public-section-badge">{badge}</span>}
      <h2>{title}</h2>
      {subtitle && <p>{subtitle}</p>}
    </div>
    {link && <Link className="public-inline" to={to}>{link} <ArrowRight size={16} aria-hidden="true" /></Link>}
  </div>
}

function CategoryRow({ name, products, shortlist, groupIndex = 0 }) {
  const stripRef = useRef(null)

  function scrollStrip(direction) {
    const node = stripRef.current
    if (!node) return
    node.scrollBy({ left: direction * Math.max(240, node.clientWidth * 0.72), behavior: 'smooth' })
  }

  return <section className="public-home-group" style={{ '--group-stagger': groupIndex }}>
    <div className="public-group-header">
      <div className="public-group-title">
        <h3>{name}</h3>
        <span className="public-count-pill">{products.length} {products.length === 1 ? 'item' : 'items'}</span>
        <NewYearCategoryPill category={name} />
      </div>
      <div className="public-group-controls">
        <Link className="public-inline" to={catalogPath(name)}>View All <ArrowRight size={15} aria-hidden="true" /></Link>
        <div className="public-group-arrows">
          <button type="button" aria-label={'Scroll ' + name + ' left'} onClick={() => scrollStrip(-1)}>
            <ChevronLeft size={16} aria-hidden="true" />
          </button>
          <button type="button" aria-label={'Scroll ' + name + ' right'} onClick={() => scrollStrip(1)}>
            <ChevronRight size={16} aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
    <div ref={stripRef} className="public-products public-product-strip">
      {products.slice(0, 8).map((product, index) => {
        const discount = discountFor(product)
        const nyOffer = isNewYearAutoWasher(product)
        return <article className={'public-product' + (nyOffer ? ' is-ny-offer' : '')} key={product._id} style={{ '--stagger': index }}>
          <Link className="public-product-image" to={productPath(product)} tabIndex={-1} aria-hidden="true">
            <WebProductImage source={product.main_image} alt="" />
          </Link>
          {discount > 0 && (
            <span className={'public-discount' + (nyOffer ? ' is-ny-discount' : '')}>
              {nyOffer ? `✨ UP TO ${discount}% NY ${NEW_YEAR_YEAR}` : `${discount}% OFF`}
            </span>
          )}
          <SaveButton product={product} shortlist={shortlist} />
          <div className="public-product-body">
            <h4 className="public-product-title">{product.productName}</h4>
            <p className="public-price">{priceFor(product)}{discount > 0 && !nyOffer && product.price != null && <del>{money.format(Number(product.price))}</del>}</p>
            <NewYearPriceNote product={product} />
            <Link className="btn btn-primary public-card-cta" to={productPath(product)} aria-label={'View details for ' + product.productName}>
              View Details
            </Link>
          </div>
        </article>
      })}
    </div>
  </section>
}

function LogoStrip({ badge, title, subtitle, directory, items, tricolour = false }) {
  return <RevealSection className={'public-band public-logo-strip' + (tricolour ? ' is-govt' : '')} data-directory={directory}>
    {tricolour && <div className="public-tricolour-bar" aria-hidden="true" />}
    <div className="container">
      <SectionHeading badge={badge} title={title} subtitle={subtitle} centered />
    </div>
    <div className="public-logo-viewport" role="region" aria-label={title}>
      <div className="public-logo-track">
        {[false, true].map((duplicate) => <ul className="public-logos" key={String(duplicate)}
          aria-hidden={duplicate || undefined} aria-label={duplicate ? undefined : title}>
          {items.map(([name, file]) => <li key={file}>
            <img src={'/assets/' + directory + '/' + file + '.webp'} alt={duplicate ? '' : name} loading="eager" />
            <span>{name}</span>
          </li>)}
        </ul>)}
      </div>
    </div>
  </RevealSection>
}

function DealerNetworkSection() {
  const [regionIndex, setRegionIndex] = useState(0)
  const region = dealerRegions[regionIndex]

  return <RevealSection className="public-band public-dealer-band">
    <div className="container">
      <SectionHeading
        badge="NATIONWIDE PRESENCE"
        title="Our Dealer Network"
        subtitle="Connecting customers with sales, spares, and factory-trained technicians across all regions of India."
        centered
      />
      <div className="public-dealer-tabs" role="tablist" aria-label="Dealer regions">
        {dealerRegions.map((entry, index) => (
          <button key={entry.name} type="button" role="tab" aria-selected={regionIndex === index}
            className={regionIndex === index ? 'is-active' : ''} onClick={() => setRegionIndex(index)}>
            {entry.name}
          </button>
        ))}
      </div>
      <div key={region.name} className="public-dealer-panel" role="tabpanel" aria-label={region.name}>
        <div className="public-dealer-panel-head">
          <span className="public-dealer-pin"><MapPin size={18} aria-hidden="true" /></span>
          <div>
            <h3>{region.name}</h3>
            <p>{region.centres.length} regional dealer centres</p>
          </div>
        </div>
        <div className="public-dealer-grid">
          {region.centres.map(([state, city], index) => (
            <div className="public-dealer-card" key={state} style={{ '--stagger': index }}>
              <span className="public-dealer-dot"><MapPin size={14} aria-hidden="true" /></span>
              <div>
                <strong>{state}</strong>
                <span>{city}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  </RevealSection>
}

function ContactForm({ title = 'Start a conversation on WhatsApp' }) {
  const [error, setError] = useState('')

  function sendWhatsapp(event) {
    event.preventDefault()
    const values = new FormData(event.currentTarget)
    const name = values.get('name').trim()
    const company = values.get('company').trim()
    const message = values.get('message').trim()
    if (!name || !message) {
      setError('Please enter your name and equipment requirements.')
      return
    }
    setError('')
    const text = "Hello Ezytek Clean, I'm " + name + (company ? ' from ' + company : '') + '. ' + message
    window.open(whatsappUrl(contact.phone, text), '_blank', 'noopener,noreferrer')
  }

  return <form className="public-panel public-form" onSubmit={sendWhatsapp}>
    <h2>{title}</h2>
    <label>Your name<input name="name" autoComplete="name" maxLength={50} required /></label>
    <label>Company (optional)<input name="company" autoComplete="organization" maxLength={100} /></label>
    <label>What equipment do you need?<textarea name="message" rows="3" maxLength={1000} required /></label>
    {error && <p className="public-form-error" role="alert">{error}</p>}
    <button className="btn btn-primary">Continue on WhatsApp <ArrowRight size={16} aria-hidden="true" /></button>
  </form>
}

function ContactLinks() {
  return <div className="public-contact-links">
    {contact.phones.map((item) => (
      <a key={item.href} className="public-inline" href={'tel:' + item.href}>
        <Phone size={16} aria-hidden="true" /> Sales: {item.display}
      </a>
    ))}
    <a className="public-inline" href={'mailto:' + contact.email}><Mail size={16} aria-hidden="true" /> {contact.email}</a>
  </div>
}

export function HomePage() {
  const request = useRequest('/products?category=All')
  const shortlist = useShortlist()
  useSeo({
    title: HOME_SEO.title,
    description: HOME_SEO.description,
    keywords: HOME_SEO.keywords,
    canonical: '/',
    jsonLd: [faqSchema(homeFaqs)],
  })
  const groups = useMemo(() => {
    const allProducts = Array.isArray(request.data?.data) ? request.data.data : []
    return PRODUCT_CATEGORIES.map((name) => ({
      name,
      products: allProducts.filter((product) => product.category === name),
    })).filter(({ products }) => products.length > 0)
  }, [request.data])

  return <>
    <Hero />
    <RevealSection className="public-trust-band">
      <div className="container public-trust-grid">
        {trustHighlights.map(([Icon, title, description], index) => (
          <div className="public-trust-card" key={title} style={{ '--stagger': index }}>
            <span className="public-trust-icon"><Icon size={20} aria-hidden="true" /></span>
            <div>
              <h3>{title}</h3>
              <p>{description}</p>
            </div>
          </div>
        ))}
      </div>
    </RevealSection>

    <NewYearOfferBanner />

    <RevealSection className="public-band public-catalogue-band">
      <div className="container">
        <SectionHeading
          badge="OUR CATALOGUE"
          title="Products by Category"
          subtitle="Browse our complete range of industrial cleaning machinery, sourced directly from our product database."
          centered
        />
        <Link className="public-search public-home-search" to="/catalog">
          <Search size={18} aria-hidden="true" />
          <span>Search pressure washers, car wash plants…</span>
          <SlidersHorizontal size={16} aria-hidden="true" />
        </Link>
        <RequestState request={request} label="Loading equipment…" skeleton={<HomeCatalogSkeleton />} />
        {groups.map(({ name, products }, index) => (
          <CategoryRow key={name} name={name} products={products} shortlist={shortlist} groupIndex={index} />
        ))}
        {!request.loading && !request.error && !groups.length && (
          <Empty title="Explore our full catalog">
            <Link className="btn btn-primary" to="/catalog">Browse equipment</Link>
          </Empty>
        )}
      </div>
    </RevealSection>

    <RevealSection className="public-band public-featured-band">
      <div className="container">
        <SectionHeading
          badge="EQUIPMENT CATEGORIES"
          title="Flagship Industrial Systems"
          subtitle="Explore our core cleaning machinery categories, built for workshops, car-wash centres, and industrial fleets across India."
          centered
        />
        <div className="public-featured-grid">
          {featuredCategories.map((item, index) => (
            <article className="public-featured-card" key={item.category} style={{ '--stagger': index }}>
              <Link className="public-featured-media" to={catalogPath(item.category)} tabIndex={-1} aria-hidden="true">
                <img src={item.image} alt={`${item.title} by Ezytek Clean`} loading="lazy" decoding="async" />
                <span className={'public-featured-badge' + (NEW_YEAR_THEME_ENABLED && item.category === automaticWasher ? ' is-ny-discount' : '')}>
                  {NEW_YEAR_THEME_ENABLED && item.category === automaticWasher ? `✨ UP TO ${NEW_YEAR_AUTO_WASHER_DISCOUNT}% NY ${NEW_YEAR_YEAR}` : item.badge}
                </span>
              </Link>
              <div className="public-featured-body">
                <span className="public-featured-tag">{item.tag}</span>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
                <div className="public-featured-actions">
                  <Link className="btn btn-primary" to={catalogPath(item.category)}>
                    Explore Category <ArrowRight size={14} aria-hidden="true" />
                  </Link>
                  <Link className="btn btn-secondary" to="/info?topic=contact">
                    Get Quote
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
        <div className="public-centered-cta">
          <Link className="btn btn-secondary" to="/catalog">View All Products <ArrowRight size={16} aria-hidden="true" /></Link>
        </div>
      </div>
    </RevealSection>

    <RevealSection className="public-band public-solutions-band">
      <div className="container">
        <SectionHeading
          badge="INDUSTRY SOLUTIONS"
          title="Engineered for Every Sector"
          subtitle="Purpose-built cleaning and automated washing infrastructure for automotive, railway, factory, and fleet operations."
          centered
        />
        <div className="public-solutions-grid">
          {industrySolutions.map((solution, index) => {
            const Icon = solution.icon
            return (
              <article className="public-solution-card" key={solution.title} style={{ '--stagger': index }}>
                <div className="public-solution-head">
                  <span className="public-solution-icon"><Icon size={22} aria-hidden="true" /></span>
                  <h3>{solution.title}</h3>
                </div>
                <ul>
                  {solution.items.map((bullet, bulletIndex) => (
                    <li key={bullet} style={{ '--bullet-stagger': bulletIndex }}><CheckCircle2 size={15} aria-hidden="true" /><span>{bullet}</span></li>
                  ))}
                </ul>
                <Link className="public-solution-link" to={catalogPath(solution.category)}>
                  Explore Solutions <ArrowRight size={15} aria-hidden="true" />
                </Link>
              </article>
            )
          })}
        </div>
      </div>
    </RevealSection>

    <RevealSection className="public-band public-strengths-band">
      <div className="container">
        <SectionHeading
          badge="OUR STRENGTHS"
          title="Why Choose Ezytek?"
          subtitle="We combine robust engineering expertise with customer focus to deliver machinery that performs reliably day in, day out."
          centered
        />
        <div className="public-strengths-grid">
          {strengths.map(([Icon, title, description], index) => (
            <article className="public-strength-card" key={title} style={{ '--stagger': index }}>
              <span className="public-strength-icon"><Icon size={22} aria-hidden="true" /></span>
              <h3>{title}</h3>
              <p>{description}</p>
            </article>
          ))}
        </div>
      </div>
    </RevealSection>

    <LogoStrip
      badge="OEM SUPPLY PARTNERS"
      title="Trusted OEM Supply Partners"
      subtitle="Building trusted engineering relationships with world-class automotive manufacturers."
      directory="partners"
      items={partners}
    />

    <LogoStrip
      badge="SERVING THE NATION"
      title="Government Supply"
      subtitle="Supplying industrial cleaning equipment and machinery to premier national defence, aerospace, and public sector undertakings."
      directory="govt"
      items={government}
      tricolour
    />

    <DealerNetworkSection />

    <RevealSection className="public-band public-testimonials-band">
      <div className="container">
        <SectionHeading
          badge="CLIENT FEEDBACK"
          title="What Our Clients Say"
          subtitle="Trusted performance backed by installations across dealerships, workshops, and industrial plants."
          centered
        />
        <div className="public-testimonials-grid">
          {testimonials.map((item, index) => (
            <article className="public-testimonial-card" key={item.author} style={{ '--stagger': index }}>
              <div className="public-testimonial-top">
                <Quote size={20} aria-hidden="true" />
                <div className="public-stars" aria-label="5 out of 5 stars">
                  {[0, 1, 2, 3, 4].map((star) => <Star key={star} size={14} fill="currentColor" aria-hidden="true" />)}
                </div>
              </div>
              <p>{item.quote}</p>
              <footer>
                <strong>{item.author}</strong>
                <span>{item.role}</span>
              </footer>
            </article>
          ))}
        </div>
      </div>
    </RevealSection>

    <RevealSection className="public-band public-faq-band">
      <div className="container">
        <SectionHeading
          badge="BUYER GUIDE & FAQS"
          title="Frequently Asked Questions"
          subtitle="Answers to common questions about Automatic Car Washing Plants, Car Washing Machines, Steam Washers, Turnkey Setups, and Industrial Cleaning Equipment."
          centered
        />
        <div className="public-faq-list">
          {homeFaqs.map((faq) => (
            <details className="public-faq-item" key={faq.question}>
              <summary>{faq.question}</summary>
              <p>{faq.answer}</p>
            </details>
          ))}
        </div>
        <div className="public-seo-category-hub" aria-label="Browse all cleaning equipment categories">
          <h3>Browse All Cleaning &amp; Car Wash Equipment Categories</h3>
          <div className="public-seo-hub-links">
            <Link to="/setup">Turnkey Car Washing Setup</Link>
            {CATEGORY_SEO_LIST.map((entry) => (
              <Link key={entry.slug} to={`/${entry.slug}`}>{entry.shortTerm}</Link>
            ))}
          </div>
        </div>
      </div>
    </RevealSection>

    <RevealSection className="public-band public-support-band">
      <div className="container">
        <SectionHeading
          badge="DEDICATED SUPPORT"
          title="Customer, Technical & Repair Assistance"
          subtitle="Direct access to our product specialists, after-sales engineers, and skilled repair technicians."
          centered
        />
        <SupportDeskGrid />
      </div>
    </RevealSection>

    <RevealSection className="public-band public-contact-band">
      <div className="container public-contact">
        <div>
          <SectionHeading title="Let’s find the right equipment." subtitle="Share what you need to clean, your site location and expected capacity." />
          <ContactLinks />
          <p className="public-muted">{contact.hours}</p>
          <div className="public-contact-badges">
            <span><Globe size={15} aria-hidden="true" /> Global Supply &amp; Service</span>
            <span><Shield size={15} aria-hidden="true" /> Turnkey Installation Guidance</span>
          </div>
        </div>
        <ContactForm />
      </div>
    </RevealSection>

    <RevealSection className="public-band public-location-band">
      <div className="container">
        <SectionHeading
          badge="VISIT US"
          title="Find Ezytek Clean Pvt. Ltd."
          subtitle="Visit our manufacturing unit and head office in Ghaziabad, Uttar Pradesh, or get instant directions on Google Maps."
          centered
        />
        <LocationMapCard />
      </div>
    </RevealSection>
  </>
}

const SUPPORT_DESK = [
  {
    title: 'Customer Assistance',
    tone: 'blue',
    Icon: Headphones,
    email: 'info@ezytekclean.com',
    phoneDisplay: '+91-9971963168',
    phoneHref: '+919971963168',
    beforeEmail: 'Contact us at ',
    between: ' or call us directly ',
    afterPhone: ' for any question pertaining to our products.',
  },
  {
    title: 'Technical Assistance',
    tone: 'amber',
    Icon: ShieldCheck,
    email: 'service@ezytekclean.com',
    phoneDisplay: '+91-9971944328',
    phoneHref: '+919971944328',
    beforeEmail: 'Ezytek Clean is committed to provide exemplary after sales experience. Kindly contact us at ',
    between: ' or reach us at ',
    afterPhone: " and we'll ensure a quick resolution.",
  },
  {
    title: 'REPAIRS',
    tone: 'navy',
    Icon: Wrench,
    email: 'service@ezytekclean.com',
    phoneDisplay: '+91-9205989864',
    phoneHref: '+919205989864',
    beforeEmail: 'Our highly skilled workforce is just a call away. Contact us at ',
    between: ' or call us directly ',
    afterPhone: '.',
  },
]

const HEAD_OFFICE = {
  company: 'EZYTEK CLEAN PVT. LTD.',
  address: '27, 28, 29/39, Amrit Steel Compound, South Side G.T. Road Industrial Area, Ghaziabad, UP - 201001, India',
  mapsUrl: 'https://www.google.com/maps/search/?api=1&query=28.642212,77.447028',
  embedUrl: 'https://maps.google.com/maps?q=28.642212,77.447028&ll=28.642212,77.447028&z=17&output=embed',
}

function SupportDeskGrid() {
  return (
    <div className="public-support-grid">
      {SUPPORT_DESK.map(({ title, tone, Icon, email, phoneDisplay, phoneHref, beforeEmail, between, afterPhone }, index) => (
        <article className={`public-support-card is-${tone}`} key={title} style={{ '--stagger': index }}>
          <div className="public-support-icon" aria-hidden="true">
            <Icon size={26} />
          </div>
          <h3>{title}</h3>
          <p>
            {beforeEmail}
            <a href={`mailto:${email}`}>{email}</a>
            {between}
            <a href={`tel:${phoneHref}`}>{phoneDisplay}</a>
            {afterPhone}
          </p>
          <a className={`public-support-cta is-${tone}`} href={`tel:${phoneHref}`}>
            <Phone size={15} aria-hidden="true" /> Call Now
          </a>
        </article>
      ))}
    </div>
  )
}

function LocationMapCard() {
  return (
    <div className="public-location-card">
      <div className="public-location-info">
        <span className="public-section-badge">HEAD OFFICE &amp; PLANT</span>
        <h3>{HEAD_OFFICE.company}</h3>
        <p className="public-location-address">
          <MapPin size={17} aria-hidden="true" />
          <span>{HEAD_OFFICE.address}</span>
        </p>
        <div className="public-location-meta">
          <span><Building2 size={15} aria-hidden="true" /> Industrial Manufacturing &amp; Global Export Hub</span>
          <span><Phone size={15} aria-hidden="true" /> {contact.hours}</span>
        </div>
        <div className="public-location-actions">
          <a className="btn btn-primary" href={HEAD_OFFICE.mapsUrl} target="_blank" rel="noopener noreferrer">
            <MapPin size={16} aria-hidden="true" /> Open in Google Maps <ArrowRight size={15} aria-hidden="true" />
          </a>
          <a className="btn btn-secondary" href={'tel:' + SALES_PHONES[0].href}>
            <Phone size={15} aria-hidden="true" /> Call Sales
          </a>
        </div>
      </div>
      <div className="public-location-map">
        <iframe
          title="Ezytek Clean Pvt. Ltd. Location Map"
          src={HEAD_OFFICE.embedUrl}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          allowFullScreen
        />
      </div>
    </div>
  )
}

function youtubeId(value) {
  if (typeof value !== 'string') return null
  try {
    const url = new URL(value.trim())
    if (!['https:', 'http:'].includes(url.protocol)) return null
    let id
    if (url.hostname === 'youtu.be') id = url.pathname.split('/')[1]
    if (['youtube.com', 'www.youtube.com', 'm.youtube.com', 'youtube-nocookie.com', 'www.youtube-nocookie.com'].includes(url.hostname)) {
      id = url.searchParams.get('v') || /^\/(?:embed|shorts|live)\/([^/]+)/.exec(url.pathname)?.[1]
    }
    return /^[\w-]{11}$/.test(id || '') ? id : null
  } catch {
    return null
  }
}

export function WorkProofPage() {
  const request = useRequest('/workproof')
  const productsReq = useRequest('/products?category=All')
  useSeo({
    title: WORKPROOF_SEO.title,
    description: WORKPROOF_SEO.description,
    keywords: WORKPROOF_SEO.keywords,
    canonical: '/workproof',
    jsonLd: [breadcrumbSchema([{ name: 'Home', path: '/' }, { name: 'Work Proof', path: '/workproof' }])],
  })
  const productLookup = useMemo(() => {
    const list = Array.isArray(productsReq.data?.data) ? productsReq.data.data : []
    const byId = new Map()
    const bySlug = new Map()
    const byNorm = new Map()
    const normalize = (value) => String(value || '').toLowerCase().replace(/[^a-z0-9]+/g, '')
    for (const prod of list) {
      if (!prod?._id) continue
      byId.set(String(prod._id), prod)
      const slug = slugifyProduct(prod.productName)
      if (slug) bySlug.set(slug, prod)
      const norm = normalize(prod.productName)
      if (norm) byNorm.set(norm, prod)
    }
    return { byId, bySlug, byNorm, list, normalize }
  }, [productsReq.data])

  const videos = useMemo(() => {
    return (request.data?.data || [])
      .filter((video) => video.isActive !== false)
      .map((video) => {
        const yt = youtubeId(video.youtubeUrl)
        if (!yt) return null
        let matchedProduct = video.productId ? productLookup.byId.get(String(video.productId)) : null
        if (!matchedProduct && video.title) {
          const slug = slugifyProduct(video.title)
          matchedProduct =
            productLookup.bySlug.get(slug) ||
            productLookup.byNorm.get(productLookup.normalize(video.title)) ||
            productLookup.list.find((prod) => {
              const pn = productLookup.normalize(prod.productName)
              const vn = productLookup.normalize(video.title)
              return pn && vn && (pn.includes(vn) || vn.includes(pn))
            }) ||
            null
        }
        return { ...video, youtubeId: yt, matchedProduct }
      })
      .filter(Boolean)
  }, [request.data, productLookup])

  return <section className="container public-page">
    <header className="public-page-heading"><h1>See our equipment at work</h1>
      <p>Watch washing systems, pressure equipment demonstrations &amp; customer installations.</p>
    </header>
    <RequestState request={request} label="Loading work videos…" skeleton={<WorkProofSkeleton />} />
    {!request.loading && !request.error && (videos.length ? <div className="public-videos">
      {videos.map((video) => <article className="public-video" key={video._id}>
        <a className="public-video-preview" href={'https://www.youtube.com/watch?v=' + video.youtubeId} target="_blank" rel="noopener noreferrer"
          aria-label={'Watch ' + (video.title || 'video') + ' on YouTube'}>
          <img src={'https://i.ytimg.com/vi/' + video.youtubeId + '/hqdefault.jpg'} alt={video.title || 'Ezytek Clean equipment demonstration'} loading="lazy" decoding="async" />
          <span><Play aria-hidden="true" fill="currentColor" size={18} /></span>
        </a>
        <div className="public-video-copy">
          <h2>{video.title || 'Work proof video'}</h2>
          {video.description && <p>{video.description}</p>}
          {(video.matchedProduct || video.productId) && (
            <Link
              className="public-inline"
              to={productPath(
                video.matchedProduct || (video.title ? { _id: video.productId, productName: video.title } : video.productId),
              )}
            >
              View equipment <ArrowRight size={14} aria-hidden="true" />
            </Link>
          )}
        </div>
      </article>)}
    </div> : <Empty title="Work videos are on their way">
      <p>Our team can arrange a live or recorded equipment demonstration for your site.</p>
      <Link className="btn btn-primary" to="/info?topic=contact">Contact our team</Link>
    </Empty>)}
  </section>
}

const policies = {
  privacy: {
    title: 'Privacy information',
    sections: [
      ['Information used by this website', 'Your name, email, city and sign-in details are used for your account. Quotation requests include the equipment, quantity, name, phone number and requirements you provide.'],
      ['Account sessions', 'The website uses a session cookie to keep you signed in. You can end your session through Sign out.'],
      ['External services', 'WhatsApp opens when you choose to message our team. Work demonstrations open on YouTube. Those services apply their own privacy terms.'],
    ],
  },
  terms: {
    title: 'Quotation terms',
    sections: [
      ['Requesting a quotation', 'Submitting a request shares your selected equipment and requirements with our engineering team.'],
      ['Equipment prices', 'Listed equipment prices and estimated totals help you compare products. Final pricing, taxes, delivery, installation and commercial terms are confirmed in your official quote.'],
      ['Custom equipment', 'Automatic car washers and products without a listed price require a tailored site quotation.'],
    ],
  },
  shipping: {
    title: 'Delivery information',
    sections: [
      ['Plan your delivery', 'Share your site location and site readiness details in your quotation request. Our team confirms transport, unloading and installation arrangements.'],
      ['Charges and timing', 'Delivery charges and dispatch timelines depend on the machinery and destination city.'],
      ['Order updates', 'Approved and completed quotation requests appear under My Orders in your account.'],
    ],
  },
}
const applications = [
  ['Car-wash centres', automaticWasher],
  ['Industrial cleaning', 'High Pressure Washer'],
  ['Workshop cleaning', 'Dry Cleaner & Vacuum Cleaner'],
  ['Fleet operations', 'Heavy Vehicle Washing Plant'],
]

const infoSeoByTopic = {
  about: {
    title: 'About Ezytek Clean Pvt. Ltd. | Car Wash Equipment Manufacturer Since 2012',
    description: 'Learn about Ezytek Clean Pvt. Ltd., a Ghaziabad, India manufacturer of Automatic Car Wash Machines, Touchless Car Wash Equipment, and Industrial Cleaning Machinery.',
    label: 'About Us',
  },
  industries: {
    title: 'Industries Served | Automotive, Railway, Fleet & Industrial Cleaning | Ezytek Clean',
    description: 'Discover cleaning systems engineered by Ezytek Clean for car wash centres, dealerships, heavy vehicle fleets, railways, and manufacturing plants.',
    label: 'Industries Served',
  },
  contact: {
    title: 'Contact Ezytek Clean | Sales & Equipment Quotation Enquiries',
    description: 'Contact Ezytek Clean Pvt. Ltd. sales at +91-9217175025, +91-9217177088, or info@ezytekclean.com for automatic car wash machine and industrial cleaning quotations.',
    label: 'Contact Us',
  },
  terms: {
    title: 'Quotation Terms | Ezytek Clean Pvt. Ltd.',
    description: 'Review quotation, pricing, and custom equipment terms for Ezytek Clean machinery orders.',
    label: 'Quotation Terms',
  },
  shipping: {
    title: 'Delivery & Installation Information | Ezytek Clean Pvt. Ltd.',
    description: 'Learn about machinery transport, delivery planning, and installation coordination from Ezytek Clean Pvt. Ltd.',
    label: 'Delivery Information',
  },
}

const SOCIAL_LINKS = [
  { name: 'YouTube', handle: '@EZYTEKCLEANPVTLTD', href: 'https://www.youtube.com/@EZYTEKCLEANPVTLTD', icon: '/youtube.webp' },
  { name: 'Instagram', handle: '@ezytekclean.in', href: 'https://www.instagram.com/ezytekclean.in/', icon: '/instagram.webp' },
  { name: 'X (Twitter)', handle: '@EzytekClean', href: 'https://x.com/EzytekClean', icon: '/twitter.webp' },
  { name: 'Facebook', handle: '/ezytekclean', href: 'https://www.facebook.com/ezytekclean/', icon: '/facebook.webp' },
]

const OFFICIAL_WEBSITES = [
  { label: 'ezytekglobal.com', href: 'https://ezytekglobal.com' },
  { label: 'ezytek.in', href: 'https://ezytek.in' },
  { label: 'ezytek.co', href: 'https://ezytek.co' },
  { label: 'ezytekclean.com', href: 'https://ezytekclean.com' },
]

export function InfoPage() {
  const [params] = useSearchParams()
  const topic = params.get('topic') || 'about'
  const topicSeo = infoSeoByTopic[topic] || infoSeoByTopic.about
  useSeo({
    title: topicSeo.title,
    description: topicSeo.description,
    canonical: topic === 'about' ? '/info?topic=about' : '/info?topic=' + encodeURIComponent(topic),
    jsonLd: topic === 'privacy'
      ? []
      : [breadcrumbSchema([{ name: 'Home', path: '/' }, { name: topicSeo.label, path: '/info?topic=' + encodeURIComponent(topic) }])],
  })
  if (topic === 'privacy') return <Navigate to="/privacy-policy" replace />
  const policy = Object.hasOwn(policies, topic) ? policies[topic] : null
  if (topic === 'contact') {
    return <section className="container public-page">
      <h1>Contact Ezytek Clean</h1>
      <div className="public-contact">
        <div className="public-panel">
          <SectionHeading title="Let’s find the right equipment." subtitle={'Equipment advice, quotations and technical support from our team (' + contact.hours + ').'} />
          <ContactLinks />
        </div>
        <ContactForm />
      </div>
      <section className="public-section">
        <SectionHeading
          badge="DEDICATED SUPPORT"
          title="Customer, Technical & Repair Assistance"
          subtitle="Reach the right Ezytek Clean desk directly for product queries, technical support, or repairs."
        />
        <SupportDeskGrid />
      </section>
      <section className="public-section">
        <LocationMapCard />
      </section>
    </section>
  }
  if (policy) {
    return <section className="container public-page">
      <h1>{policy.title}</h1>
      <div className="public-panel public-policy">
        {policy.sections.map(([heading, copy]) => <section key={heading}><h2>{heading}</h2><p>{copy}</p></section>)}
        <Link className="btn btn-primary" to="/info?topic=contact">Contact our team</Link>
      </div>
    </section>
  }
  const industries = topic === 'industries'
  return <section className="container public-page">
    <h1>{industries ? 'Industries served' : 'About Ezytek Clean'}</h1>
    <section className="public-feature">
      <img src="/assets/hero/industrial-system.webp" alt="" />
      <div className="public-feature-copy">
        <SectionHeading
          title={industries ? 'Equipment for your industry.' : 'The right machinery for your operation.'}
          subtitle={industries
            ? 'Compare equipment for car-wash centres, workshops, commercial cleaning and heavy vehicle fleet operations.'
            : 'Ezytek Clean Pvt. Ltd. offers automatic car-washing systems, pressure washers, vacuum cleaners, plunger pumps and industrial washing plants.'}
        />
        <Link className="btn btn-primary" to="/catalog">Browse equipment <ArrowRight size={16} aria-hidden="true" /></Link>
      </div>
    </section>
    <section className="public-panel public-section">
      <h2>Applications</h2>
      <div className="public-applications">{applications.map(([label, category]) => <Link className="public-inline" key={category} to={catalogPath(category)}>
        <Package size={16} aria-hidden="true" />{label}<ArrowRight size={15} aria-hidden="true" />
      </Link>)}</div>
    </section>
    {!industries && (
      <div className="public-about-links-grid">
        <section className="public-panel public-section">
          <h2>Connect With Us</h2>
          <p className="public-muted">Follow Ezytek Clean for live machine demos, installations, and updates.</p>
          <div className="public-about-link-list">
            {SOCIAL_LINKS.map((item) => (
              <a
                key={item.name}
                className="public-about-link-item"
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
              >
                <span className="public-about-link-icon">
                  <img src={item.icon} alt="" loading="lazy" decoding="async" />
                </span>
                <span className="public-about-link-copy">
                  <strong>{item.name}</strong>
                  <small>{item.handle}</small>
                </span>
                <ArrowRight size={15} aria-hidden="true" />
              </a>
            ))}
          </div>
        </section>

        <section className="public-panel public-section">
          <h2>Official Websites</h2>
          <p className="public-muted">Visit our official web portals for global catalog and enquiries.</p>
          <div className="public-about-link-list">
            {OFFICIAL_WEBSITES.map((site) => (
              <a
                key={site.href}
                className="public-about-link-item"
                href={site.href}
                target="_blank"
                rel="noopener noreferrer"
              >
                <span className="public-about-link-icon is-web">
                  <Globe size={18} aria-hidden="true" />
                </span>
                <span className="public-about-link-copy">
                  <strong>{site.label}</strong>
                  <small>{site.href}</small>
                </span>
                <ArrowRight size={15} aria-hidden="true" />
              </a>
            ))}
          </div>
        </section>
      </div>
    )}
  </section>
}
