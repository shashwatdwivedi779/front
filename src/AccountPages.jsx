import { useEffect, useRef, useState } from 'react'
import {
  ArrowRight, BriefcaseBusiness, CheckCircle2, ChevronLeft, ChevronRight, ClipboardList, Clock,
  Copy, Film, Heart, ImagePlus, Info, LockKeyhole, LogOut, MessageCircle, MessageSquare, Package,
  PackageCheck, Phone, PlayCircle, Plus, Search, Shield, Trash2, Truck, UserRound, Wrench, X, XCircle,
} from 'lucide-react'
import { Link, Navigate, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { api, assetUrl } from './api'
import {
  COMPLAINT_STATUSES, formatComplaintId, formatQuotationId, getUserPermissions,
  PRODUCT_CATEGORIES, productSlugPath, QUOTE_STATUSES, SALES_PHONES, whatsappUrl,
} from './catalog'
import { useAuth, useToast } from './context'
import { useSeo } from './seo'
import { BackLink, Badge, Empty, Failure, Loading, dateLabel, money } from './shared'
import { useRequest } from './useRequest'

const accountLinks = [
  ['/complaints', 'My Complaints', MessageSquare],
  ['/quotes', 'My Quotations', ClipboardList],
  ['/orders', 'My Confirmed Orders', PackageCheck],
  ['/saved', 'Saved Equipment', Heart],
  ['/account/change-password', 'Change Password', LockKeyhole],
  ['/account/delete', 'Delete Account', Trash2],
]
const supportLinks = [
  ['/complaints', 'Service Complaints', Wrench],
  ['/track', 'Track Complaint / Quotation', Search],
  ['/workproof', 'See Our Work Videos', PlayCircle],
  ['/setup', 'Car-Washing Setup', Wrench],
  ['/info?topic=contact', 'Contact & WhatsApp Support', Phone],
  ['/info?topic=about', 'About Ezytek Clean', Info],
  ['/info?topic=industries', 'Industries Served', BriefcaseBusiness],
  ['/terms-and-conditions', 'Terms & Conditions', ClipboardList],
  ['/info?topic=shipping', 'Delivery Information', Truck],
  ['/privacy-policy', 'Privacy Policy', Shield],
]

function Menu({ links, label }) {
  return <nav className="account-links" aria-label={label}>
    {links.map(([to, text, Icon]) => <Link to={to} key={to}>
      <span className="menu-icon"><Icon size={17} aria-hidden="true" /></span>
      <span>{text}</span><ChevronRight size={16} aria-hidden="true" />
    </Link>)}
  </nav>
}

export function SignOutButton({ className = 'btn btn-danger' }) {
  const { logout } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()
  const [pending, setPending] = useState(false)

  async function signOut() {
    if (window.ezytekDesktop?.dialog?.confirm) {
      const confirmed = await window.ezytekDesktop.dialog.confirm({
        title: 'Sign out of Ezytek',
        message: 'Are you sure you want to sign out?',
        detail: 'Your encrypted desktop session will be cleared.',
        confirmLabel: 'Sign out',
        cancelLabel: 'Cancel',
      })
      if (!confirmed) return
    }
    setPending(true)
    try {
      await logout()
      toast('Signed out successfully.')
      navigate('/account', { replace: true })
    } catch (error) {
      toast(error.message, 'error')
    } finally {
      setPending(false)
    }
  }

  return <button type="button" className={className} onClick={signOut} disabled={pending}>
    <LogOut size={17} aria-hidden="true" /> {pending ? 'Signing out…' : 'Sign out'}
  </button>
}

export function AccountPage() {
  const { user, status, error, retry } = useAuth()
  useSeo({ title: 'My Account | Ezytek Clean', description: 'Manage your Ezytek Clean account, quotations, and orders.', canonical: '/account', noIndex: true })
  const isStaff = getUserPermissions(user).isStaff
  const details = useRequest(user && !isStaff ? '/user' : null)
  if (isStaff) return <Navigate to="/admin" replace />
  const profile = details.data?.data?.user || user
  return <section className="container account-page">
    <div className="page-heading"><div><h1>{user ? 'My Account' : 'Account & Support'}</h1>
      {user && <p className="muted">Welcome back, {user.userName}</p>}
    </div>{user && <SignOutButton />}</div>
    {status === 'loading' && <Loading label="Checking session…" />}
    {error && <Failure error={error} retry={retry} />}
    <div className="account-columns">
      <div className="account-stack">
        {!user && !error && status === 'ready' && <div className="form-panel account-prompt">
          <span className="menu-icon"><UserRound size={23} aria-hidden="true" /></span>
          <h2>Sign in to Ezytek Clean</h2>
          <p className="muted">Save your equipment shortlist, request quotations and track updates.</p>
          <Link to="/login" className="btn btn-primary">Sign in or create account <ArrowRight size={17} aria-hidden="true" /></Link>
        </div>}
        {profile && <>
          <div className="account-stats">
            <Link to="/saved"><span>Saved equipment</span><strong>{profile.card?.length ?? 0}</strong></Link>
            <Link to="/quotes"><span>Requested quotes</span><strong>{profile.brought?.length ?? 0}</strong></Link>
          </div>
          <div className="form-panel profile-panel">
            <h2>Profile Details</h2>
            <dl>{[['Name', profile.userName], ['Email', profile.email], ['City', profile.city || '—'], ['Account type', profile.role]].map(([label, value]) =>
              <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
          </div>
          <Menu links={accountLinks} label="Account activity" />
        </>}
      </div>
      <Menu links={supportLinks} label="Company & support" />
    </div>
  </section>
}

export function ChangePasswordPage() {
  useSeo({ title: 'Change Password | Ezytek Clean', description: 'Update your Ezytek Clean account password.', canonical: '/account/change-password', noIndex: true })
  const toast = useToast()
  const navigate = useNavigate()
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')

  async function submit(event) {
    event.preventDefault()
    if (pending) return
    const body = Object.fromEntries(new FormData(event.currentTarget))
    if (body.newPassword !== body.confirmPassword) {
      setError('Passwords must match.')
      return
    }
    setError('')
    setPending(true)
    try {
      await api('/user/change_pass', { method: 'POST', body })
      toast('Password updated.')
      navigate('/account')
    } catch (error) {
      setError(error.message)
    } finally {
      setPending(false)
    }
  }

  return <section className="container account-page">
    <BackLink to="/account">Account</BackLink>
    <h1>Change Password</h1>
    <form className="form-panel form-stack" onSubmit={submit}>
      <p className="muted">Use at least six characters. Updating your password invalidates older sessions.</p>
      <label className="form-field">Current password<input name="currentPassword" type="password" autoComplete="current-password" required /></label>
      <label className="form-field">New password<input name="newPassword" type="password" autoComplete="new-password" minLength={6} maxLength={72} required /></label>
      <label className="form-field">Confirm new password<input name="confirmPassword" type="password" autoComplete="new-password" minLength={6} maxLength={72} required /></label>
      {error && <p className="form-error" role="alert">{error}</p>}
      <button className="btn btn-primary" disabled={pending}>{pending ? 'Updating…' : 'Update password'}</button>
    </form>
  </section>
}

export function DeleteAccountPage() {
  useSeo({ title: 'Delete Account | Ezytek Clean', description: 'Permanently delete your Ezytek Clean account via email OTP verification.', canonical: '/account/delete', noIndex: true })
  const { user, logout } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()
  const [otpSent, setOtpSent] = useState(false)
  const [otp, setOtp] = useState('')
  const [confirmed, setConfirmed] = useState(false)
  const [cooldown, setCooldown] = useState(0)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (cooldown <= 0) return
    const timer = setTimeout(() => setCooldown((c) => c - 1), 1000)
    return () => clearTimeout(timer)
  }, [cooldown])

  if (getUserPermissions(user).isStaff) return <Navigate to="/admin" replace />

  async function requestOtp() {
    if (pending || cooldown > 0) return
    setPending(true)
    setError('')
    try {
      await api('/user/delete-account/send-otp', { method: 'POST' })
      setOtpSent(true)
      setCooldown(30)
      toast('Account deletion OTP sent to your email.')
    } catch (failure) {
      setError(failure.message)
    } finally {
      setPending(false)
    }
  }

  async function confirmDelete(event) {
    event.preventDefault()
    if (pending) return
    if (!/^\d{6}$/.test(otp.trim())) {
      setError('Enter the 6-digit verification OTP sent to your email.')
      return
    }
    if (!confirmed) {
      setError('Please confirm that you understand this action is permanent.')
      return
    }
    setPending(true)
    setError('')
    try {
      await api('/user/delete-account/confirm', { method: 'POST', body: { otp: otp.trim() } })
      try { await logout() } catch { /* Session already cleared on backend */ }
      toast('Your account has been permanently deleted.')
      navigate('/', { replace: true })
    } catch (failure) {
      setError(failure.message)
    } finally {
      setPending(false)
    }
  }

  return <section className="container account-page">
    <BackLink to="/account">Account</BackLink>
    <h1>Delete Account</h1>
    <div className="form-panel form-stack">
      <p className="muted">
        Deleting your account permanently removes your profile ({user?.email}), saved equipment shortlist, quotation requests, service complaints, and active sessions. This action cannot be undone.
      </p>
      {!otpSent ? (
        <>
          {error && <p className="form-error" role="alert">{error}</p>}
          <button type="button" className="btn btn-danger" disabled={pending} onClick={requestOtp}>
            {pending ? 'Sending OTP…' : 'Send verification OTP to my email'}
          </button>
        </>
      ) : (
        <form className="form-stack" onSubmit={confirmDelete}>
          <p className="muted">Enter the 6-digit OTP sent to <strong>{user?.email}</strong> (valid for 5 minutes).</p>
          <label className="form-field">6-digit verification OTP
            <input
              value={otp}
              onChange={(event) => setOtp(event.target.value.replace(/\D/g, '').slice(0, 6))}
              inputMode="numeric"
              pattern="[0-9]{6}"
              maxLength={6}
              placeholder="123456"
              disabled={pending}
              required
            />
          </label>
          <label className="auth-terms-check">
            <input type="checkbox" checked={confirmed} onChange={(event) => setConfirmed(event.target.checked)} disabled={pending} required />
            <span>I understand my account and associated data will be permanently deleted.</span>
          </label>
          {error && <p className="form-error" role="alert">{error}</p>}
          <div className="srv-form-actions">
            <button className="btn btn-danger" disabled={pending}>{pending ? 'Deleting account…' : 'Permanently delete account'}</button>
            <button type="button" className="btn btn-secondary" disabled={pending || cooldown > 0} onClick={requestOtp}>
              {cooldown > 0 ? `Resend OTP in ${cooldown}s` : 'Resend OTP'}
            </button>
          </div>
        </form>
      )}
    </div>
  </section>
}

function QuoteRecord({ quote }) {
  const reference = formatQuotationId(quote)
  const product = typeof quote.product === 'object' ? quote.product : null
  const customerName = quote.name || quote.companyName || ''
  const issue = new URLSearchParams({
    productName: quote.productName,
    category: product?.category || '',
  })

  return <article className="record-card">
    <div className="record-top"><div><strong>{reference}</strong><p className="muted">{dateLabel(quote.createdAt)}</p></div><Badge>{quote.status}</Badge></div>
    <div className="record-top record-title"><h2>{quote.productName}</h2><strong>{money(quote.totalPrice)}</strong></div>
    {product?.category && <p className="muted">{product.category}</p>}
    <dl className="record-fields">
      {customerName && <div><dt>Name</dt><dd>{customerName}</dd></div>}
      <div><dt>Qty</dt><dd>{quote.quantity}</dd></div><div><dt>Phone</dt><dd>{quote.phone}</dd></div><div><dt>Email</dt><dd>{quote.email}</dd></div>
    </dl>
    <details className="record-details">
      <summary>View request details</summary>
      {customerName && <p><strong>Name</strong> {customerName}</p>}
      <p><strong>Your requirements</strong> {quote.message || 'No additional requirements provided.'}</p>
      {quote.adminNotes && <p><strong>Team update</strong> {quote.adminNotes}</p>}
      <div className="text-links">
        <Link to={'/complaints/new?' + issue}>Report a product issue</Link>
        {product?._id && <Link to={productSlugPath(product)}>View equipment</Link>}
        <Link to={`/track?type=quotation&id=${encodeURIComponent(reference)}`}>Track status</Link>
        <a href={whatsappUrl(undefined, 'Hello, I would like an update on quotation ' + reference + '.')} target="_blank" rel="noopener noreferrer">Contact our team</a>
      </div>
    </details>
  </article>
}

export function QuotesPage({ orders = false }) {
  useSeo({
    title: orders ? 'My Orders | Ezytek Clean' : 'My Quotations | Ezytek Clean',
    description: 'Track your Ezytek Clean equipment quotations and confirmed orders.',
    canonical: orders ? '/orders' : '/quotes',
    noIndex: true,
  })
  const location = useLocation()
  const [filter, setFilter] = useState('All')
  const request = useRequest(orders ? '/user/orders' : '/user/quotes')
  const { retry } = request

  useEffect(() => {
    function handlePageShow(event) {
      if (event.persisted) retry()
    }
    window.addEventListener('pageshow', handlePageShow)
    return () => window.removeEventListener('pageshow', handlePageShow)
  }, [retry])

  const fetchedRecords = Array.isArray(request.data?.data) ? request.data.data : []
  const recentQuote = !orders && location.state?.recentQuote?._id ? location.state.recentQuote : null
  const records = recentQuote && !fetchedRecords.some((item) => item._id === recentQuote._id)
    ? [recentQuote, ...fetchedRecords]
    : fetchedRecords
  const quotes = orders ? records.filter(({ status }) => ['Approved', 'Completed'].includes(status))
    : records.filter(({ status }) => filter === 'All' || filter === status)

  return <section className="container account-page">
    <BackLink to="/account">Account</BackLink>
    <h1>{orders ? 'My Orders' : 'My Quotations'}</h1>
    {!orders && <div className="filter-pills" aria-label="Quotation status">
      {['All', ...QUOTE_STATUSES].map((status) => <button key={status} type="button" aria-pressed={filter === status}
        onClick={() => setFilter(status)}>{status}</button>)}
    </div>}
    {request.loading && records.length === 0 && <Loading />}
    {request.error && records.length === 0 && <Failure error={request.error} retry={request.retry} />}
    {(!request.loading || records.length > 0) && (!request.error || records.length > 0) && (quotes.length === 0
      ? <Empty text={orders ? 'No confirmed orders yet.' : 'No quotations here yet.'}><Link to="/catalog" className="btn btn-primary">Browse equipment</Link></Empty>
      : <div className="record-list">{quotes.map((quote) => <QuoteRecord key={quote._id} quote={quote} />)}</div>)}
  </section>
}

const complaintTypes = [
  { value: 'Product / Parts Issue', label: 'Product / Parts Issue', hint: 'Equipment defect, damaged part or machine warranty support', icon: Package },
  { value: 'Technical Complaint', label: 'Technical Issue', hint: 'Machine malfunction, pressure drop, electrical or PLC support', icon: Wrench },
  { value: 'Other', label: 'Other Service Request', hint: 'Installation guidance, maintenance visit or general service', icon: MessageSquare },
]
const complaintProgressSteps = ['Pending', 'In Progress', 'Resolved']
const MAX_COMPLAINT_IMAGES = 5
const MAX_COMPLAINT_VIDEOS = 2
const MAX_MEDIA_BYTES = 15 * 1024 * 1024
const IMAGE_ACCEPT = 'image/jpeg,image/png,image/webp,image/gif,image/heic,image/heif'
const VIDEO_ACCEPT = 'video/mp4,video/webm,video/quicktime,video/3gpp,.mp4,.webm,.mov,.3gp'

function formatFileSize(bytes) {
  if (!Number.isFinite(bytes) || bytes <= 0) return ''
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

function normalizeStatusDisplay(status) {
  return status === 'Under Review' ? 'In Progress' : (status || 'Pending')
}

function ComplaintStepper({ status }) {
  const displayStatus = normalizeStatusDisplay(status)
  if (displayStatus === 'Rejected') {
    return (
      <div className="srv-stepper is-rejected" role="status">
        <XCircle size={15} aria-hidden="true" />
        <span>This service ticket was marked as <strong>Rejected</strong>. Contact support on WhatsApp if you need clarification.</span>
      </div>
    )
  }
  const activeIndex = Math.max(0, complaintProgressSteps.indexOf(displayStatus))
  return (
    <ol className="srv-stepper srv-stepper-3" aria-label="Service ticket progress">
      {complaintProgressSteps.map((step, index) => {
        const done = index < activeIndex
        const current = index === activeIndex
        return (
          <li key={step} className={'srv-step' + (done ? ' is-done' : '') + (current ? ' is-current' : '')}>
            <span className="srv-step-dot" aria-hidden="true">{done ? <CheckCircle2 size={13} /> : index + 1}</span>
            <span>{step}</span>
          </li>
        )
      })}
    </ol>
  )
}

function ComplaintAttachmentsView({ attachments }) {
  const images = Array.isArray(attachments?.images) ? attachments.images : []
  const videos = Array.isArray(attachments?.videos) ? attachments.videos : []
  if (!images.length && !videos.length) return null
  return (
    <div className="srv-attachments">
      {images.length > 0 && (
        <div>
          <span className="srv-attach-label">Attached Photos ({images.length})</span>
          <div className="srv-image-grid">
            {images.map((src, idx) => {
              const resolved = assetUrl(src)
              return (
                <a key={`${src}-${idx}`} href={resolved} target="_blank" rel="noopener noreferrer" className="srv-image-thumb" title="View full photo">
                  <img src={resolved} alt={`Complaint photo ${idx + 1}`} loading="lazy" />
                </a>
              )
            })}
          </div>
        </div>
      )}
      {videos.length > 0 && (
        <div>
          <span className="srv-attach-label">Attached Videos ({videos.length})</span>
          <div className="srv-video-grid">
            {videos.map((src, idx) => {
              const resolved = assetUrl(src)
              return (
                <div key={`${src}-${idx}`} className="srv-video-card">
                  <video controls preload="metadata" playsInline className="srv-video-player" src={resolved}>
                    Your browser cannot play this video.
                  </video>
                  <a href={resolved} target="_blank" rel="noopener noreferrer" className="public-inline">Open video #{idx + 1}</a>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}

function QuickTrackWidget({ initialType = 'complaint', initialId = '', compact = false }) {
  const [kind, setKind] = useState(initialType)
  const [trackId, setTrackId] = useState(initialId)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState(null)

  async function runLookup(targetKind, targetId) {
    const clean = String(targetId || '').trim()
    if (!clean) {
      setError('Enter your Complaint ID (e.g. CMP-...) or Quotation ID (e.g. QT-...).')
      return
    }
    let resolvedKind = targetKind
    if (/^CMP-/i.test(clean)) resolvedKind = 'complaint'
    else if (/^QT-/i.test(clean)) resolvedKind = 'quotation'
    setKind(resolvedKind)
    setBusy(true)
    setError('')
    setResult(null)
    try {
      const endpoint = resolvedKind === 'quotation'
        ? `/track/quotation/${encodeURIComponent(clean)}`
        : `/track/complaint/${encodeURIComponent(clean)}`
      const response = await api(endpoint)
      setResult({ kind: resolvedKind, data: response.data })
    } catch (failure) {
      setError(failure.message)
    } finally {
      setBusy(false)
    }
  }

  useEffect(() => {
    if (initialId) runLookup(initialType, initialId)
  }, [initialType, initialId])

  function submit(event) {
    event.preventDefault()
    runLookup(kind, trackId)
  }

  return (
    <div className={'form-panel srv-track-panel' + (compact ? ' is-compact' : '')}>
      <div className="srv-track-head">
        <div>
          <h2>Track Status</h2>
          <p className="muted">Enter your Complaint ID (<code>CMP-…</code>) or Quotation ID (<code>QT-…</code>) to check live progress.</p>
        </div>
        <div className="mode-tabs srv-track-tabs" role="tablist" aria-label="Tracking type">
          <button type="button" aria-pressed={kind === 'complaint'} onClick={() => { setKind('complaint'); setError(''); setResult(null) }}>Complaint</button>
          <button type="button" aria-pressed={kind === 'quotation'} onClick={() => { setKind('quotation'); setError(''); setResult(null) }}>Quotation</button>
        </div>
      </div>
      <form className="srv-track-form" onSubmit={submit}>
        <input
          type="search"
          value={trackId}
          onChange={(e) => setTrackId(e.target.value)}
          placeholder={kind === 'quotation' ? 'QT-20261228-AB12CD' : 'CMP-20261228-AB12CD'}
          aria-label="Tracking ID"
          disabled={busy}
          required
        />
        <button className="btn btn-primary" disabled={busy}>
          <Search size={15} aria-hidden="true" /> {busy ? 'Checking…' : 'Track'}
        </button>
      </form>
      {error && <p className="form-error" role="alert" style={{ marginTop: 10 }}>{error}</p>}
      {result?.kind === 'complaint' && result.data && (
        <article className="record-card srv-track-result">
          <div className="record-top">
            <div className="srv-ticket-title">
              <span className="srv-ticket-ref">{result.data.complaintId}</span>
              <h3>{result.data.complaintType}</h3>
              {result.data.createdAt && <p className="muted">Submitted on {dateLabel(result.data.createdAt)}</p>}
            </div>
            <Badge>{normalizeStatusDisplay(result.data.status)}</Badge>
          </div>
          <ComplaintStepper status={result.data.status} />
          <p className="record-note srv-ticket-desc">{result.data.description}</p>
          <dl className="record-fields srv-ticket-meta">
            {result.data.customerName && <div><dt>Customer</dt><dd>{result.data.customerName}</dd></div>}
            {result.data.customerPhone && <div><dt>Mobile</dt><dd>{result.data.customerPhone}</dd></div>}
            {result.data.productCategory && <div><dt>Category</dt><dd>{result.data.productCategory}</dd></div>}
            {result.data.productName && <div><dt>Product</dt><dd>{result.data.productName}</dd></div>}
            {result.data.quotationId && <div><dt>Product Number</dt><dd>{result.data.quotationId}</dd></div>}
          </dl>
          {result.data.resolutionNote && (
            <div className="srv-resolution-box">
              <strong>Support Team Update</strong>
              <p>{result.data.resolutionNote}</p>
            </div>
          )}
          <ComplaintAttachmentsView attachments={result.data.attachments} />
        </article>
      )}
      {result?.kind === 'quotation' && result.data && (
        <article className="record-card srv-track-result">
          <div className="record-top">
            <div className="srv-ticket-title">
              <span className="srv-ticket-ref">{result.data.quotationId}</span>
              <h3>{result.data.productName}</h3>
              {result.data.createdAt && <p className="muted">Requested on {dateLabel(result.data.createdAt)}</p>}
            </div>
            <Badge>{result.data.status}</Badge>
          </div>
          <dl className="record-fields srv-ticket-meta">
            {result.data.name && <div><dt>Name</dt><dd>{result.data.name}</dd></div>}
            {result.data.phone && <div><dt>Phone</dt><dd>{result.data.phone}</dd></div>}
            <div><dt>Quantity</dt><dd>{result.data.quantity}</dd></div>
            <div><dt>Estimated Total</dt><dd>{money(result.data.totalPrice)}</dd></div>
          </dl>
          {result.data.adminNotes && (
            <div className="srv-resolution-box">
              <strong>Sales Team Update</strong>
              <p>{result.data.adminNotes}</p>
            </div>
          )}
        </article>
      )}
    </div>
  )
}

export function TrackStatusPage() {
  useSeo({
    title: 'Track Complaint or Quotation Status | Ezytek Clean',
    description: 'Check live status of your Ezytek Clean service complaint or equipment quotation using your unique ID without signing in.',
    canonical: '/track',
  })
  const [params] = useSearchParams()
  const initialType = params.get('type') === 'quotation' ? 'quotation' : 'complaint'
  const initialId = params.get('id') || ''

  return <section className="container account-page srv-dashboard">
    <BackLink to="/complaints">Service Complaints</BackLink>
    <div className="srv-hero-head">
      <div>
        <span className="srv-kicker"><Search size={13} aria-hidden="true" /> Live Status Tracker</span>
        <h1>Track Complaint &amp; Quotation</h1>
        <p className="muted">Check real-time progress for any Ezytek Clean service ticket or quotation request using its unique ID.</p>
      </div>
      <div className="srv-hero-actions">
        <Link className="btn btn-primary" to="/complaints/new"><Plus size={16} aria-hidden="true" /> Register complaint</Link>
        <Link className="btn btn-secondary" to="/catalog">Browse equipment</Link>
      </div>
    </div>
    <QuickTrackWidget initialType={initialType} initialId={initialId} />
  </section>
}

export function ComplaintsPage() {
  useSeo({
    title: 'Service Complaint Center | Ezytek Clean',
    description: 'Register a service complaint with photos or videos and track live ticket resolution progress with Ezytek Clean.',
    canonical: '/complaints',
  })
  const { user } = useAuth()
  const isStaff = getUserPermissions(user).isStaff
  const [page, setPage] = useState(1)
  const [statusFilter, setStatusFilter] = useState('All')
  const [search, setSearch] = useState('')
  const request = useRequest(user && !isStaff ? '/user/complaints?page=' + page + '&limit=20' : null)
  const complaints = request.data?.complaints || []
  const pagination = request.data?.pagination

  const totalCount = pagination?.totalComplaints ?? complaints.length
  const pendingCount = complaints.filter((c) => normalizeStatusDisplay(c.status) === 'Pending').length
  const progressCount = complaints.filter((c) => normalizeStatusDisplay(c.status) === 'In Progress').length
  const resolvedCount = complaints.filter((c) => normalizeStatusDisplay(c.status) === 'Resolved').length

  const query = search.trim().toLowerCase()
  const filtered = complaints.filter((c) => {
    const normalized = normalizeStatusDisplay(c.status)
    if (statusFilter !== 'All' && normalized !== statusFilter) return false
    if (!query) return true
    return [formatComplaintId(c), c.complaintType, c.productName, c.productCategory, c.quotationId, c.description]
      .some((val) => String(val || '').toLowerCase().includes(query))
  })

  const serviceWaHref = whatsappUrl(SALES_PHONES[0].whatsapp, 'Hello Ezytek Clean Service Team, I need assistance with my equipment.')

  return <section className="container account-page srv-dashboard">
    {user && <BackLink to={isStaff ? '/admin' : '/account'}>{isStaff ? 'Staff Panel' : 'Account'}</BackLink>}
    <div className="srv-top-bar">
      <div className="srv-top-copy">
        <span className="srv-kicker"><Wrench size={12} aria-hidden="true" /> Ezytek Service Desk</span>
        <h1>Service Complaints</h1>
        <p className="muted">Submit product or technical issues with photos &amp; videos, or track any ticket live by ID.</p>
      </div>
      <div className="srv-hero-actions">
        <Link className="btn btn-primary" to="/complaints/new"><Plus size={15} aria-hidden="true" /> Register complaint</Link>
        {isStaff && <Link className="btn btn-secondary" to="/admin/complaints">Manage all tickets</Link>}
        <a className="btn btn-secondary" href={serviceWaHref} target="_blank" rel="noopener noreferrer">
          <MessageCircle size={15} aria-hidden="true" /> WhatsApp
        </a>
      </div>
    </div>

    {!user ? (
      <div className="srv-guest-grid">
        <QuickTrackWidget compact />
        <aside className="form-panel srv-side-guide" aria-label="Service complaint guide">
          <h2>How Service Support Works</h2>
          <ol className="srv-guide-list">
            <li><strong>Submit without login:</strong> Share product details, mobile number, and optional photos or videos.</li>
            <li><strong>Get a unique ID:</strong> Receive a <code>CMP-…</code> ticket ID immediately after submission.</li>
            <li><strong>Track anytime:</strong> Check real-time status updates and support notes right here.</li>
          </ol>
          <div className="srv-side-foot">
            <span className="muted">Have an account?</span>
            <Link className="public-inline" to="/login">Sign in to view history <ArrowRight size={14} aria-hidden="true" /></Link>
          </div>
        </aside>
      </div>
    ) : (
      <QuickTrackWidget compact />
    )}

    {user && !isStaff && (
      <>
        <div className="srv-kpi-grid" aria-label="Service complaint summary">
          <div className="srv-kpi-card">
            <span className="srv-kpi-icon is-total"><ClipboardList size={18} aria-hidden="true" /></span>
            <div><strong>{totalCount}</strong><span>My Total Tickets</span></div>
          </div>
          <div className="srv-kpi-card">
            <span className="srv-kpi-icon is-pending"><Clock size={18} aria-hidden="true" /></span>
            <div><strong>{pendingCount}</strong><span>Pending</span></div>
          </div>
          <div className="srv-kpi-card">
            <span className="srv-kpi-icon is-progress"><Wrench size={18} aria-hidden="true" /></span>
            <div><strong>{progressCount}</strong><span>In Progress</span></div>
          </div>
          <div className="srv-kpi-card">
            <span className="srv-kpi-icon is-resolved"><CheckCircle2 size={18} aria-hidden="true" /></span>
            <div><strong>{resolvedCount}</strong><span>Resolved</span></div>
          </div>
        </div>

        <div className="srv-toolbar">
          <label className="srv-search">
            <Search size={16} aria-hidden="true" />
            <input
              type="search"
              placeholder="Search by Complaint ID, product name, product number…"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </label>
          <div className="filter-pills" aria-label="Filter complaints by status">
            {['All', ...COMPLAINT_STATUSES].map((status) => (
              <button key={status} type="button" aria-pressed={statusFilter === status} onClick={() => setStatusFilter(status)}>
                {status}
              </button>
            ))}
          </div>
        </div>

        {request.loading && <Loading />}
        {request.error && <Failure error={request.error} retry={request.retry} />}
        {!request.loading && !request.error && (filtered.length === 0
          ? <Empty text={complaints.length ? 'No complaints match your filter.' : 'You have not raised any service complaints yet.'}>
              {complaints.length
                ? <button type="button" className="btn btn-secondary" onClick={() => { setStatusFilter('All'); setSearch('') }}>Clear filters</button>
                : <Link className="btn btn-primary" to="/complaints/new"><Plus size={16} aria-hidden="true" /> Register your first complaint</Link>}
            </Empty>
          : <div className="record-list srv-ticket-list">{filtered.map((complaint) => {
              const ref = formatComplaintId(complaint)
              const displayStatus = normalizeStatusDisplay(complaint.status)
              const followUpHref = whatsappUrl(
                SALES_PHONES[0].whatsapp,
                `Hello Ezytek Service Team, I would like an update on Complaint ${ref}` +
                  (complaint.productName ? ` for ${complaint.productName}` : '') +
                  (complaint.quotationId ? ` (Product No: ${complaint.quotationId})` : '') + '.'
              )
              return (
                <article className="record-card srv-ticket-card" key={complaint._id}>
                  <div className="record-top">
                    <div className="srv-ticket-title">
                      <span className="srv-ticket-ref">{ref}</span>
                      <h2>{complaint.complaintType}</h2>
                      {complaint.createdAt && <p className="muted">Submitted on {dateLabel(complaint.createdAt)}</p>}
                    </div>
                    <Badge>{displayStatus}</Badge>
                  </div>
                  <ComplaintStepper status={displayStatus} />
                  <p className="record-note srv-ticket-desc">{complaint.description}</p>
                  <dl className="record-fields srv-ticket-meta">
                    {complaint.customerPhone && <div><dt>Mobile</dt><dd>{complaint.customerPhone}</dd></div>}
                    {complaint.productCategory && <div><dt>Category</dt><dd>{complaint.productCategory}</dd></div>}
                    {complaint.productName && <div><dt>Product Name</dt><dd>{complaint.productName}</dd></div>}
                    {complaint.quotationId && <div><dt>Product Number</dt><dd>{complaint.quotationId}</dd></div>}
                  </dl>
                  {complaint.resolutionNote && (
                    <div className="srv-resolution-box">
                      <strong>Support Team Update</strong>
                      <p>{complaint.resolutionNote}</p>
                    </div>
                  )}
                  <ComplaintAttachmentsView attachments={complaint.attachments} />
                  <div className="srv-ticket-footer">
                    <a className="public-inline" href={followUpHref} target="_blank" rel="noopener noreferrer">
                      <MessageCircle size={15} aria-hidden="true" /> Follow up on WhatsApp
                    </a>
                  </div>
                </article>
              )
            })}</div>)}
        {(page > 1 || pagination?.hasNextPage) && <nav className="record-pager" aria-label="Complaint pages">
          <button className="btn btn-secondary" disabled={page <= 1 || request.loading} onClick={() => setPage(page - 1)}><ChevronLeft size={16} aria-hidden="true" /> Previous</button>
          <span>Page {page}{pagination?.totalPages > 0 && ' of ' + pagination.totalPages}</span>
          <button className="btn btn-secondary" disabled={!pagination?.hasNextPage || request.loading} onClick={() => setPage(page + 1)}>Next <ChevronRight size={16} aria-hidden="true" /></button>
        </nav>}
      </>
    )}
  </section>
}

export function NewComplaintPage() {
  useSeo({
    title: 'Register Service Complaint | Ezytek Clean',
    description: 'Report a product or technical support issue to Ezytek Clean with photos and videos. No account required.',
    canonical: '/complaints/new',
  })
  const { user } = useAuth()
  const [params] = useSearchParams()
  const [type, setType] = useState('Product / Parts Issue')
  const [imageFiles, setImageFiles] = useState([])
  const [imagePreviews, setImagePreviews] = useState([])
  const [videoFiles, setVideoFiles] = useState([])
  const [submittedTicket, setSubmittedTicket] = useState(null)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  const imageInputRef = useRef(null)
  const videoInputRef = useRef(null)
  const toast = useToast()

  const isGuest = !user
  const needsProductFields = type === 'Product / Parts Issue' || type === 'Product Complaint'

  useEffect(() => {
    if (!imageFiles.length) {
      setImagePreviews([])
      return undefined
    }
    const urls = imageFiles.map((file) => URL.createObjectURL(file))
    setImagePreviews(urls)
    return () => urls.forEach((url) => URL.revokeObjectURL(url))
  }, [imageFiles])

  function handleImagesChange(event) {
    const incoming = Array.from(event.target.files ?? [])
    if (!incoming.length) return
    const combined = [...imageFiles, ...incoming]
    if (combined.length > MAX_COMPLAINT_IMAGES) {
      setError(`You can upload up to ${MAX_COMPLAINT_IMAGES} images per complaint.`)
      return
    }
    const oversized = incoming.find((f) => f.size > MAX_MEDIA_BYTES)
    if (oversized) {
      setError(`Image "${oversized.name}" exceeds the 15 MB limit.`)
      return
    }
    setError('')
    setImageFiles(combined)
    if (imageInputRef.current) imageInputRef.current.value = ''
  }

  function handleVideosChange(event) {
    const incoming = Array.from(event.target.files ?? [])
    if (!incoming.length) return
    const combined = [...videoFiles, ...incoming]
    if (combined.length > MAX_COMPLAINT_VIDEOS) {
      setError(`You can upload up to ${MAX_COMPLAINT_VIDEOS} videos per complaint.`)
      return
    }
    const oversized = incoming.find((f) => f.size > MAX_MEDIA_BYTES)
    if (oversized) {
      setError(`Video "${oversized.name}" exceeds the 15 MB limit.`)
      return
    }
    setError('')
    setVideoFiles(combined)
    if (videoInputRef.current) videoInputRef.current.value = ''
  }

  async function copyTicketId(id) {
    try {
      await navigator.clipboard.writeText(id)
      toast('Complaint ID copied to clipboard.')
    } catch {
      toast('Complaint ID: ' + id)
    }
  }

  async function submit(event) {
    event.preventDefault()
    if (pending) return
    const raw = Object.fromEntries(Array.from(new FormData(event.currentTarget), ([key, value]) => [key, typeof value === 'string' ? value.trim() : value]))
    const phoneDigits = String(raw.customerPhone || '').replace(/\D/g, '')
    if (phoneDigits.length < 7 || phoneDigits.length > 15) {
      setError('Please enter a valid mobile number (7–15 digits).')
      return
    }
    if (isGuest) {
      if (!raw.customerName || raw.customerName.length < 2) {
        setError('Please enter your full name.')
        return
      }
      if (!raw.customerEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(raw.customerEmail)) {
        setError('Please enter a valid email address.')
        return
      }
      if (!raw.customerAddress || raw.customerAddress.length < 4) {
        setError('Please enter your complete address.')
        return
      }
    }
    if (needsProductFields && (!raw.productCategory || !raw.productName || !raw.quotationId)) {
      setError('Please fill in Product Category, Product Name, and Product Number.')
      return
    }
    if (!raw.description || raw.description.length < 10) {
      setError('Please describe the issue in at least 10 characters.')
      return
    }

    const body = new FormData()
    body.append('complaintType', type)
    body.append('customerPhone', raw.customerPhone)
    body.append('description', raw.description)
    if (isGuest) {
      body.append('customerName', raw.customerName)
      body.append('customerEmail', raw.customerEmail)
      body.append('customerAddress', raw.customerAddress)
    }
    if (needsProductFields) {
      body.append('productCategory', raw.productCategory)
      body.append('productName', raw.productName)
      body.append('quotationId', raw.quotationId)
    }
    imageFiles.forEach((file) => body.append('images', file))
    videoFiles.forEach((file) => body.append('videos', file))

    setError('')
    setPending(true)
    try {
      const response = await api('/user/complaint', { method: 'POST', body })
      const saved = response.complaint || {}
      const ticketId = response.complaintId || formatComplaintId(saved)
      setSubmittedTicket({ ...saved, complaintId: ticketId })
      toast(`Complaint ${ticketId} registered successfully!`)
    } catch (failure) {
      setError(failure.message)
    } finally {
      setPending(false)
    }
  }

  if (submittedTicket) {
    const cid = submittedTicket.complaintId
    const waHref = whatsappUrl(
      SALES_PHONES[0].whatsapp,
      `Hello Ezytek Service Team, I have just registered Complaint ${cid}` +
        (submittedTicket.productName ? ` for ${submittedTicket.productName}` : '') +
        `. Mobile: ${submittedTicket.customerPhone || ''}.`
    )
    return <section className="container account-page srv-dashboard">
      <BackLink to="/complaints">Service Complaint Center</BackLink>
      <div className="form-panel srv-form-card srv-confirm-card">
        <span className="srv-kicker"><CheckCircle2 size={14} aria-hidden="true" /> Complaint Registered</span>
        <h1>Your service ticket is confirmed!</h1>
        <p className="muted">Save your unique Complaint ID below to track live updates anytime without logging in.</p>
        <div className="srv-id-banner">
          <div>
            <small>Unique Complaint ID</small>
            <strong>{cid}</strong>
          </div>
          <button type="button" className="btn btn-secondary" onClick={() => copyTicketId(cid)}>
            <Copy size={15} aria-hidden="true" /> Copy ID
          </button>
        </div>
        <ComplaintAttachmentsView attachments={submittedTicket.attachments} />
        <div className="srv-form-actions">
          <Link className="btn btn-primary" to={`/track?type=complaint&id=${encodeURIComponent(cid)}`}>Track live status</Link>
          <a className="btn btn-secondary" href={waHref} target="_blank" rel="noopener noreferrer">
            <MessageCircle size={15} aria-hidden="true" /> Share on WhatsApp
          </a>
          <Link className="btn btn-secondary" to="/complaints">Back to Complaints</Link>
        </div>
      </div>
    </section>
  }

  return <section className="container account-page srv-dashboard">
    <BackLink to="/complaints">Service Complaint Center</BackLink>
    <div className="srv-hero-head">
      <div>
        <span className="srv-kicker"><Wrench size={13} aria-hidden="true" /> New Service Ticket</span>
        <h1>Register a Service Complaint</h1>
        <p className="muted">
          {isGuest
            ? 'No registration needed — fill in your contact & product details and attach photos or videos so our team can help fast.'
            : 'Share your mobile number, machine details, and optional photos or videos for fast technical resolution.'}
        </p>
      </div>
    </div>
    <form className="form-panel form-stack srv-form-card" onSubmit={submit}>
      <div className="srv-type-section">
        <span className="srv-field-label">Select complaint category</span>
        <div className="srv-type-grid" role="radiogroup" aria-label="Complaint category">
          {complaintTypes.map(({ value, label, hint, icon: Icon }) => (
            <button
              key={value}
              type="button"
              role="radio"
              aria-checked={type === value}
              className={'srv-type-card' + (type === value ? ' is-selected' : '')}
              onClick={() => setType(value)}
              disabled={pending}
            >
              <span className="srv-type-icon"><Icon size={18} aria-hidden="true" /></span>
              <strong>{label}</strong>
              <small>{hint}</small>
            </button>
          ))}
        </div>
      </div>

      <div className="srv-form-grid">
        {isGuest && (
          <>
            <label className="form-field">Full Name *
              <input name="customerName" placeholder="Your full name" minLength={2} maxLength={120} disabled={pending} required />
            </label>
            <label className="form-field">Email Address *
              <input name="customerEmail" type="email" placeholder="you@example.com" maxLength={254} disabled={pending} required />
            </label>
          </>
        )}
        <label className={'form-field' + (isGuest ? '' : ' srv-span-full')}>Mobile Number *
          <input name="customerPhone" type="tel" inputMode="tel" placeholder="+91 98765 43210" maxLength={20} disabled={pending} required />
        </label>
        {isGuest && (
          <label className="form-field">Full Address *
            <input name="customerAddress" placeholder="Street, City, State, PIN" minLength={4} maxLength={300} disabled={pending} required />
          </label>
        )}
      </div>

      {needsProductFields && (
        <div className="srv-form-grid">
          <label className="form-field">Product category *
            <select name="productCategory" defaultValue={PRODUCT_CATEGORIES.includes(params.get('category')) ? params.get('category') : ''} disabled={pending} required>
              <option value="">Select a category</option>
              {PRODUCT_CATEGORIES.map((category) => <option key={category}>{category}</option>)}
            </select>
          </label>
          <label className="form-field">Product name *
            <input name="productName" placeholder="e.g. Automatic Car Wash Machine" defaultValue={params.get('productName') || ''} disabled={pending} required />
          </label>
          <label className="form-field srv-span-full">Product number *
            <input name="quotationId" placeholder="Enter machine / product serial number (e.g. EZY-ACW-2026-01)" defaultValue={params.get('productNumber') || ''} disabled={pending} required />
          </label>
        </div>
      )}

      <label className="form-field">Describe the issue in detail *
        <textarea name="description" rows={4} minLength={10} maxLength={3000} placeholder="Explain the problem, error symptoms, or part needed…" disabled={pending} required />
      </label>

      <div className="srv-upload-grid">
        <div className="srv-upload-box">
          <div className="srv-upload-head">
            <span><ImagePlus size={16} aria-hidden="true" /> Photos ({imageFiles.length}/{MAX_COMPLAINT_IMAGES})</span>
            <small>Optional · JPG, PNG, WEBP · Max 15 MB each</small>
          </div>
          <input
            ref={imageInputRef}
            type="file"
            accept={IMAGE_ACCEPT}
            multiple
            disabled={pending || imageFiles.length >= MAX_COMPLAINT_IMAGES}
            onChange={handleImagesChange}
          />
          {imagePreviews.length > 0 && (
            <div className="srv-preview-strip">
              {imagePreviews.map((url, idx) => (
                <div className="srv-preview-item" key={`${imageFiles[idx]?.name}-${idx}`}>
                  <img src={url} alt={`Selected photo ${idx + 1}`} />
                  <button
                    type="button"
                    className="srv-preview-remove"
                    aria-label={`Remove ${imageFiles[idx]?.name}`}
                    onClick={() => setImageFiles((prev) => prev.filter((_, i) => i !== idx))}
                    disabled={pending}
                  >
                    <X size={12} aria-hidden="true" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="srv-upload-box">
          <div className="srv-upload-head">
            <span><Film size={16} aria-hidden="true" /> Videos ({videoFiles.length}/{MAX_COMPLAINT_VIDEOS})</span>
            <small>Optional · MP4, MOV, WEBM · Max 15 MB each</small>
          </div>
          <input
            ref={videoInputRef}
            type="file"
            accept={VIDEO_ACCEPT}
            multiple
            disabled={pending || videoFiles.length >= MAX_COMPLAINT_VIDEOS}
            onChange={handleVideosChange}
          />
          {videoFiles.length > 0 && (
            <ul className="srv-video-list">
              {videoFiles.map((file, idx) => (
                <li key={`${file.name}-${idx}`}>
                  <span><Film size={14} aria-hidden="true" /> {file.name} ({formatFileSize(file.size)})</span>
                  <button
                    type="button"
                    className="text-button"
                    onClick={() => setVideoFiles((prev) => prev.filter((_, i) => i !== idx))}
                    disabled={pending}
                  >
                    Remove
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {error && <p className="form-error" role="alert">{error}</p>}
      <div className="srv-form-actions">
        <button className="btn btn-primary" disabled={pending}>{pending ? 'Uploading & submitting…' : 'Submit service complaint'}</button>
        <Link className="btn btn-secondary" to="/complaints">Cancel</Link>
      </div>
    </form>
  </section>
}
