import { useEffect, useState } from 'react'
import { ArrowRight } from 'lucide-react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { api } from './api'
import { useAuth, useToast } from './context'
import { useSeo } from './seo'
import { Loading } from './shared'

function destination(value, role) {
  if (typeof value === 'string' && value.startsWith('/') &&
      !value.startsWith('//') && !/[\\\x00-\x1f]/.test(value) &&
      value.split(/[?#]/)[0] !== '/login') {
    return role === 'Admin' && value.startsWith('/quote/')
      ? value.replace('/quote/', '/product/')
      : value
  }
  return role === 'Admin' ? '/admin' : '/account'
}

function Field({ label, ...input }) {
  return <label className="form-field"><span>{label}</span><input {...input} /></label>
}

const emptyFields = { email: '', userName: '', city: '', password: '', confirm: '', otp: '' }

export function AuthPage() {
  const { user, status, authenticate } = useAuth()
  useSeo({
    title: 'Sign In or Create Account | Ezytek Clean',
    description: 'Sign in or create an Ezytek Clean account to manage your equipment shortlist, quotations, and orders.',
    canonical: '/login',
    noIndex: true,
  })
  const { state } = useLocation()
  const navigate = useNavigate()
  const toast = useToast()
  const [mode, setMode] = useState('login')
  const [fields, setFields] = useState(emptyFields)
  const [otpStep, setOtpStep] = useState(false)
  const [acceptedTerms, setAcceptedTerms] = useState(false)
  const [cooldown, setCooldown] = useState(0)
  const [error, setError] = useState('')
  const [pending, setPending] = useState(false)
  const signup = mode === 'signup'

  useEffect(() => {
    if (cooldown <= 0) return
    const timer = setTimeout(() => setCooldown(cooldown - 1), 1000)
    return () => clearTimeout(timer)
  }, [cooldown])

  function field(name) {
    return {
      name,
      value: fields[name],
      onChange: (event) => setFields({ ...fields, [name]: event.target.value }),
    }
  }

  function switchMode(next) {
    setMode(next)
    setError('')
    setOtpStep(false)
    setAcceptedTerms(false)
    setFields({ ...emptyFields, email: fields.email })
  }

  async function sendCode() {
    await api('/send-otp', { method: 'POST', body: { email: fields.email.trim() } })
    setFields({ ...fields, otp: '' })
    setOtpStep(true)
    setCooldown(30)
  }

  async function resend() {
    if (cooldown || pending) return
    setPending(true)
    setError('')
    try {
      await sendCode()
      toast('Verification code sent.')
    } catch (failure) {
      setError(failure.message)
    } finally {
      setPending(false)
    }
  }

  async function submit(event) {
    event.preventDefault()
    if (pending) return
    setPending(true)
    setError('')
    try {
      const email = fields.email.trim()
      const body = { email, password: fields.password }
      let path = mode === 'admin' ? '/master/login' : '/login'

      if (signup) {
        const userName = fields.userName.trim()
        if (userName.length < 2) throw new Error('Enter at least two characters for your name.')
        if (fields.password.trim().length < 6) throw new Error('Use at least six characters for your password.')
        if (fields.password !== fields.confirm) throw new Error('Passwords must match.')
        if (!acceptedTerms) throw new Error('Please accept the Terms & Conditions and Privacy Policy to register.')
        if (!otpStep) {
          await sendCode()
          return
        }
        const otp = fields.otp.trim()
        await api('/verify-otp', { method: 'POST', body: { email, otp } })
        Object.assign(body, { userName, city: fields.city.trim(), otp })
        path = '/signup'
      }

      const session = await authenticate(path, body)
      toast(signup ? 'Your account is ready.' : 'Signed in.')
      navigate(destination(state?.from, session.role), { replace: true })
    } catch (failure) {
      setError(failure.message)
    } finally {
      setPending(false)
    }
  }

  if (status === 'loading') return <Loading label="Checking session…" />
  if (user) return <Navigate to={destination(state?.from, user.role)} replace />

  let title = 'Welcome back'
  if (signup) title = otpStep ? 'Check your inbox' : 'Create your account'
  if (mode === 'admin') title = 'Administrator sign in'

  return <section className="container account-page">
    <div className="form-panel auth-panel">
      <h1>{title}</h1>
      {otpStep && <p className="muted">Enter the six-digit code sent to {fields.email.trim()}. The code is valid for five minutes.</p>}
      {!otpStep && mode !== 'admin' && <div className="mode-tabs" aria-label="Account action">
        <button type="button" aria-pressed={!signup} onClick={() => switchMode('login')} disabled={pending}>Sign in</button>
        <button type="button" aria-pressed={signup} onClick={() => switchMode('signup')} disabled={pending}>Create account</button>
      </div>}
      <form className="form-stack" onSubmit={submit}>
        {otpStep ? <Field label="Verification code" {...field('otp')} autoComplete="one-time-code" autoFocus
          inputMode="numeric" pattern="[0-9]{6}" maxLength={6} disabled={pending} required /> : <>
          {signup && <Field label="Full name" {...field('userName')} autoComplete="name" minLength={2} maxLength={50} disabled={pending} required />}
          <Field label="Email" {...field('email')} type="email" autoComplete="email" maxLength={254} disabled={pending} required />
          {signup && <Field label="City" {...field('city')} autoComplete="address-level2" maxLength={100} disabled={pending} />}
          <Field label="Password" {...field('password')} type="password" autoComplete={signup ? 'new-password' : 'current-password'}
            minLength={signup ? 6 : undefined} maxLength={signup ? 72 : undefined} disabled={pending} required />
          {signup && <Field label="Confirm password" {...field('confirm')} type="password" autoComplete="new-password" maxLength={72} disabled={pending} required />}
          {signup && (
            <label className="auth-terms-check">
              <input type="checkbox" checked={acceptedTerms} onChange={(event) => setAcceptedTerms(event.target.checked)} disabled={pending} required />
              <span>
                I agree to the <Link to="/terms-and-conditions">Terms &amp; Conditions</Link> and <Link to="/privacy-policy">Privacy Policy</Link>.
              </span>
            </label>
          )}
        </>}
        {error && <p className="form-error" role="alert">{error}</p>}
        <button className="btn btn-primary" disabled={pending}>
          {pending ? 'Please wait…' : signup ? (otpStep ? 'Verify & create account' : 'Send verification code') : 'Sign in'}
          <ArrowRight size={17} aria-hidden="true" />
        </button>
      </form>
      {otpStep ? <div className="auth-modes">
        <button type="button" className="text-button" disabled={pending || cooldown > 0} onClick={resend}>{cooldown > 0 ? 'Resend in ' + cooldown + 's' : 'Resend code'}</button>
        <button type="button" className="text-button" disabled={pending} onClick={() => { setOtpStep(false); setError('') }}>Edit details</button>
      </div> : <button type="button" className="text-button auth-switch" disabled={pending}
        onClick={() => switchMode(mode === 'admin' ? 'login' : 'admin')}>{mode === 'admin' ? 'Customer sign in' : 'Administrator sign in'}</button>}
    </div>
  </section>
}
