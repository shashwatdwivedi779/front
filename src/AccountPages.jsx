import { useEffect, useState } from 'react'
import {
  ArrowRight, BriefcaseBusiness, CheckCircle2, ChevronLeft, ChevronRight, ClipboardList, Clock,
  Heart, Info, LockKeyhole, LogOut, MessageCircle, MessageSquare, Package, PackageCheck, Phone,
  PlayCircle, Plus, Search, Shield, Trash2, Truck, UserRound, Wrench, XCircle,
} from 'lucide-react'
import { Link, Navigate, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { api } from './api'
import { PRODUCT_CATEGORIES, productSlugPath, QUOTE_STATUSES, SALES_PHONES, whatsappUrl } from './catalog'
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
  const details = useRequest(user?.role === 'Customer' ? '/user' : null)
  if (user?.role === 'Admin') return <Navigate to="/admin" replace />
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

  if (user?.role === 'Admin') return <Navigate to="/admin" replace />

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
  const reference = 'EZ-' + quote._id.slice(-6).toUpperCase()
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
  { value: 'Technical Complaint', label: 'Technical Issue', hint: 'Machine malfunction, pressure drop, electrical or PLC support', icon: Wrench },
  { value: 'Product Complaint', label: 'Product / Parts Issue', hint: 'Equipment defect, damaged part or machine warranty support', icon: Package },
  { value: 'Other', label: 'Other Service Request', hint: 'Installation guidance, maintenance visit or general service', icon: MessageSquare },
]
const complaintStatuses = ['Pending', 'Under Review', 'In Progress', 'Resolved', 'Rejected']
const complaintProgressSteps = ['Pending', 'Under Review', 'In Progress', 'Resolved']

function ticketRef(id) {
  return id ? 'SRV-' + String(id).slice(-6).toUpperCase() : 'SRV-NEW'
}

function ComplaintStepper({ status }) {
  if (status === 'Rejected') {
    return (
      <div className="srv-stepper is-rejected" role="status">
        <XCircle size={15} aria-hidden="true" />
        <span>This service ticket was marked as <strong>Rejected</strong>. Contact support on WhatsApp if you need clarification.</span>
      </div>
    )
  }
  const activeIndex = Math.max(0, complaintProgressSteps.indexOf(status))
  return (
    <ol className="srv-stepper" aria-label="Service ticket progress">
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

export function ComplaintsPage() {
  useSeo({ title: 'Service Complaint Dashboard | Ezytek Clean', description: 'Track and manage your Ezytek Clean equipment service complaints and support tickets.', canonical: '/complaints', noIndex: true })
  const [page, setPage] = useState(1)
  const [statusFilter, setStatusFilter] = useState('All')
  const [search, setSearch] = useState('')
  const request = useRequest('/user/complaints?page=' + page + '&limit=20')
  const complaints = request.data?.complaints || []
  const pagination = request.data?.pagination

  const totalCount = pagination?.totalComplaints ?? complaints.length
  const pendingCount = complaints.filter((c) => ['Pending', 'Under Review'].includes(c.status)).length
  const progressCount = complaints.filter((c) => c.status === 'In Progress').length
  const resolvedCount = complaints.filter((c) => c.status === 'Resolved').length

  const query = search.trim().toLowerCase()
  const filtered = complaints.filter((c) => {
    if (statusFilter !== 'All' && c.status !== statusFilter) return false
    if (!query) return true
    return [ticketRef(c._id), c.complaintType, c.productName, c.productCategory, c.quotationId, c.description]
      .some((val) => String(val || '').toLowerCase().includes(query))
  })

  const serviceWaHref = whatsappUrl(SALES_PHONES[0].whatsapp, 'Hello Ezytek Clean Service Team, I need assistance with my equipment.')

  return <section className="container account-page srv-dashboard">
    <BackLink to="/account">Account</BackLink>
    <div className="srv-hero-head">
      <div>
        <span className="srv-kicker"><Wrench size={13} aria-hidden="true" /> Ezytek Service Desk</span>
        <h1>Service Complaint Dashboard</h1>
        <p className="muted">Register technical or product service tickets and track live resolution progress from our engineering team.</p>
      </div>
      <div className="srv-hero-actions">
        <Link className="btn btn-primary" to="/complaints/new"><Plus size={16} aria-hidden="true" /> Register complaint</Link>
        <a className="btn btn-secondary" href={serviceWaHref} target="_blank" rel="noopener noreferrer">
          <MessageCircle size={16} aria-hidden="true" /> WhatsApp Service
        </a>
      </div>
    </div>

    <div className="srv-kpi-grid" aria-label="Service complaint summary">
      <div className="srv-kpi-card">
        <span className="srv-kpi-icon is-total"><ClipboardList size={18} aria-hidden="true" /></span>
        <div><strong>{totalCount}</strong><span>Total Tickets</span></div>
      </div>
      <div className="srv-kpi-card">
        <span className="srv-kpi-icon is-pending"><Clock size={18} aria-hidden="true" /></span>
        <div><strong>{pendingCount}</strong><span>Pending / Review</span></div>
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
          placeholder="Search by ticket ID, product name, product number…"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
      </label>
      <div className="filter-pills" aria-label="Filter complaints by status">
        {['All', ...complaintStatuses].map((status) => (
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
          const ref = ticketRef(complaint._id)
          const followUpHref = whatsappUrl(
            SALES_PHONES[0].whatsapp,
            `Hello Ezytek Service Team, I would like an update on Service Ticket ${ref}` +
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
                <Badge>{complaint.status}</Badge>
              </div>
              <ComplaintStepper status={complaint.status} />
              <p className="record-note srv-ticket-desc">{complaint.description}</p>
              <dl className="record-fields srv-ticket-meta">
                {complaint.productCategory && <div><dt>Category</dt><dd>{complaint.productCategory}</dd></div>}
                {complaint.productName && <div><dt>Product Name</dt><dd>{complaint.productName}</dd></div>}
                {complaint.quotationId && <div><dt>Product Number</dt><dd>{complaint.quotationId}</dd></div>}
              </dl>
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
  </section>
}

export function NewComplaintPage() {
  useSeo({ title: 'Register Service Complaint | Ezytek Clean', description: 'Report a product or technical support issue to Ezytek Clean.', canonical: '/complaints/new', noIndex: true })
  const [params] = useSearchParams()
  const [type, setType] = useState(params.get('productName') ? 'Product Complaint' : 'Technical Complaint')
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  const navigate = useNavigate()
  const toast = useToast()

  async function submit(event) {
    event.preventDefault()
    if (pending) return
    const body = Object.fromEntries(Array.from(new FormData(event.currentTarget), ([key, value]) => [key, value.trim()]))
    if (Object.values(body).some((value) => !value)) {
      setError('Please fill in all required fields.')
      return
    }
    setError('')
    setPending(true)
    try {
      await api('/user/complaint', { method: 'POST', body })
      toast('Service complaint registered successfully.')
      navigate('/complaints')
    } catch (error) {
      setError(error.message)
    } finally {
      setPending(false)
    }
  }

  return <section className="container account-page srv-dashboard">
    <BackLink to="/complaints">Service Complaint Dashboard</BackLink>
    <div className="srv-hero-head">
      <div>
        <span className="srv-kicker"><Wrench size={13} aria-hidden="true" /> New Service Ticket</span>
        <h1>Register a Service Complaint</h1>
        <p className="muted">Share your machine details and product number so our technicians can resolve your issue quickly.</p>
      </div>
    </div>
    <form className="form-panel form-stack srv-form-card" onSubmit={submit}>
      <input type="hidden" name="complaintType" value={type} />
      <div className="srv-type-section">
        <span className="srv-field-label">Select complaint type</span>
        <div className="srv-type-grid" role="radiogroup" aria-label="Complaint type">
          {complaintTypes.map(({ value, label, hint, icon: Icon }) => (
            <button
              key={value}
              type="button"
              role="radio"
              aria-checked={type === value}
              className={'srv-type-card' + (type === value ? ' is-selected' : '')}
              onClick={() => setType(value)}
            >
              <span className="srv-type-icon"><Icon size={18} aria-hidden="true" /></span>
              <strong>{label}</strong>
              <small>{hint}</small>
            </button>
          ))}
        </div>
      </div>

      {type === 'Product Complaint' && (
        <div className="srv-form-grid">
          <label className="form-field">Product category
            <select name="productCategory" defaultValue={PRODUCT_CATEGORIES.includes(params.get('category')) ? params.get('category') : ''} required>
              <option value="">Select a category</option>
              {PRODUCT_CATEGORIES.map((category) => <option key={category}>{category}</option>)}
            </select>
          </label>
          <label className="form-field">Product name
            <input name="productName" placeholder="e.g. Automatic Car Wash Machine" defaultValue={params.get('productName') || ''} required />
          </label>
          <label className="form-field srv-span-full">Product number
            <input name="quotationId" placeholder="Enter machine / product serial number (e.g. EZY-ACW-2026-01)" defaultValue={params.get('productNumber') || ''} required />
          </label>
        </div>
      )}

      <label className="form-field">Describe the issue in detail
        <textarea name="description" rows={5} placeholder="Explain the problem, error symptoms, or part needed…" required />
      </label>
      {error && <p className="form-error" role="alert">{error}</p>}
      <div className="srv-form-actions">
        <button className="btn btn-primary" disabled={pending}>{pending ? 'Submitting ticket…' : 'Submit service complaint'}</button>
        <Link className="btn btn-secondary" to="/complaints">Cancel</Link>
      </div>
    </form>
  </section>
}
