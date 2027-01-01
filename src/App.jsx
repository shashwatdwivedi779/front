import { lazy, Suspense, useEffect, useState } from 'react'
import { ArrowUp, Heart, House, LayoutGrid, Mail, MapPin, Phone, Search, UserRound, Wrench } from 'lucide-react'
import { Link, NavLink, Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom'
import { getUserPermissions, getUserRoles, SALES_PHONES, whatsappUrl } from './catalog'
import { NewYearBrandBadge, NewYearHeaderAccent, NewYearThemeController } from './newYear'
import { CatalogPage, HomePage, InfoPage, ProductPage, QuotePage, QuoteSuccessPage, SavedPage, WorkProofPage } from './PublicPages'
import { useAuth } from './context'
import { breadcrumbSchema, faqSchema, useSeo } from './seo'
import { CATEGORY_SEO_LIST, categoryPath, SETUP_SEO } from './seoCatalog'
import { Badge, Empty, Failure, Loading } from './shared'
import { useRequest } from './useRequest'

// Lazy-load secondary/account/admin bundles so initial Home & Catalog load stays fast
const AuthPage = lazy(() => import('./AuthPage').then((m) => ({ default: m.AuthPage })))
const ResetPasswordPage = lazy(() => import('./AuthPage').then((m) => ({ default: m.ResetPasswordPage })))
const PrivacyPolicyPage = lazy(() => import('./LegalPages').then((m) => ({ default: m.PrivacyPolicyPage })))
const TermsConditionsPage = lazy(() => import('./LegalPages').then((m) => ({ default: m.TermsConditionsPage })))
const AccountPage = lazy(() => import('./AccountPages').then((m) => ({ default: m.AccountPage })))
const ChangePasswordPage = lazy(() => import('./AccountPages').then((m) => ({ default: m.ChangePasswordPage })))
const DeleteAccountPage = lazy(() => import('./AccountPages').then((m) => ({ default: m.DeleteAccountPage })))
const QuotesPage = lazy(() => import('./AccountPages').then((m) => ({ default: m.QuotesPage })))
const ComplaintsPage = lazy(() => import('./AccountPages').then((m) => ({ default: m.ComplaintsPage })))
const NewComplaintPage = lazy(() => import('./AccountPages').then((m) => ({ default: m.NewComplaintPage })))
const TrackStatusPage = lazy(() => import('./AccountPages').then((m) => ({ default: m.TrackStatusPage })))
const AdminLayout = lazy(() => import('./AdminPages').then((m) => ({ default: m.AdminLayout })))
const AdminDashboard = lazy(() => import('./AdminPages').then((m) => ({ default: m.AdminDashboard })))
const AdminProducts = lazy(() => import('./AdminPages').then((m) => ({ default: m.AdminProducts })))
const AdminProductEditor = lazy(() => import('./AdminPages').then((m) => ({ default: m.AdminProductEditor })))
const AdminWorkProof = lazy(() => import('./AdminPages').then((m) => ({ default: m.AdminWorkProof })))
const AdminQuotes = lazy(() => import('./AdminPages').then((m) => ({ default: m.AdminQuotes })))
const AdminCustomers = lazy(() => import('./AdminPages').then((m) => ({ default: m.AdminCustomers })))
const AdminComplaints = lazy(() => import('./AdminPages').then((m) => ({ default: m.AdminComplaints })))
const AdminComplaintDetail = lazy(() => import('./AdminPages').then((m) => ({ default: m.AdminComplaintDetail })))
const AiChatWidget = lazy(() => import('./AiChatWidget').then((m) => ({ default: m.AiChatWidget })))

const tabs = [
  ['/', 'Home', House],
  ['/catalog', 'Equipment', LayoutGrid],
  ['/complaints', 'Complaints', Wrench],
  ['/saved', 'Saved', Heart],
  ['/account', 'Account', UserRound],
]

const SOCIAL_LINKS = [
  { name: 'Facebook', href: 'https://www.facebook.com/ezytekclean/', icon: '/facebook.webp' },
  { name: 'Instagram', href: 'https://www.instagram.com/ezytekclean.in/', icon: '/instagram.webp' },
  { name: 'X (Twitter)', href: 'https://x.com/EzytekClean', icon: '/twitter.webp' },
  { name: 'YouTube', href: 'https://www.youtube.com/@EZYTEKCLEANPVTLTD', icon: '/youtube.webp' },
]

function SiteLayout() {
  const { pathname } = useLocation()
  const { user } = useAuth()
  const [showTop, setShowTop] = useState(false)

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 360)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return <NewYearThemeController>
    <a className="skip-link" href="#main-content">Skip to content</a>
    <header className="site-header">
      <div className="container site-header-inner">
        <Link className="brand" to="/" aria-label="Ezytek Clean home">
          <img src="/assets/brand/logo_op.webp" alt="" />
          <span className="brand-text">
            <strong>Ezytek <NewYearBrandBadge /></strong>
            <small>Clean Pvt. Ltd.</small>
          </span>
        </Link>
        <nav className="site-nav" aria-label="Main navigation">
          {tabs.slice(0, 2).map(([path, label]) => <NavLink end={path === '/'} key={path} to={path}>{label}</NavLink>)}
          <NavLink to="/workproof">Work Proof</NavLink>
          <NavLink to="/complaints">Complaints</NavLink>
          <NavLink to="/info?topic=contact">Contact</NavLink>
          <NavLink to="/privacy-policy">Privacy Policy</NavLink>
        </nav>
        <nav className="site-header-actions" aria-label="Account navigation">
          <NavLink to="/saved"><Heart size={18} aria-hidden="true" /> Saved</NavLink>
          {user ? <NavLink to="/account"><UserRound size={18} aria-hidden="true" /> Account</NavLink>
            : <Link to="/login" className="btn btn-primary">Sign in</Link>}
        </nav>
        <div className="mobile-header-actions">
          <Link className="icon-button" to="/catalog" aria-label="Search equipment"><Search size={20} aria-hidden="true" /></Link>
          <Link className="mobile-account-link" to={user ? '/account' : '/login'}><UserRound size={15} aria-hidden="true" />{user ? 'Account' : 'Sign in'}</Link>
        </div>
      </div>
      <NewYearHeaderAccent />
    </header>
    <main id="main-content"><Suspense fallback={<Loading label="Loading page…" />}><Outlet /></Suspense></main>
    <footer className="site-footer">
      <div className="container site-footer-grid">
        <div className="site-footer-brand">
          <Link className="site-footer-logo" to="/" aria-label="Ezytek Clean home">
            <img src="/basanti_ezytek.png" alt="Ezytek Clean" />
          </Link>
          <p>Industrial cleaning equipment, automated vehicle washing systems, and turnkey plants engineered for automotive, railway, and industrial operations across India.</p>
          <div className="site-footer-contact">
            {SALES_PHONES.map((item) => (
              <a key={item.href} href={'tel:' + item.href}><Phone size={14} aria-hidden="true" /> Sales: {item.display}</a>
            ))}
            <a href="mailto:info@ezytekclean.com"><Mail size={14} aria-hidden="true" /> info@ezytekclean.com</a>
            <span><MapPin size={14} aria-hidden="true" /> Mon–Sat, 9 AM–9 PM IST</span>
          </div>
          <div className="site-footer-social" aria-label="Ezytek Clean social media">
            {SOCIAL_LINKS.map((item) => (
              <a
                key={item.name}
                className="site-footer-social-link"
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={item.name}
                title={item.name}
              >
                <img src={item.icon} alt="" loading="lazy" decoding="async" />
              </a>
            ))}
          </div>
        </div>
        <div className="site-footer-col">
          <h3>Quick Links</h3>
          <nav aria-label="Footer quick links">
            <Link to="/">Home</Link>
            <Link to="/catalog">Equipment Catalog</Link>
            <Link to="/workproof">Work Proof</Link>
            <Link to="/setup">Car-Washing Setup</Link>
            <Link to="/info?topic=about">About Us</Link>
            <Link to="/info?topic=industries">Industries Served</Link>
          </nav>
        </div>
        <div className="site-footer-col">
          <h3>Equipment</h3>
          <nav aria-label="Footer equipment categories">
            <Link to="/automatic-car-washing-plant">Automatic Car Washing Plant</Link>
            <Link to="/high-pressure-washer">High Pressure Car Washer</Link>
            <Link to="/steam-car-washer">Steam Car Washer</Link>
            <Link to="/industrial-vacuum-cleaner">Industrial Vacuum Cleaner</Link>
            <Link to="/underbody-car-washer">Underbody Washer &amp; Lifts</Link>
            <Link to="/heavy-vehicle-washing-plant">Bus &amp; Truck Wash Plants</Link>
            <Link to="/floor-sweeper-scrubber">Floor Sweeper &amp; Scrubber</Link>
            <Link to="/car-wash-consumables">Car Wash Cleaning Products</Link>
          </nav>
        </div>
        <div className="site-footer-col">
          <h3>Support &amp; Policies</h3>
          <nav aria-label="Footer support links">
            <Link to="/complaints">Service Complaints</Link>
            <Link to="/track">Track Complaint / Quote</Link>
            <Link to="/info?topic=contact">Contact Us</Link>
            <Link to="/info?topic=terms">Quotation Terms</Link>
            <Link to="/info?topic=shipping">Delivery Information</Link>
            <Link to="/privacy-policy">Privacy Policy</Link>
            <Link to="/terms-and-conditions">Terms &amp; Conditions</Link>
          </nav>
        </div>
      </div>
      <div className="site-footer-bottom">
        <div className="container site-footer-bottom-inner">
          <p>© {new Date().getFullYear()} Ezytek Clean Pvt. Ltd. All rights reserved.</p>
          <span>Industrial Cleaning &amp; Automated Wash Systems</span>
        </div>
      </div>
    </footer>
    <div className="site-floating-actions" aria-label="Quick actions">
      <button type="button" className={'site-fab site-fab-top' + (showTop ? ' is-visible' : '')}
        aria-label="Scroll to top" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
        <ArrowUp size={18} aria-hidden="true" />
      </button>
      <a className="site-fab site-fab-whatsapp" href={whatsappUrl(SALES_PHONES[0].whatsapp, 'Hello Ezytek Clean, I would like to know more about your cleaning equipment.')}
        target="_blank" rel="noopener noreferrer" aria-label="Chat on WhatsApp" title="Chat on WhatsApp">
        <img src="/wp_icon.png" alt="" />
      </a>
    </div>
    <Suspense fallback={null}><AiChatWidget /></Suspense>
    <nav className="site-mobile-nav" aria-label="Main navigation">
      {tabs.map(([path, label, Icon]) => <NavLink end={path === '/'} key={path} to={path}><Icon size={20} aria-hidden="true" /><span>{label}</span></NavLink>)}
    </nav>
  </NewYearThemeController>
}

function RequireSession({ admin = false, staff = false, roles = null }) {
  const { user, status, error, retry } = useAuth()
  const { pathname, search } = useLocation()
  if (status === 'loading') return <Loading label="Checking session…" />
  if (error) return <Failure error={error} retry={retry} />
  if (!user) return <Navigate to="/login" state={{ from: pathname + search }} replace />
  const perms = getUserPermissions(user)
  const userRoles = getUserRoles(user)
  if (admin && !perms.isAdmin) return <Navigate to={perms.isStaff ? '/admin' : '/account'} replace />
  if (staff && !perms.isStaff) return <Navigate to="/account" replace />
  if (Array.isArray(roles) && !roles.some((r) => userRoles.includes(r))) {
    return <Navigate to={perms.isStaff ? '/admin' : '/account'} replace />
  }
  return <Outlet />
}

const setupFaqs = [
  {
    question: 'What is the total investment for a commercial Car Washing Setup in India?',
    answer:
      'A manual commercial car washing setup (3HP–5HP high pressure washer, 30L/70L vacuum cleaner, foam cannon, air compressor & consumables) is budget-friendly for small workshops, while a turnkey Automatic Car Washing Plant setup with touchless/brush gantry, dryer, and ETP water recycling scales with throughput. Contact our engineering desk for an itemized quotation.',
  },
  {
    question: 'What equipment is essential for starting a professional car washing centre?',
    answer:
      'Core machinery includes an Automatic Car Washing Plant or 3HP–7.5HP High Pressure Car Washing Machine, Robotic Underbody Washer or Hydraulic Car Washing Lift, Steam Car Washer for interior sanitization, Wet & Dry Vacuum Cleaner, Upholstery Dry Cleaner, Snow Foam Gun, and Car Wash Chemicals.',
  },
  {
    question: 'How much land and electricity is needed for an Automatic Car Wash Setup?',
    answer:
      'A single automatic wash bay needs roughly 7 m × 4 m × 3.5 m to 10 m × 4.5 m × 4 m space, a 3-phase 415 V power supply (11 kW–18 kW), and drainage connected to a settling tank or ETP water recycling plant.',
  },
]

function SetupPage() {
  useRequest('/products/setup')
  useSeo({
    title: SETUP_SEO.title,
    description: SETUP_SEO.description,
    keywords: SETUP_SEO.keywords,
    canonical: '/setup',
    jsonLd: [
      breadcrumbSchema([{ name: 'Home', path: '/' }, { name: 'Car Washing Setup', path: '/setup' }]),
      faqSchema(setupFaqs),
    ],
  })
  const href = whatsappUrl(SALES_PHONES[0].whatsapp, 'Hello Ezytek Clean, I would like to plan a turnkey car-washing setup for my site.')
  const steps = [
    ['01. Site Survey & Bay Layout', 'Share your plot dimensions and expected daily vehicle throughput. Our engineers prepare a commercial car wash bay layout with entry, wash zone, detailing bay, and exit clearances.'],
    ['02. Civil, Water & Power Prep', 'We provide detailed drawings for civil foundations, drainage channels, 3-phase 415 V electrical supply (11–18 kW), and optional ETP water recycling (80–90% water reuse).'],
    ['03. Machine Supply & Commissioning', 'Ezytek Clean delivers, assembles, and calibrates Automatic Car Wash Plants, High Pressure Washers, Steam Washers, Hydraulic Lifts, foam/wax dosing, and PLC wash cycles on site.'],
    ['04. Operator Training & After-Sales Support', 'Hands-on operator training, maintenance schedules, genuine Indian spare parts availability, and dedicated technical & repair support.'],
  ]
  const baySpecs = [
    ['Standard Automatic Bay Space', '6.0 × 3.8 × 3.2 m to 10 × 4.5 × 4 m (model dependent)'],
    ['Electrical Supply', '3-Phase, 415 V, 50 Hz (11 kW – 18 kW connected load)'],
    ['Water Supply & Recycling', '100–140 L/vehicle (up to 80–90% recyclable with ETP)'],
    ['Suitable Operations', 'Commercial car-wash centres, OEM dealerships, detailing studios, fuel stations & fleet hubs'],
  ]
  return <section className="container account-page">
    <h1>Turnkey Car Washing Setup &amp; Automatic Car Wash Plant in India</h1>
    <div className="setup-panel">
      <img src="/assets/hero/wash-plant.webp" alt="Turnkey Automatic Car Washing Plant and Car Wash Setup by Ezytek Clean" />
      <div className="setup-body">
        <Badge>Turnkey Bay Planning</Badge>
        <h2>Launch a high-margin commercial car wash business, engineered end to end.</h2>
        <p>From bay layout drawings and utility planning to Automatic Car Washing Plants, High Pressure Washers, Steam Car Washers, Hydraulic Lifts, and ABC Garage Equipment — Ezytek Clean delivers complete car-washing setups across India and globally.</p>
        <div className="text-links">
          <a className="btn btn-primary" href={href} target="_blank" rel="noopener noreferrer">Get Free Setup Consultation on WhatsApp</a>
          <Link className="btn btn-secondary" to={categoryPath('Automatic Car Washer')}>View Automatic Car Wash Plants</Link>
        </div>
      </div>
    </div>

    <div className="setup-section">
      <h2>4-Step Turnkey Car Wash Installation Process</h2>
      <div className="setup-grid">
        {steps.map(([title, copy]) => (
          <article className="setup-card" key={title}>
            <h3>{title}</h3>
            <p>{copy}</p>
          </article>
        ))}
      </div>
    </div>

    <div className="setup-section">
      <h2>Typical Site, Space &amp; Utility Requirements</h2>
      <dl className="setup-specs">
        {baySpecs.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
    </div>

    <div className="setup-section">
      <h2>Essential Car Washing Setup Equipment</h2>
      <div className="setup-links">
        <Link className="btn btn-secondary" to={categoryPath('Automatic Car Washer')}>Automatic Car Washing Plants</Link>
        <Link className="btn btn-secondary" to={categoryPath('High Pressure Washer')}>High Pressure Car Washers</Link>
        <Link className="btn btn-secondary" to={categoryPath('Steam Cleaner')}>Steam Car Washers</Link>
        <Link className="btn btn-secondary" to={categoryPath('Dry Cleaner & Vacuum Cleaner')}>Wet &amp; Dry Vacuum Cleaners</Link>
        <Link className="btn btn-secondary" to={categoryPath('Underbody & Top Wash Cleaner')}>Underbody Washers &amp; Hydraulic Lifts</Link>
        <Link className="btn btn-secondary" to={categoryPath('ABC Setup')}>ABC Garage Workshop Setup</Link>
        <Link className="btn btn-secondary" to={categoryPath('Consumable Items')}>Car Wash Cleaning Products</Link>
        <Link className="btn btn-primary" to="/info?topic=contact">Request Custom Setup Quotation</Link>
      </div>
    </div>

    <div className="setup-section">
      <h2>Car Washing Setup FAQs</h2>
      <div className="public-faq-list">
        {setupFaqs.map((faq) => (
          <details className="public-faq-item" key={faq.question}>
            <summary>{faq.question}</summary>
            <p>{faq.answer}</p>
          </details>
        ))}
      </div>
    </div>
  </section>
}

export default function App() {
  return <Routes>
    <Route element={<SiteLayout />}>
      <Route index element={<HomePage />} />
      <Route path="catalog" element={<CatalogPage />} />
      {CATEGORY_SEO_LIST.map((entry) => (
        <Route key={entry.slug} path={entry.slug} element={<CatalogPage presetCategory={entry.category} />} />
      ))}
      <Route path="car-washing-setup" element={<Navigate to="/setup" replace />} />
      <Route path="product/:id" element={<ProductPage />} />
      <Route path="saved" element={<SavedPage />} />
      <Route path="workproof" element={<WorkProofPage />} />
      <Route path="info" element={<InfoPage />} />
      <Route path="privacy-policy" element={<PrivacyPolicyPage />} />
      <Route path="terms-and-conditions" element={<TermsConditionsPage />} />
      <Route path="setup" element={<SetupPage />} />
      <Route path="login" element={<AuthPage />} />
      <Route path="reset-password" element={<ResetPasswordPage />} />
      <Route path="account" element={<AccountPage />} />
      <Route path="quote/quotation_sends_successfully" element={<QuoteSuccessPage />} />
      <Route path="quote/:id" element={<QuotePage />} />
      <Route path="complaints" element={<ComplaintsPage />} />
      <Route path="complaints/new" element={<NewComplaintPage />} />
      <Route path="track" element={<TrackStatusPage />} />
      <Route element={<RequireSession />}>
        <Route path="account/change-password" element={<ChangePasswordPage />} />
        <Route path="account/delete" element={<DeleteAccountPage />} />
        <Route path="quotes" element={<QuotesPage />} />
        <Route path="orders" element={<QuotesPage orders />} />
      </Route>
      <Route element={<RequireSession staff />}>
        <Route path="admin" element={<AdminLayout />}>
          <Route index element={<AdminDashboard />} />
          <Route element={<RequireSession admin />}>
            <Route path="products" element={<AdminProducts />} />
            <Route path="product" element={<AdminProductEditor />} />
            <Route path="workproof" element={<AdminWorkProof />} />
          </Route>
          <Route element={<RequireSession roles={['Admin', 'Sales Manager', 'Support Manager']} />}>
            <Route path="quotes" element={<AdminQuotes />} />
            <Route path="complaints" element={<AdminComplaints />} />
            <Route path="complaints/:id" element={<AdminComplaintDetail />} />
          </Route>
          <Route element={<RequireSession roles={['Admin', 'Sales Manager']} />}>
            <Route path="customers" element={<AdminCustomers />} />
          </Route>
        </Route>
      </Route>
      <Route path="*" element={<div className="container account-page"><Empty text="This page could not be found."><Link to="/" className="btn btn-primary">Go to Home</Link></Empty></div>} />
    </Route>
  </Routes>
}
