import { useEffect, useState } from 'react'
import { ArrowRight } from 'lucide-react'
import { Link, Navigate, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { api } from './api'
import { getUserPermissions } from './catalog'
import { useAuth, useToast } from './context'
import { useSeo } from './seo'
import { Loading } from './shared'

function destination(value, user) {
  const isStaff = getUserPermissions(user).isStaff
  if (typeof value === 'string' && value.startsWith('/') &&
      !value.startsWith('//') && !/[\\\x00-\x1f]/.test(value) &&
      value.split(/[?#]/)[0] !== '/login') {
    return isStaff && value.startsWith('/quote/')
      ? value.replace('/quote/', '/product/')
      : value
  }
  return isStaff ? '/admin' : '/account'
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
  const [infoMsg, setInfoMsg] = useState('')
  const [pending, setPending] = useState(false)
  const signup = mode === 'signup'
  const forgot = mode === 'forgot'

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
    setInfoMsg('')
    setOtpStep(false)
    setAcceptedTerms(false)
    setFields({ ...emptyFields, email: fields.email })
  }

  async function sendCode() {
    if (forgot) {
      const res = await api('/forgot-password', { method: 'POST', body: { email: fields.email.trim() } })
      setFields({ ...fields, otp: '', password: '', confirm: '' })
      setOtpStep(true)
      setInfoMsg(res.message || 'Password reset link and verification code sent to your email.')
      setCooldown(30)
      return
    }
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
      if (forgot) {
        if (!otpStep) {
          await sendCode()
          toast('Reset link & code sent to your email.')
          return
        }
        const otp = fields.otp.trim()
        if (!/^\d{6}$/.test(otp)) throw new Error('Enter the 6-digit verification code sent to your email.')
        if (fields.password.trim().length < 6) throw new Error('New password must be at least 6 characters.')
        if (fields.password !== fields.confirm) throw new Error('Passwords must match.')
        await api('/reset-password', {
          method: 'POST',
          body: { email, otp, newPassword: fields.password, confirmPassword: fields.confirm },
        })
        toast('Password reset successfully! Please sign in.')
        switchMode('login')
        return
      }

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
      navigate(destination(state?.from, session), { replace: true })
    } catch (failure) {
      setError(failure.message)
    } finally {
      setPending(false)
    }
  }

  if (status === 'loading') return <Loading label="Checking session…" />
  if (user) return <Navigate to={destination(state?.from, user)} replace />

  let title = 'Welcome back'
  if (signup) title = otpStep ? 'Check your inbox' : 'Create your account'
  if (forgot) title = otpStep ? 'Reset your password' : 'Forgot password'
  if (mode === 'admin') title = 'Staff / Administrator sign in'

  return <section className="container account-page">
    <div className="form-panel auth-panel">
      <h1>{title}</h1>
      {otpStep && !forgot && <p className="muted">Enter the six-digit code sent to {fields.email.trim()}. The code is valid for five minutes.</p>}
      {forgot && !otpStep && <p className="muted">Enter your registered email address. We will send you a password reset link and a 6-digit reset code.</p>}
      {forgot && otpStep && <p className="muted">{infoMsg || `Click the reset link sent to ${fields.email.trim()}, or enter the 6-digit code below.`}</p>}
      {!otpStep && mode !== 'admin' && !forgot && <div className="mode-tabs" aria-label="Account action">
        <button type="button" aria-pressed={!signup} onClick={() => switchMode('login')} disabled={pending}>Sign in</button>
        <button type="button" aria-pressed={signup} onClick={() => switchMode('signup')} disabled={pending}>Create account</button>
      </div>}
      <form className="form-stack" onSubmit={submit}>
        {otpStep && !forgot ? <Field label="Verification code" {...field('otp')} autoComplete="one-time-code" autoFocus
          inputMode="numeric" pattern="[0-9]{6}" maxLength={6} disabled={pending} required /> : forgot && otpStep ? <>
          <Field label="6-digit reset code" {...field('otp')} autoComplete="one-time-code" autoFocus
            inputMode="numeric" pattern="[0-9]{6}" maxLength={6} disabled={pending} required />
          <Field label="New password" {...field('password')} type="password" autoComplete="new-password" minLength={6} maxLength={72} disabled={pending} required />
          <Field label="Confirm new password" {...field('confirm')} type="password" autoComplete="new-password" minLength={6} maxLength={72} disabled={pending} required />
        </> : <>
          {signup && <Field label="Full name" {...field('userName')} autoComplete="name" minLength={2} maxLength={50} disabled={pending} required />}
          <Field label="Email" {...field('email')} type="email" autoComplete="email" maxLength={254} disabled={pending} required />
          {signup && <Field label="City" {...field('city')} autoComplete="address-level2" maxLength={100} disabled={pending} />}
          {!forgot && <Field label="Password" {...field('password')} type="password" autoComplete={signup ? 'new-password' : 'current-password'}
            minLength={signup ? 6 : undefined} maxLength={signup ? 72 : undefined} disabled={pending} required />}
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
          {pending ? 'Please wait…' : forgot ? (otpStep ? 'Reset password' : 'Send reset link & code') : signup ? (otpStep ? 'Verify & create account' : 'Send verification code') : 'Sign in'}
          <ArrowRight size={17} aria-hidden="true" />
        </button>
      </form>
      {mode === 'login' && !otpStep && (
        <button type="button" className="text-button" style={{ marginTop: 8 }} disabled={pending} onClick={() => switchMode('forgot')}>
          Forgot password?
        </button>
      )}
      {forgot && !otpStep && (
        <button type="button" className="text-button" style={{ marginTop: 8 }} disabled={pending} onClick={() => switchMode('login')}>
          Back to sign in
        </button>
      )}
      {otpStep ? <div className="auth-modes">
        <button type="button" className="text-button" disabled={pending || cooldown > 0} onClick={resend}>{cooldown > 0 ? 'Resend in ' + cooldown + 's' : 'Resend code'}</button>
        <button type="button" className="text-button" disabled={pending} onClick={() => { setOtpStep(false); setError('') }}>Edit details</button>
      </div> : !forgot && <button type="button" className="text-button auth-switch" disabled={pending}
        onClick={() => switchMode(mode === 'admin' ? 'login' : 'admin')}>{mode === 'admin' ? 'Customer / Manager sign in' : 'Administrator sign in'}</button>}
    </div>
  </section>
}

export function ResetPasswordPage() {
  useSeo({
    title: 'Reset Password | Ezytek Clean',
    description: 'Set a new password for your Ezytek Clean account.',
    canonical: '/reset-password',
    noIndex: true,
  })
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const toast = useToast()
  const token = params.get('token') || ''
  const email = params.get('email') || ''
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [pending, setPending] = useState(false)

  async function submit(event) {
    event.preventDefault()
    if (pending) return
    if (newPassword.trim().length < 6) {
      setError('Password must be at least 6 characters long.')
      return
    }
    if (newPassword !== confirmPassword) {
      setError('Passwords must match.')
      return
    }
    setPending(true)
    setError('')
    try {
      await api('/reset-password', {
        method: 'POST',
        body: { email, token, newPassword, confirmPassword },
      })
      toast('Password reset successfully! Please sign in.')
      navigate('/login', { replace: true })
    } catch (failure) {
      setError(failure.message)
    } finally {
      setPending(false)
    }
  }

  return <section className="container account-page">
    <div className="form-panel auth-panel">
      <h1>Set a new password</h1>
      {!token || !email ? (
        <>
          <p className="muted">This password reset link is incomplete or invalid. Please request a new reset link.</p>
          <Link className="btn btn-primary" to="/login">Go to Sign In</Link>
        </>
      ) : (
        <form className="form-stack" onSubmit={submit}>
          <p className="muted">Resetting password for <strong>{email}</strong>.</p>
          <Field label="New password" type="password" autoComplete="new-password" minLength={6} maxLength={72}
            value={newPassword} onChange={(e) => setNewPassword(e.target.value)} disabled={pending} required />
          <Field label="Confirm new password" type="password" autoComplete="new-password" minLength={6} maxLength={72}
            value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} disabled={pending} required />
          {error && <p className="form-error" role="alert">{error}</p>}
          <button className="btn btn-primary" disabled={pending}>
            {pending ? 'Resetting password…' : 'Reset password'}
            <ArrowRight size={17} aria-hidden="true" />
          </button>
        </form>
      )}
    </div>
  </section>
}
