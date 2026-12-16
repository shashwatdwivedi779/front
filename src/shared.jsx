import { ChevronLeft, CircleAlert, PackageOpen } from 'lucide-react'
import { Link } from 'react-router-dom'

export function Loading({ label = 'Loading…' }) {
  return <div className="empty-state" role="status"><span className="spinner" aria-hidden="true" /> {label}</div>
}

export function Failure({ error, retry }) {
  return <div className="empty-state" role="alert">
    <CircleAlert aria-hidden="true" />
    <p>{error.message}</p>
    {retry && <button type="button" className="btn btn-secondary" onClick={retry}>Try again</button>}
  </div>
}

export function Empty({ text, children }) {
  return <div className="empty-state"><PackageOpen aria-hidden="true" /><p>{text}</p>{children}</div>
}

export function BackLink({ to, children }) {
  return <Link to={to} className="back-link"><ChevronLeft size={17} aria-hidden="true" />{children}</Link>
}

export function Badge({ children }) {
  const status = String(children || '').toLowerCase().replaceAll(' ', '-')
  return <span className={'status-badge status-' + status}>{children}</span>
}

const currency = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 })
export function money(value) {
  return value == null ? 'Price on Request' : currency.format(value)
}

const dates = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
export function dateLabel(value) {
  const date = new Date(value || '')
  return Number.isNaN(date.valueOf()) ? '' : dates.format(date)
}
