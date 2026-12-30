import { useEffect, useRef, useState } from 'react'
import { ClipboardList, Eye, Film, ImagePlus, LayoutDashboard, Package, Pencil, ShieldCheck, Trash2, Users, Video, Wrench, X } from 'lucide-react'
import { Link, NavLink, Outlet, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { SignOutButton } from './AccountPages'
import { api, assetUrl } from './api'
import {
  ALL_ROLES, COMPLAINT_STATUSES, formatComplaintId, formatQuotationId,
  getUserPermissions, getUserRoles, isPriceOnRequestCategory, PRODUCT_CATEGORIES, QUOTE_STATUSES,
} from './catalog'
import { applyNewYearDiscount, isNewYearAutoWasher, NEW_YEAR_YEAR } from './newYear'
import { useAuth, useToast } from './context'
import { useSeo } from './seo'
import { Failure, Loading } from './shared'
import { invalidateCache, useRequest } from './useRequest'
import './admin.css'

const navigation = [
  ['/admin', 'Dashboard', LayoutDashboard, () => true],
  ['/admin/products', 'Products', Package, (p) => p.canManageProducts],
  ['/admin/quotes', 'Quotations', ClipboardList, (p) => p.canViewQuotes],
  ['/admin/complaints', 'Complaints', Wrench, (p) => p.canViewComplaints],
  ['/admin/customers', 'Customers', Users, (p) => p.canViewCustomers],
  ['/admin/workproof', 'Work Proof', Video, (p) => p.canManageWorkProof],
]
const imageTypes = {
  jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp',
  gif: 'image/gif', heic: 'image/heic', heif: 'image/heif',
}
const imageAccept = 'image/jpeg,image/png,image/webp,image/gif,image/heic,image/heif,.heic,.heif'
const placeholder = '/assets/placeholders/product-placeholder.svg'
const rupees = new Intl.NumberFormat('en-IN', {
  currency: 'INR',
  style: 'currency',
  maximumFractionDigits: 0,
})
const dates = new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium' })

function money(value) {
  if (value == null || value === '' || !Number.isFinite(Number(value))) return 'Price on request'
  return rupees.format(value)
}

function date(value) {
  const parsed = new Date(value)
  return value && !Number.isNaN(parsed.getTime()) ? dates.format(parsed) : '—'
}

function reference(id) {
  return id ? `EZ-${String(id).slice(-6).toUpperCase()}` : '—'
}

function AdminData({ result, children }) {
  if (result.loading) return <Loading />
  if (result.error) return <Failure error={result.error} retry={result.retry} />
  return children(result.data ?? {})
}

function Heading({ title, action }) {
  return <div className="admin-heading"><h1>{title}</h1>{action}</div>
}

function Empty({ children }) {
  return <p className="empty-state">{children}</p>
}

function Badge({ status }) {
  return <span className="admin-badge" data-status={status}>{status}</span>
}

function Detail({ label, children }) {
  return <div><dt>{label}</dt><dd>{children ?? '—'}</dd></div>
}

function StatusField({ label, value, change, options, disabled }) {
  return (
    <label className="form-field">{label}
      <select value={value} disabled={disabled} onChange={(event) => change(event.target.value)}>
        {!options.includes(value) && <option>{value}</option>}
        {options.map((item) => <option key={item}>{item}</option>)}
      </select>
    </label>
  )
}

function Search({ label, value, change }) {
  return (
    <label className="form-field admin-search">{label}
      <input type="search" value={value} onChange={(event) => change(event.target.value)} />
    </label>
  )
}

function matches(query, ...fields) {
  const term = query.trim().toLowerCase()
  return fields.some((field) => String(field ?? '').toLowerCase().includes(term))
}

function ProductImage({ src, alt = '', className, loading }) {
  return (
    <img src={assetUrl(src) || placeholder} alt={alt} className={className} loading={loading} onError={(event) => {
      if (!event.currentTarget.src.endsWith(placeholder)) event.currentTarget.src = placeholder
    }} />
  )
}

export function AdminLayout() {
  const { user } = useAuth()
  const perms = getUserPermissions(user)
  const roles = getUserRoles(user)
  const allowedNav = navigation.filter(([, , , check]) => check(perms))

  useSeo({
    title: `${perms.isAdmin ? 'Admin' : 'Staff'} Panel | Ezytek Clean`,
    description: 'Ezytek Clean internal operations dashboard.',
    canonical: '/admin',
    noIndex: true,
  })

  return (
    <div className="container admin-shell">
      <aside className="admin-sidebar">
        <h2>{perms.isAdmin ? 'Admin Panel' : 'Staff Portal'}</h2>
        <div className="admin-role-pills" aria-label="Your roles">
          {roles.map((r) => <span className="admin-role-pill" data-role={r} key={r}>{r}</span>)}
        </div>
        <nav aria-label="Staff navigation">
          {allowedNav.map(([to, label, Icon]) => (
            <NavLink key={to} to={to} end={to === '/admin'}>
              <Icon size={17} aria-hidden="true" />{label}
            </NavLink>
          ))}
        </nav>
        <div className="admin-sidebar-actions">
          {(user?._id || user?.id) && <Link className="btn btn-secondary" to="/account/change-password">Change Password</Link>}
          <SignOutButton className="btn btn-secondary" />
        </div>
      </aside>
      <section className="admin-main" aria-label="Staff workspace"><Outlet /></section>
    </div>
  )
}

export function AdminDashboard() {
  const { user } = useAuth()
  const perms = getUserPermissions(user)
  const result = useRequest('/master')
  const allowedShortcuts = navigation.slice(1).filter(([, , , check]) => check(perms))

  return (
    <>
      <Heading
        title={perms.isAdmin ? 'Admin Dashboard' : 'Operations Dashboard'}
        action={perms.canManageProducts ? <Link className="btn btn-primary" to="/admin/product">Upload Product</Link> : null}
      />
      <AdminData result={result}>
        {({ data }) => {
          const { stats, admin } = data ?? {}
          const totals = [
            perms.canManageProducts && ['Products', stats?.totalProducts, '/admin/products'],
            perms.canViewCustomers && ['Registered customers', stats?.totalCustomers, '/admin/customers'],
            perms.canViewQuotes && ['Quotations', stats?.totalQuotes, '/admin/quotes'],
            perms.canViewQuotes && ['Pending quotations', stats?.pendingQuotes, '/admin/quotes'],
            perms.canViewComplaints && ['Total complaints', stats?.totalComplaints, '/admin/complaints'],
            perms.canViewComplaints && ['Pending complaints', stats?.pendingComplaints, '/admin/complaints'],
            perms.canViewComplaints && ['In progress complaints', stats?.inProgressComplaints, '/admin/complaints'],
          ].filter(Boolean)

          return (
            <>
              {(admin?.userName || admin?.email) && (
                <div className="admin-card admin-row">
                  <div className="admin-row-label">
                    <strong>{admin.userName}</strong>
                    <small>{admin.email}</small>
                  </div>
                  <div className="admin-role-pills">
                    {getUserRoles(admin).map((r) => <span className="admin-role-pill" data-role={r} key={r}>{r}</span>)}
                  </div>
                </div>
              )}
              <div className="admin-metrics">
                {totals.map(([label, value, to]) => (
                  <Link className="admin-card admin-metric" to={to} key={label}>
                    <strong>{value ?? 0}</strong><span>{label}</span>
                  </Link>
                ))}
              </div>
              <div className="admin-metrics" aria-label="Dashboard shortcuts">
                {allowedShortcuts.map(([to, label, Icon]) => (
                  <Link className="admin-card admin-shortcut" to={to} key={to}><Icon size={17} aria-hidden="true" />{label}</Link>
                ))}
              </div>
            </>
          )
        }}
      </AdminData>
    </>
  )
}

export function AdminProducts() {
  const result = useRequest('/master/products')
  const [search, setSearch] = useState('')

  return (
    <>
      <Heading title="Manage Products" action={<Link className="btn btn-primary" to="/admin/product">Upload Product</Link>} />
      <Search label="Search products" value={search} change={setSearch} />
      <AdminData result={result}>
        {({ data = [] }) => {
          const products = data.filter((product) => matches(search, product.productName, product.category))
          if (!products.length) return <Empty>No products found.</Empty>
          return (
            <div className="admin-products">
              {products.map((product) => <ProductCard key={product._id} product={product} />)}
            </div>
          )
        }}
      </AdminData>
    </>
  )
}

function ProductCard({ product }) {
  const priced = !isPriceOnRequestCategory(product.category)
  const nyOffer = isNewYearAutoWasher(product)
  const discount = applyNewYearDiscount(product, priced && product.discount > 0 ? Number(product.discount) : 0)
  const showDiscount = discount > 0

  return (
    <article className="admin-card admin-product">
      <div className="admin-product-image">
        <ProductImage src={product.main_image} loading="lazy" />
        {showDiscount && (
          <span className={'admin-product-discount' + (nyOffer ? ' is-ny-discount' : '')}>
            {nyOffer ? `✨ Up to ${discount}% NY ${NEW_YEAR_YEAR} Off` : `${discount}% off`}
          </span>
        )}
      </div>
      <div className="admin-product-info">
        <p>{product.category}</p>
        <h2>{product.productName}</h2>
        <div className="admin-product-prices">
          <strong>{money(priced ? product.finalPrice ?? product.price : null)}</strong>
          {showDiscount && !nyOffer && product.price != null && <s>{money(product.price)}</s>}
        </div>
        <Link className="btn btn-primary" to={`/admin/product?id=${encodeURIComponent(product._id)}`} aria-label={`Edit ${product.productName}`}>
          Edit product <Pencil size={12} aria-hidden="true" />
        </Link>
      </div>
    </article>
  )
}

export function AdminProductEditor() {
  const [params] = useSearchParams()
  const id = params.get('id')
  const validId = id && /^[a-f\d]{24}$/i.test(id)
  const result = useRequest(validId ? `/master/update/${encodeURIComponent(id)}` : null)

  return (
    <>
      <Heading title={id ? 'Edit Product' : 'Upload Product'} action={<Link className="btn btn-secondary" to="/admin/products">Back to Products</Link>} />
      {id && !validId ? <Empty>Invalid product ID.</Empty> : (
        <AdminData result={result}>
          {({ data }) => id && !data ? <Empty>Product not found.</Empty> : <ProductForm key={id ?? 'new'} product={data} />}
        </AdminData>
      )}
    </>
  )
}

function uploadMime(file) {
  const extension = file.name.split('.').pop().toLowerCase()
  return Object.hasOwn(imageTypes, extension) ? imageTypes[extension] : null
}

function appendImage(body, field, file) {
  const mime = uploadMime(file)
  const image = file.type === mime ? file : new File([file], file.name, { type: mime })
  body.append(field, image)
}

function finalPriceFor(product, price, discount) {
  const amount = Number(price)
  const percent = Number(discount)
  if (!price.trim() || !Number.isFinite(amount) || amount < 0 ||
      !Number.isFinite(percent) || percent < 0 || percent > 100) return null
  if (product?.price === amount && (product.discount ?? 0) === percent) {
    if (product.finalPrice != null) return product.finalPrice
  }
  return Math.max(0, Number((amount - amount * percent / 100).toFixed(0)))
}

function formatBytes(bytes) {
  if (!Number.isFinite(bytes) || bytes <= 0) return ''
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

function cleanProductCopy(raw) {
  if (typeof raw !== 'string') return ''
  return raw
    // Remove zero-width & invisible formatting characters
    .replace(/[\u200B-\u200D\uFEFF\uFE0E\uFE0F]/g, '')
    // Remove emojis & pictographic symbols
    .replace(/\p{Extended_Pictographic}/gu, '')
    // Strip markdown heading prefixes like ### Heading
    .replace(/^[ \t]*#{1,6}[ \t]+/gm, '')
    // Convert markdown/special bullet symbols at line starts to clean plain hyphens
    .replace(/^[ \t]*(?:[•▪▫●○◆◇➤➢➔►★☆✓✔☑✦✧❖]+|\*(?!\*))[ \t]+/gm, '- ')
    // Strip markdown bold/italic/strikethrough/inline code wrappers
    .replace(/\*\*(.*?)\*\*/gs, '$1')
    .replace(/__(.*?)__/gs, '$1')
    .replace(/~~(.*?)~~/gs, '$1')
    .replace(/`([^`]+)`/g, '$1')
    // Remove any remaining stray markdown hashes/asterisks/bullets
    .replace(/(^|\s)[#*]{2,}(?=\s|$)/g, '$1')
    .replace(/[•▪▫●○◆◇➤➢➔►★☆✓✔☑✦✧❖]+/g, ' ')
    // Normalize horizontal whitespace & excessive blank lines
    .replace(/[ \t]{2,}/g, ' ')
    .replace(/[ \t]+$/gm, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

function ProductForm({ product }) {
  const navigate = useNavigate()
  const toast = useToast()
  const [category, setCategory] = useState(product?.category ?? PRODUCT_CATEGORIES[0])
  const [price, setPrice] = useState(String(product?.price ?? ''))
  const [discount, setDiscount] = useState(String(product?.discount ?? 0))
  const [descriptionText, setDescriptionText] = useState(product?.description ?? '')
  const [specificationsText, setSpecificationsText] = useState(product?.specifications ?? '')
  const [specs, setSpecs] = useState(() => (product?.technical_specification ?? []).map((spec, id) => ({ ...spec, id })))
  const [videos, setVideos] = useState(() => (product?.videos ?? []).map((vid, id) => ({
    youtubeUrl: vid.youtubeUrl || '',
    description: vid.description || '',
    id,
  })))
  const [mainFile, setMainFile] = useState(null)
  const [mainPreview, setMainPreview] = useState('')
  const [galleryFiles, setGalleryFiles] = useState([])
  const [galleryPreviews, setGalleryPreviews] = useState([])
  const mainInputRef = useRef(null)
  const galleryInputRef = useRef(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const priced = !isPriceOnRequestCategory(category)
  const finalPrice = priced ? finalPriceFor(product, price, discount) : null

  useEffect(() => {
    if (!mainFile) {
      setMainPreview('')
      return undefined
    }
    const url = URL.createObjectURL(mainFile)
    setMainPreview(url)
    return () => URL.revokeObjectURL(url)
  }, [mainFile])

  useEffect(() => {
    if (!galleryFiles.length) {
      setGalleryPreviews([])
      return undefined
    }
    const urls = galleryFiles.map((file) => URL.createObjectURL(file))
    setGalleryPreviews(urls)
    return () => urls.forEach((url) => URL.revokeObjectURL(url))
  }, [galleryFiles])

  function handleMainChange(event) {
    const file = event.target.files?.[0] ?? null
    setMainFile(file)
  }

  function clearMainFile() {
    setMainFile(null)
    if (mainInputRef.current) mainInputRef.current.value = ''
  }

  function handleGalleryChange(event) {
    const files = Array.from(event.target.files ?? [])
    if (!files.length) return
    setGalleryFiles(files.slice(0, 10))
    if (files.length > 10) setError('Up to 10 gallery images can be uploaded at once.')
  }

  function removeGalleryFile(index) {
    setGalleryFiles((prev) => {
      const next = prev.filter((_, itemIndex) => itemIndex !== index)
      if (!next.length && galleryInputRef.current) galleryInputRef.current.value = ''
      return next
    })
  }

  function clearGalleryFiles() {
    setGalleryFiles([])
    if (galleryInputRef.current) galleryInputRef.current.value = ''
  }

  function editSpec(id, field, value) {
    setSpecs((items) => items.map((item) => item.id === id ? { ...item, [field]: value } : item))
  }

  function editVideo(id, field, value) {
    setVideos((items) => items.map((item) => item.id === id ? { ...item, [field]: value } : item))
  }

  function handleCleanPaste(setter) {
    return (event) => {
      const pasted = event.clipboardData?.getData('text/plain')
      if (!pasted) return
      event.preventDefault()
      const cleaned = cleanProductCopy(pasted)
      const target = event.currentTarget
      const start = target.selectionStart ?? target.value.length
      const end = target.selectionEnd ?? target.value.length
      const next = target.value.slice(0, start) + cleaned + target.value.slice(end)
      setter(next)
      window.requestAnimationFrame(() => {
        const cursor = start + cleaned.length
        target.setSelectionRange(cursor, cursor)
      })
    }
  }

  async function submit(event) {
    event.preventDefault()
    if (busy) return
    setError('')
    const form = event.currentTarget
    const fields = new FormData(form)
    const body = new FormData()
    const rawDetails = specs.map(({ key, value }) => ({ key: cleanProductCopy(key), value: cleanProductCopy(value) }))
    const details = rawDetails.filter(({ key, value }) => key || value)
    const rawVideos = videos
      .map(({ youtubeUrl, description }) => ({ youtubeUrl: youtubeUrl.trim(), description: cleanProductCopy(description) }))
      .filter(({ youtubeUrl, description }) => youtubeUrl || description)
    const name = fields.get('productName').trim()
    const description = cleanProductCopy(descriptionText)
    const specifications = cleanProductCopy(specificationsText)
    const main = mainFile
    const gallery = galleryFiles

    if (name.length < 3 || description.length < 10) {
      setError('Use at least 3 characters for the product name and 10 characters for the description.')
      return
    }
    if (priced && finalPrice === null) {
      setError('Enter a valid price and a discount between 0% and 100%.')
      return
    }
    if (details.some(({ key, value }) => !key || !value)) {
      setError('Complete or remove each technical specification.')
      return
    }
    if (rawVideos.length > 10 || rawVideos.some(({ youtubeUrl }) => !youtubeId(youtubeUrl))) {
      setError('Enter a valid YouTube video URL for each product video (up to 10 videos) or remove incomplete rows.')
      return
    }
    if ((!main && !product?.main_image) || (!gallery.length && !product?.images?.length)) {
      setError('Choose a main image and at least one gallery image.')
      return
    }
    if (gallery.length > 10 || [main, ...gallery].some((file) => file && (!uploadMime(file) || file.size > 15 * 1024 * 1024))) {
      setError('Choose up to 10 gallery images. Use JPG, PNG, WEBP, GIF, HEIC or HEIF files up to 15 MB each.')
      return
    }

    body.append('productName', name)
    body.append('category', category)
    body.append('description', description)
    body.append('specifications', specifications)
    body.append('technical_specification', JSON.stringify(details))
    body.append('videos', JSON.stringify(rawVideos))
    if (priced) {
      body.append('price', price.trim())
      body.append('discount', discount.trim() || '0')
      body.append('finalPrice', String(finalPrice))
    }
    if (main) appendImage(body, 'main_image', main)
    else body.append('existing_main_image', product.main_image)
    if (gallery.length) gallery.forEach((file) => appendImage(body, 'images', file))
    else product.images.forEach((url) => body.append('existing_images', url))

    setBusy(true)
    try {
      const path = product ? `/master/update/${encodeURIComponent(product._id)}` : '/master/upload'
      await api(path, { method: product ? 'PUT' : 'POST', body })
      invalidateCache('/products')
      invalidateCache('/workproof')
      toast(product ? 'Product updated.' : 'Product published.')
      navigate('/admin/products')
    } catch (failure) {
      setError(failure.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <form className="admin-card admin-form" onSubmit={submit}>
      <div className="admin-form-grid">
        <label className="form-field">Product name<input name="productName" defaultValue={product?.productName} minLength={3} maxLength={150} required /></label>
        <StatusField label="Category" value={category} change={setCategory} options={PRODUCT_CATEGORIES} disabled={busy} />
        {priced && <>
          <label className="form-field">Price (₹)<input value={price} onChange={(event) => setPrice(event.target.value)} type="number" min="0" step="any" required /></label>
          <label className="form-field">Discount (%)<input value={discount} onChange={(event) => setDiscount(event.target.value)} type="number" min="0" max="100" step="any" /></label>
        </>}
      </div>
      <p className="admin-price">{priced ? `Final price ${finalPrice === null ? '—' : money(finalPrice)}` : 'Price on request'}</p>
      <label className="form-field">Description
        <textarea name="description" rows="4" value={descriptionText} onChange={(event) => setDescriptionText(event.target.value)} onPaste={handleCleanPaste(setDescriptionText)} minLength={10} maxLength={5000} required />
        <small className="muted">Pasted formatting symbols (###, **, emojis, special bullets) are automatically cleaned.</small>
      </label>
      <label className="form-field">Specifications (optional)
        <textarea name="specifications" rows="3" value={specificationsText} onChange={(event) => setSpecificationsText(event.target.value)} onPaste={handleCleanPaste(setSpecificationsText)} maxLength={5000} />
        <small className="muted">Optional. Pasted formatting symbols (###, **, emojis, special bullets) are automatically cleaned.</small>
      </label>
      <fieldset className="admin-specs">
        <legend>Technical specifications (optional)</legend>
        {specs.length === 0 && (
          <small className="muted">Optional for all products. Leave empty or add key-value specifications if available.</small>
        )}
        {specs.map(({ id, key, value }, index) => (
          <div className="admin-spec-row" key={id}>
            <label className="form-field">Specification {index + 1}<input value={key} maxLength={500} onChange={(event) => editSpec(id, 'key', event.target.value)} /></label>
            <label className="form-field">Value<input value={value} maxLength={5000} onChange={(event) => editSpec(id, 'value', event.target.value)} /></label>
            <button className="btn btn-secondary" type="button" onClick={() => setSpecs((items) => items.filter((item) => item.id !== id))}>Remove</button>
          </div>
        ))}
        <button className="btn btn-secondary" type="button" disabled={specs.length >= 20} onClick={() => setSpecs((items) => [...items, { id: (items.at(-1)?.id ?? -1) + 1, key: '', value: '' }])}>Add specification</button>
      </fieldset>
      <fieldset className="admin-specs">
        <legend>Product videos (optional)</legend>
        <small className="muted">Add YouTube video links and a short description. These appear on the product page and in Work Proof.</small>
        {videos.map(({ id, youtubeUrl, description }, index) => (
          <div className="admin-spec-row" key={id}>
            <label className="form-field">YouTube video link {index + 1}<input type="url" value={youtubeUrl} maxLength={500} placeholder="https://www.youtube.com/watch?v=..." onChange={(event) => editVideo(id, 'youtubeUrl', event.target.value)} required /></label>
            <label className="form-field">Small description<input type="text" value={description} maxLength={500} placeholder="Short description of this video" onChange={(event) => editVideo(id, 'description', event.target.value)} /></label>
            <button className="btn btn-secondary" type="button" onClick={() => setVideos((items) => items.filter((item) => item.id !== id))}>Remove</button>
          </div>
        ))}
        <button className="btn btn-secondary" type="button" disabled={videos.length >= 10} onClick={() => setVideos((items) => [...items, { id: (items.at(-1)?.id ?? -1) + 1, youtubeUrl: '', description: '' }])}>Add video</button>
      </fieldset>
      <div className="admin-upload-sections">
        <section className="admin-upload-box" aria-labelledby="main-image-label">
          <div className="admin-upload-head">
            <div>
              <h2 id="main-image-label">Main image</h2>
              <small>Shown on product cards and as the primary product photo.</small>
            </div>
            {mainFile && (
              <button type="button" className="btn btn-secondary" onClick={clearMainFile}>
                <Trash2 size={14} aria-hidden="true" /> Clear new
              </button>
            )}
          </div>
          <input ref={mainInputRef} className="admin-file-input" name="main_image" type="file"
            accept={imageAccept} required={!product?.main_image && !mainFile} onChange={handleMainChange} />
          {mainPreview ? (
            <div className="admin-preview-main">
              <div className="admin-preview-card is-new">
                <img src={mainPreview} alt="Selected main image preview" />
                <span className="admin-preview-tag">New Main</span>
                <div className="admin-preview-meta">
                  <strong>{mainFile.name}</strong>
                  <span>{formatBytes(mainFile.size)}</span>
                </div>
              </div>
            </div>
          ) : product?.main_image ? (
            <div className="admin-preview-main">
              <div className="admin-preview-card">
                <ProductImage src={product.main_image} alt="Current main image" />
                <span className="admin-preview-tag">Current Main</span>
                <div className="admin-preview-meta">
                  <strong>Existing main image</strong>
                  <span>Select a file above to replace</span>
                </div>
              </div>
            </div>
          ) : (
            <div className="admin-preview-empty">
              <ImagePlus size={22} aria-hidden="true" />
              <span>Select a main image to preview it here</span>
            </div>
          )}
        </section>

        <section className="admin-upload-box" aria-labelledby="gallery-images-label">
          <div className="admin-upload-head">
            <div>
              <h2 id="gallery-images-label">Gallery images</h2>
              <small>Select 1–10 images. A new selection replaces the current gallery.</small>
            </div>
            {galleryFiles.length > 0 && (
              <button type="button" className="btn btn-secondary" onClick={clearGalleryFiles}>
                <Trash2 size={14} aria-hidden="true" /> Clear new ({galleryFiles.length})
              </button>
            )}
          </div>
          <input ref={galleryInputRef} className="admin-file-input" name="images" type="file"
            accept={imageAccept} multiple required={!product?.images?.length && !galleryFiles.length} onChange={handleGalleryChange} />
          {galleryPreviews.length > 0 ? (
            <div className="admin-preview-grid">
              {galleryPreviews.map((url, index) => (
                <div className="admin-preview-item is-new" key={`${galleryFiles[index]?.name}-${index}`}>
                  <img src={url} alt={`Selected gallery image ${index + 1}`} />
                  <span className="admin-preview-tag">New #{index + 1}</span>
                  <button type="button" className="admin-preview-remove" aria-label={`Remove ${galleryFiles[index]?.name}`}
                    onClick={() => removeGalleryFile(index)}>
                    <X size={13} aria-hidden="true" />
                  </button>
                  <span className="admin-preview-name">{galleryFiles[index]?.name}</span>
                </div>
              ))}
            </div>
          ) : product?.images?.length ? (
            <div className="admin-preview-grid">
              {product.images.map((url, index) => (
                <div className="admin-preview-item" key={`${url}-${index}`}>
                  <ProductImage src={url} alt={`Current gallery image ${index + 1}`} />
                  <span className="admin-preview-tag">Current #{index + 1}</span>
                </div>
              ))}
            </div>
          ) : (
            <div className="admin-preview-empty">
              <ImagePlus size={22} aria-hidden="true" />
              <span>Select 1–10 gallery images to preview them here</span>
            </div>
          )}
        </section>
      </div>
      {error && <p className="admin-error" role="alert">{error}</p>}
      <div><button className="btn btn-primary" disabled={busy}>{busy ? 'Saving…' : product ? 'Save product' : 'Publish product'}</button></div>
    </form>
  )
}

function CustomerRoleRow({ customer, canAssignRoles, isSelf, onUpdated }) {
  const toast = useToast()
  const initialRoles = getUserRoles(customer)
  const [editing, setEditing] = useState(false)
  const [selected, setSelected] = useState(initialRoles)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  function toggleRole(roleName) {
    setSelected((prev) => {
      if (prev.includes(roleName)) {
        const next = prev.filter((r) => r !== roleName)
        return next.length ? next : ['Customer']
      }
      return [...prev, roleName]
    })
  }

  async function saveRoles(event) {
    event.preventDefault()
    if (busy) return
    setBusy(true)
    setError('')
    try {
      const response = await api(`/master/users/${encodeURIComponent(customer._id)}/roles`, {
        method: 'PATCH',
        body: { roles: selected },
      })
      toast(`Roles updated for ${customer.userName}.`)
      setEditing(false)
      onUpdated?.(response.data)
    } catch (failure) {
      setError(failure.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="admin-customer-item">
      <div className="admin-row">
        <div className="admin-row-label">
          <strong>{customer.userName}{isSelf ? ' (You)' : ''}</strong>
          <small>{customer.email}{customer.city ? ` · ${customer.city}` : ''}</small>
        </div>
        <div className="admin-role-pills">
          {initialRoles.map((r) => <span className="admin-role-pill" data-role={r} key={r}>{r}</span>)}
        </div>
        {canAssignRoles && (
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => { setSelected(initialRoles); setError(''); setEditing((v) => !v) }}
          >
            <ShieldCheck size={14} aria-hidden="true" /> {editing ? 'Close' : 'Assign roles'}
          </button>
        )}
      </div>
      {editing && canAssignRoles && (
        <form className="admin-role-editor" onSubmit={saveRoles}>
          <div className="admin-role-checks">
            {ALL_ROLES.map((roleName) => (
              <label key={roleName} className="admin-role-check">
                <input
                  type="checkbox"
                  checked={selected.includes(roleName)}
                  disabled={busy || (isSelf && roleName === 'Admin')}
                  onChange={() => toggleRole(roleName)}
                />
                <span>{roleName}</span>
              </label>
            ))}
          </div>
          {error && <p className="admin-error" role="alert">{error}</p>}
          <div className="admin-actions">
            <button className="btn btn-primary" disabled={busy}>{busy ? 'Saving…' : 'Save roles'}</button>
            <button type="button" className="btn btn-secondary" disabled={busy} onClick={() => setEditing(false)}>Cancel</button>
          </div>
        </form>
      )}
    </div>
  )
}

export function AdminCustomers() {
  const { user } = useAuth()
  const perms = getUserPermissions(user)
  const result = useRequest('/master/costomer_data')
  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState('All')

  return (
    <>
      <Heading
        title={perms.canAssignRoles ? 'Users & Role Access' : 'Registered Customers'}
        action={!perms.canAssignRoles ? <span className="admin-readonly-pill"><Eye size={14} aria-hidden="true" /> Sales access</span> : null}
      />
      <div className="admin-complaint-tools">
        <Search label="Search users by name, email, city or role" value={search} change={setSearch} />
        <div className="filter-pills" aria-label="Filter users by role">
          {['All', ...ALL_ROLES].map((r) => (
            <button key={r} type="button" aria-pressed={roleFilter === r} onClick={() => setRoleFilter(r)}>{r}</button>
          ))}
        </div>
      </div>
      <AdminData result={result}>
        {({ data = [] }) => {
          const customers = data.filter((customer) => {
            const roles = getUserRoles(customer)
            if (roleFilter !== 'All' && !roles.includes(roleFilter)) return false
            if (!search.trim()) return true
            return matches(search, customer.userName, customer.email, customer.city, roles.join(' '))
          })
          if (!customers.length) return <Empty>No registered users found.</Empty>
          return (
            <div className="admin-card admin-list">
              {customers.map((customer) => (
                <CustomerRoleRow
                  key={customer._id ?? customer.id ?? customer.email}
                  customer={customer}
                  canAssignRoles={perms.canAssignRoles}
                  isSelf={String(customer._id || customer.id) === String(user?._id || user?.id)}
                  onUpdated={() => result.retry()}
                />
              ))}
            </div>
          )
        }}
      </AdminData>
    </>
  )
}

export function AdminQuotes() {
  const { user } = useAuth()
  const perms = getUserPermissions(user)
  const result = useRequest('/master/quotes')
  const [search, setSearch] = useState('')

  return (
    <>
      <Heading
        title="Quotations"
        action={!perms.canManageQuotes ? <span className="admin-readonly-pill"><Eye size={14} aria-hidden="true" /> View only (Support Manager)</span> : null}
      />
      <Search label="Search quotations by ID, product, customer, phone" value={search} change={setSearch} />
      <AdminData result={result}>
        {({ data = [] }) => {
          const quotes = data.filter((quote) => matches(search, formatQuotationId(quote), reference(quote._id), quote.productName, quote.name || quote.companyName, quote.email, quote.phone))
          if (!quotes.length) return <Empty>No quotation requests found.</Empty>
          return <div className="admin-records">{quotes.map((quote) => <QuoteCard quote={quote} canManage={perms.canManageQuotes} key={quote._id} />)}</div>
        }}
      </AdminData>
    </>
  )
}

function QuoteCard({ quote, canManage = false }) {
  const toast = useToast()
  const [saved, setSaved] = useState({ status: quote.status, notes: quote.adminNotes ?? '' })
  const [status, setStatus] = useState(saved.status)
  const [notes, setNotes] = useState(saved.notes)
  const [editing, setEditing] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const quoteOnly = isPriceOnRequestCategory(quote.product?.category)
  const ref = formatQuotationId(quote)

  async function submit(event) {
    event.preventDefault()
    if (busy || !canManage) return
    setBusy(true)
    setError('')
    try {
      const response = await api(`/master/quotes/status/${encodeURIComponent(quote._id)}`, {
        method: 'PATCH',
        body: { status, adminNotes: notes.trim() },
      })
      setSaved({ status: response.data?.status ?? status, notes: response.data?.adminNotes ?? notes.trim() })
      setEditing(false)
      toast('Quotation updated.')
    } catch (failure) {
      setError(failure.message)
    } finally {
      setBusy(false)
    }
  }

  function openEditor() {
    setStatus(saved.status)
    setNotes(saved.notes)
    setError('')
    setEditing(true)
  }

  return (
    <article className="admin-card admin-record">
      <div className="admin-record-head">
        <div>
          <span className="admin-ticket-ref">{ref}</span>
          {quote.isGuest && <span className="admin-guest-pill">Guest</span>}
          <h2>{quote.productName || quote.product?.productName || 'Quotation'}</h2>
          <p>{date(quote.createdAt)}</p>
        </div>
        <Badge status={saved.status} />
      </div>
      <dl className="admin-details">
        {(quote.name || quote.companyName) && <Detail label="Name">{quote.name || quote.companyName}</Detail>}
        <Detail label="Email">{quote.email}</Detail>
        <Detail label="Phone">{quote.phone}</Detail>
        <Detail label="Quantity">{quote.quantity}</Detail>
        <Detail label="Total">{money(quoteOnly ? null : quote.totalPrice)}</Detail>
      </dl>
      {quote.message && <p className="admin-record-text">{quote.message}</p>}
      {editing && canManage ? (
        <form className="admin-form admin-inline-form" onSubmit={submit}>
          <StatusField label="Quotation status" value={status} change={setStatus} options={QUOTE_STATUSES} disabled={busy} />
          <label className="form-field">Sales / Admin notes<textarea value={notes} onChange={(event) => setNotes(event.target.value)} rows="2" maxLength={1000} disabled={busy} /></label>
          {error && <p className="admin-error" role="alert">{error}</p>}
          <div className="admin-actions">
            <button className="btn btn-primary" disabled={busy}>{busy ? 'Saving…' : 'Save changes'}</button>
            <button className="btn btn-secondary" type="button" disabled={busy} onClick={() => setEditing(false)}>Cancel</button>
          </div>
        </form>
      ) : (
        <>
          {saved.notes && <p className="admin-record-text"><strong>Notes:</strong> {saved.notes}</p>}
          {canManage ? (
            <button className="btn btn-secondary" type="button" onClick={openEditor}>Update quotation</button>
          ) : (
            <span className="admin-readonly-note"><Eye size={13} aria-hidden="true" /> Read-only view</span>
          )}
        </>
      )}
    </article>
  )
}

function youtubeId(input) {
  try {
    const url = new URL(input)
    if (!['https:', 'http:'].includes(url.protocol)) return null
    const hasYoutubePath = ['youtube.com', 'www.youtube.com', 'm.youtube.com', 'youtube-nocookie.com', 'www.youtube-nocookie.com'].includes(url.hostname)
    let candidate
    if (url.hostname === 'youtu.be') candidate = url.pathname.split('/')[1]
    if (hasYoutubePath) candidate = url.searchParams.get('v') || url.pathname.match(/^\/(?:embed|shorts|live)\/([^/]+)/)?.[1]
    return /^[A-Za-z\d_-]{11}$/.test(candidate ?? '') ? candidate : null
  } catch {
    return null
  }
}

export function AdminWorkProof() {
  const result = useRequest('/master/workproof')
  const toast = useToast()
  const [busy, setBusy] = useState('')
  const [confirming, setConfirming] = useState(null)
  const [error, setError] = useState('')

  async function submit(event) {
    event.preventDefault()
    if (busy) return
    const form = event.currentTarget
    const fields = new FormData(form)
    const title = fields.get('title').trim()
    const url = fields.get('youtubeUrl').trim()
    const description = fields.get('description').trim()
    if (!title || !youtubeId(url)) {
      setError('Enter a title and a valid YouTube video URL.')
      return
    }
    setError('')
    setBusy('publish')
    try {
      await api('/master/workproof', { method: 'POST', body: { title, youtubeUrl: url, description } })
      invalidateCache('/workproof')
      form.reset()
      result.retry()
      toast('Work proof published.')
    } catch (failure) {
      setError(failure.message)
    } finally {
      setBusy('')
    }
  }

  async function remove(id) {
    if (busy) return
    setError('')
    setBusy(id)
    try {
      await api(`/master/workproof/${encodeURIComponent(id)}`, { method: 'DELETE' })
      invalidateCache('/workproof')
      setConfirming(null)
      result.retry()
      toast('Work proof removed.')
    } catch (failure) {
      setError(failure.message)
    } finally {
      setBusy('')
    }
  }

  return (
    <>
      <Heading title="Manage Work Proof" />
      <form className="admin-card admin-form admin-work-form" onSubmit={submit}>
        <div className="admin-form-grid">
          <label className="form-field">Video title<input name="title" maxLength={200} required /></label>
          <label className="form-field">YouTube URL<input name="youtubeUrl" type="url" required /></label>
        </div>
        <label className="form-field">Description<textarea name="description" rows="2" maxLength={1000} /></label>
        <div><button className="btn btn-primary" disabled={Boolean(busy)}>{busy === 'publish' ? 'Publishing…' : 'Publish work proof'}</button></div>
      </form>
      {error && <p className="admin-error" role="alert">{error}</p>}
      <AdminData result={result}>
        {({ data = [] }) => data.length ? (
          <div className="admin-card admin-list">
            {data.map((proof) => {
              const video = youtubeId(proof.youtubeUrl)
              return (
                <div className="admin-row" key={proof._id}>
                  <div className="admin-row-label"><strong>{proof.title}</strong>{proof.description && <small>{proof.description}</small>}</div>
                  {video && <a className="btn btn-secondary" href={`https://www.youtube.com/watch?v=${video}`} target="_blank" rel="noreferrer">Watch video</a>}
                  {confirming === proof._id ? (
                    <div className="admin-actions">
                      <button className="btn btn-secondary" type="button" disabled={Boolean(busy)} onClick={() => setConfirming(null)}>Cancel</button>
                      <button className="btn admin-delete" type="button" disabled={Boolean(busy)} onClick={() => remove(proof._id)}>{busy === proof._id ? 'Removing…' : 'Confirm removal'}</button>
                    </div>
                  ) : <button className="btn admin-delete" type="button" disabled={Boolean(busy)} onClick={() => setConfirming(proof._id)}>Remove video</button>}
                </div>
              )
            })}
          </div>
        ) : <Empty>No work proof videos published yet.</Empty>}
      </AdminData>
    </>
  )
}

function normalizeAdminComplaintStatus(status) {
  return status === 'Under Review' ? 'In Progress' : (status || 'Pending')
}

export function AdminComplaints() {
  const { user } = useAuth()
  const perms = getUserPermissions(user)
  const [params, setParams] = useSearchParams()
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const page = Math.max(1, Number.parseInt(params.get('page') ?? '1', 10) || 1)
  const result = useRequest(`/master/complaints?page=${page}&limit=20`)

  return (
    <>
      <Heading
        title="Service Complaints Dashboard"
        action={!perms.canManageComplaints ? <span className="admin-readonly-pill"><Eye size={14} aria-hidden="true" /> View only (Sales Manager)</span> : null}
      />
      <AdminData result={result}>
        {({ complaints = [], pagination }) => {
          const total = pagination?.totalComplaints ?? complaints.length
          const pending = complaints.filter((c) => normalizeAdminComplaintStatus(c.status) === 'Pending').length
          const inProgress = complaints.filter((c) => normalizeAdminComplaintStatus(c.status) === 'In Progress').length
          const resolved = complaints.filter((c) => normalizeAdminComplaintStatus(c.status) === 'Resolved').length
          const rejected = complaints.filter((c) => normalizeAdminComplaintStatus(c.status) === 'Rejected').length

          const filtered = complaints.filter((complaint) => {
            const st = normalizeAdminComplaintStatus(complaint.status)
            if (statusFilter !== 'All' && st !== statusFilter) return false
            if (!search.trim()) return true
            return matches(
              search,
              formatComplaintId(complaint),
              complaint.complaintType,
              complaint.customerName,
              complaint.customerEmail,
              complaint.customerPhone,
              complaint.userId?.userName,
              complaint.userId?.email,
              complaint.productName,
              complaint.productCategory,
              complaint.quotationId,
              complaint.description,
            )
          })

          return (
            <>
              <div className="admin-metrics">
                <div className="admin-card admin-metric"><strong>{total}</strong><span>Total tickets</span></div>
                <div className="admin-card admin-metric"><strong>{pending}</strong><span>Pending</span></div>
                <div className="admin-card admin-metric"><strong>{inProgress}</strong><span>In Progress</span></div>
                <div className="admin-card admin-metric"><strong>{resolved}</strong><span>Resolved</span></div>
                <div className="admin-card admin-metric"><strong>{rejected}</strong><span>Rejected</span></div>
              </div>
              <div className="admin-complaint-tools">
                <Search label="Search by Complaint ID, phone, customer, product" value={search} change={setSearch} />
                <div className="filter-pills" aria-label="Filter complaints by status">
                  {['All', ...COMPLAINT_STATUSES].map((status) => (
                    <button key={status} type="button" aria-pressed={statusFilter === status} onClick={() => setStatusFilter(status)}>
                      {status}
                    </button>
                  ))}
                </div>
              </div>
              {filtered.length ? <div className="admin-records">
                {filtered.map((complaint) => {
                  const displayName = complaint.customerName || complaint.userId?.userName || complaint.customerEmail || 'Customer'
                  const imgCount = complaint.attachments?.images?.length || 0
                  const vidCount = complaint.attachments?.videos?.length || 0
                  return (
                    <Link className="admin-card admin-record admin-complaint-card" key={complaint._id} to={`/admin/complaints/${encodeURIComponent(complaint._id)}`}>
                      <div className="admin-record-head">
                        <div>
                          <span className="admin-ticket-ref">{formatComplaintId(complaint)}</span>
                          {complaint.isGuest && <span className="admin-guest-pill">Guest</span>}
                          <h2>{complaint.complaintType}</h2>
                          <p>{displayName}{complaint.customerPhone ? ` · ${complaint.customerPhone}` : ''} · {date(complaint.createdAt)}</p>
                        </div>
                        <Badge status={normalizeAdminComplaintStatus(complaint.status)} />
                      </div>
                      <p className="admin-record-text">{complaint.description}</p>
                      <dl className="admin-details">
                        {complaint.productCategory && <Detail label="Category">{complaint.productCategory}</Detail>}
                        {complaint.productName && <Detail label="Product">{complaint.productName}</Detail>}
                        {complaint.quotationId && <Detail label="Product Number">{complaint.quotationId}</Detail>}
                      </dl>
                      {(imgCount > 0 || vidCount > 0) && (
                        <div className="admin-media-count">
                          {imgCount > 0 && <span><ImagePlus size={13} aria-hidden="true" /> {imgCount} photo{imgCount > 1 ? 's' : ''}</span>}
                          {vidCount > 0 && <span><Film size={13} aria-hidden="true" /> {vidCount} video{vidCount > 1 ? 's' : ''}</span>}
                        </div>
                      )}
                    </Link>
                  )
                })}
              </div> : <Empty>No matching service complaints found.</Empty>}
              {Boolean(pagination && (pagination.hasPrevPage || pagination.hasNextPage)) && (
                <nav className="admin-pagination" aria-label="Complaints pages">
                  <button className="btn btn-secondary" type="button" disabled={!pagination.hasPrevPage} onClick={() => setParams({ page: String(pagination.currentPage - 1) })}>Previous</button>
                  <span>Page {pagination.currentPage} of {Math.max(1, pagination.totalPages)}</span>
                  <button className="btn btn-secondary" type="button" disabled={!pagination.hasNextPage} onClick={() => setParams({ page: String(pagination.currentPage + 1) })}>Next</button>
                </nav>
              )}
            </>
          )
        }}
      </AdminData>
    </>
  )
}

export function AdminComplaintDetail() {
  const { user } = useAuth()
  const perms = getUserPermissions(user)
  const { id } = useParams()
  const validId = id && /^[a-f\d]{24}$/i.test(id)
  const result = useRequest(validId ? `/master/complaints/${encodeURIComponent(id)}` : null)

  return (
    <>
      <Heading title="Service Complaint Details" action={<Link className="btn btn-secondary" to="/admin/complaints">Back to Complaints</Link>} />
      {validId ? <AdminData result={result}>
        {({ complaint }) => complaint ? <ComplaintRecord key={id} complaint={complaint} canManage={perms.canManageComplaints} /> : <Empty>Complaint not found.</Empty>}
      </AdminData> : <Empty>Invalid complaint ID.</Empty>}
    </>
  )
}

function ComplaintRecord({ complaint, canManage = false }) {
  const initialStatus = normalizeAdminComplaintStatus(complaint.status)
  const [status, setStatus] = useState(initialStatus)
  const [resolutionNote, setResolutionNote] = useState(complaint.resolutionNote || '')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const toast = useToast()
  const navigate = useNavigate()
  const customer = complaint.userId
  const name = complaint.customerName || customer?.userName || 'Guest Customer'
  const email = complaint.customerEmail || customer?.email || ''
  const phone = complaint.customerPhone || ''
  const address = complaint.customerAddress || customer?.city || ''
  const ref = formatComplaintId(complaint)
  const images = Array.isArray(complaint.attachments?.images) ? complaint.attachments.images : []
  const videos = Array.isArray(complaint.attachments?.videos) ? complaint.attachments.videos : []

  async function submit(event) {
    event.preventDefault()
    if (busy || !canManage) return
    setBusy(true)
    setError('')
    try {
      const response = await api(`/master/complaints/${encodeURIComponent(complaint._id)}/status`, {
        method: 'PATCH',
        body: { status, resolutionNote: resolutionNote.trim() },
      })
      toast(`Complaint ${ref} updated to ${response.complaint?.status ?? status}.`)
      navigate('/admin/complaints')
    } catch (failure) {
      setError(failure.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <article className="admin-card admin-record">
      <div className="admin-record-head">
        <div>
          <span className="admin-ticket-ref">{ref}</span>
          {complaint.isGuest && <span className="admin-guest-pill">Guest</span>}
          <h2>{complaint.complaintType}</h2>
          <p>Submitted on {date(complaint.createdAt)}</p>
        </div>
        <Badge status={initialStatus} />
      </div>
      <div className="admin-complaint-desc-box">
        <strong>Reported Issue</strong>
        <p className="admin-record-text">{complaint.description}</p>
      </div>
      <dl className="admin-details">
        <Detail label="Customer">{name}</Detail>
        {phone && <Detail label="Mobile"><a href={`tel:${phone}`}>{phone}</a></Detail>}
        {email && <Detail label="Email">{email}</Detail>}
        {address && <Detail label="Address / City">{address}</Detail>}
        <Detail label="Submitted">{date(complaint.createdAt)}</Detail>
        {complaint.productCategory && <Detail label="Product category">{complaint.productCategory}</Detail>}
        {complaint.productName && <Detail label="Product">{complaint.productName}</Detail>}
        {complaint.quotationId && <Detail label="Product Number">{complaint.quotationId}</Detail>}
      </dl>

      {(images.length > 0 || videos.length > 0) && (
        <div className="admin-media-section">
          {images.length > 0 && (
            <div>
              <strong>Attached Photos ({images.length})</strong>
              <div className="admin-media-grid">
                {images.map((src, idx) => {
                  const resolved = assetUrl(src)
                  return (
                    <a key={`${src}-${idx}`} href={resolved} target="_blank" rel="noopener noreferrer" className="admin-media-thumb">
                      <img src={resolved} alt={`Complaint photo ${idx + 1}`} loading="lazy" />
                    </a>
                  )
                })}
              </div>
            </div>
          )}
          {videos.length > 0 && (
            <div>
              <strong>Attached Videos ({videos.length})</strong>
              <div className="admin-video-grid">
                {videos.map((src, idx) => {
                  const resolved = assetUrl(src)
                  return (
                    <div key={`${src}-${idx}`} className="admin-video-item">
                      <video controls preload="metadata" playsInline src={resolved} />
                      <a href={resolved} target="_blank" rel="noopener noreferrer" className="btn btn-secondary">Open video #{idx + 1}</a>
                    </div>
                  )
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {email && (
        <div className="admin-actions" style={{ marginTop: 12 }}>
          <a className="btn btn-secondary" href={`mailto:${email}?subject=${encodeURIComponent(`Complaint ${ref} Update - Ezytek Clean`)}`}>
            Email customer
          </a>
        </div>
      )}

      {canManage ? (
        <form className="admin-form admin-inline-form" onSubmit={submit}>
          <StatusField label="Update complaint status" value={status} change={setStatus} options={COMPLAINT_STATUSES} disabled={busy} />
          <label className="form-field">Resolution / Support note (visible to customer on tracking)
            <textarea value={resolutionNote} onChange={(e) => setResolutionNote(e.target.value)} rows="3" maxLength={2000} placeholder="Add technician visit update, resolution details, or rejection reason…" disabled={busy} />
          </label>
          {error && <p className="admin-error" role="alert">{error}</p>}
          <div><button className="btn btn-primary" disabled={busy}>{busy ? 'Saving…' : 'Save status & note'}</button></div>
        </form>
      ) : (
        <div className="admin-inline-form">
          {complaint.resolutionNote && (
            <div className="admin-complaint-desc-box" style={{ marginBottom: 8 }}>
              <strong>Support Team Note</strong>
              <p className="admin-record-text">{complaint.resolutionNote}</p>
            </div>
          )}
          <span className="admin-readonly-pill"><Eye size={14} aria-hidden="true" /> Read-only access — only Admin or Support Manager can change complaint status.</span>
        </div>
      )}
    </article>
  )
}
