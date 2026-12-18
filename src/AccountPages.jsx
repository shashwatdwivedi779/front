import { useEffect, useState } from 'react'
import {
  ArrowRight, BriefcaseBusiness, ChevronLeft, ChevronRight, ClipboardList, Heart, Info,
  LockKeyhole, LogOut, MessageSquare, PackageCheck, Phone, PlayCircle, Plus, Shield,
  Truck, UserRound, Wrench,
} from 'lucide-react'
import { Link, Navigate, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { api } from './api'
import { PRODUCT_CATEGORIES, QUOTE_STATUSES, whatsappUrl } from './catalog'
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

function QuoteRecord({ quote }) {
  const reference = 'EZ-' + quote._id.slice(-6).toUpperCase()
  const product = typeof quote.product === 'object' ? quote.product : null
  const customerName = quote.name || quote.companyName || ''
  const issue = new URLSearchParams({
    quotationId: quote._id,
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
        {product?._id && <Link to={'/product/' + encodeURIComponent(product._id)}>View equipment</Link>}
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

const complaintTypes = ['Technical Complaint', 'Product Complaint', 'Other']

export function ComplaintsPage() {
  useSeo({ title: 'My Complaints | Ezytek Clean', description: 'View and track your Ezytek Clean service complaints.', canonical: '/complaints', noIndex: true })
  const [page, setPage] = useState(1)
  const request = useRequest('/user/complaints?page=' + page + '&limit=10')
  const complaints = request.data?.complaints || []
  const pagination = request.data?.pagination
  return <section className="container account-page">
    <BackLink to="/account">Account</BackLink>
    <div className="page-heading"><h1>My Complaints</h1><Link className="btn btn-primary" to="/complaints/new"><Plus size={16} aria-hidden="true" /> New complaint</Link></div>
    {request.loading && <Loading />}
    {request.error && <Failure error={request.error} retry={request.retry} />}
    {!request.loading && !request.error && (complaints.length === 0
      ? <Empty text="You have no complaints on this page." />
      : <div className="record-list">{complaints.map((complaint) => <article className="record-card" key={complaint._id}>
        <div className="record-top"><h2>{complaint.complaintType}</h2><Badge>{complaint.status}</Badge></div>
        <p className="record-note">{complaint.description}</p>
        <dl className="record-fields">
          {complaint.productCategory && <div><dt>Category</dt><dd>{complaint.productCategory}</dd></div>}
          {complaint.productName && <div><dt>Product</dt><dd>{complaint.productName}</dd></div>}
          {complaint.quotationId && <div><dt>Quotation ID</dt><dd>{complaint.quotationId}</dd></div>}
          {complaint.createdAt && <div><dt>Submitted</dt><dd>{dateLabel(complaint.createdAt)}</dd></div>}
        </dl>
      </article>)}</div>)}
    {(page > 1 || pagination?.hasNextPage) && <nav className="record-pager" aria-label="Complaint pages">
      <button className="btn btn-secondary" disabled={page <= 1 || request.loading} onClick={() => setPage(page - 1)}><ChevronLeft size={16} aria-hidden="true" /> Previous</button>
      <span>Page {page}{pagination?.totalPages > 0 && ' of ' + pagination.totalPages}</span>
      <button className="btn btn-secondary" disabled={!pagination?.hasNextPage || request.loading} onClick={() => setPage(page + 1)}>Next <ChevronRight size={16} aria-hidden="true" /></button>
    </nav>}
  </section>
}

export function NewComplaintPage() {
  useSeo({ title: 'Submit a Complaint | Ezytek Clean', description: 'Report a product or technical support issue to Ezytek Clean.', canonical: '/complaints/new', noIndex: true })
  const [params] = useSearchParams()
  const [type, setType] = useState(params.get('quotationId') ? complaintTypes[1] : complaintTypes[0])
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  const navigate = useNavigate()
  const toast = useToast()

  async function submit(event) {
    event.preventDefault()
    if (pending) return
    const body = Object.fromEntries(Array.from(new FormData(event.currentTarget), ([key, value]) => [key, value.trim()]))
    if (Object.values(body).some((value) => !value)) {
      setError('Fill in all required fields.')
      return
    }
    setError('')
    setPending(true)
    try {
      await api('/user/complaint', { method: 'POST', body })
      toast('Complaint submitted.')
      navigate('/complaints')
    } catch (error) {
      setError(error.message)
    } finally {
      setPending(false)
    }
  }

  return <section className="container account-page">
    <BackLink to="/complaints">My Complaints</BackLink>
    <h1>New Complaint</h1>
    <form className="form-panel form-stack" onSubmit={submit}>
      <label className="form-field">Complaint type
        <select name="complaintType" value={type} onChange={(event) => setType(event.target.value)}>
          {complaintTypes.map((type) => <option key={type}>{type}</option>)}
        </select>
      </label>
      {type === 'Product Complaint' && <>
        <label className="form-field">Product category
          <select name="productCategory" defaultValue={PRODUCT_CATEGORIES.includes(params.get('category')) ? params.get('category') : ''} required>
            <option value="">Select a category</option>
            {PRODUCT_CATEGORIES.map((category) => <option key={category}>{category}</option>)}
          </select>
        </label>
        <label className="form-field">Product name<input name="productName" defaultValue={params.get('productName') || ''} required /></label>
        <label className="form-field">Quotation ID<input name="quotationId" defaultValue={params.get('quotationId') || ''} required /></label>
      </>}
      <label className="form-field">Description<textarea name="description" rows={5} required /></label>
      {error && <p className="form-error" role="alert">{error}</p>}
      <button className="btn btn-primary" disabled={pending}>{pending ? 'Submitting…' : 'Submit complaint'}</button>
    </form>
  </section>
}
