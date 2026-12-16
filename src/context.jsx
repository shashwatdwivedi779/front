import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import { Check, CircleAlert, X } from 'lucide-react'
import { api } from './api'

const AuthContext = createContext(null)
const ToastContext = createContext(null)
const loadingSession = { status: 'loading', user: null, error: null }
const emptySession = { status: 'ready', user: null, error: null }

async function getUser(signal) {
  const response = await api('/user', { signal })
  return response.data?.user ?? null
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(loadingSession)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    getUser(controller.signal).then((user) => {
      if (!controller.signal.aborted) setSession({ ...emptySession, user })
    }).catch((error) => {
      if (controller.signal.aborted) return
      setSession({ ...emptySession, error: [401, 403].includes(error.status) ? null : error })
    })
    return () => controller.abort()
  }, [attempt])

  async function authenticate(path, body) {
    await api(path, { method: 'POST', body })
    const user = await getUser()
    if (!user) throw new Error('The backend could not confirm your session.')
    setSession({ ...emptySession, user })
    return user
  }

  async function logout() {
    try {
      await api('/logout', { method: 'POST' })
    } catch (error) {
      if (error.status !== 401) throw error
    }
    setSession(emptySession)
  }

  function retry() {
    setSession(loadingSession)
    setAttempt((count) => count + 1)
  }

  return <AuthContext.Provider value={{ ...session, authenticate, logout, retry }}>{children}</AuthContext.Provider>
}

export function useAuth() {
  return useContext(AuthContext)
}

export function ToastProvider({ children }) {
  const [current, setCurrent] = useState(null)
  const timer = useRef(null)

  const dismiss = useCallback(() => {
    clearTimeout(timer.current)
    setCurrent(null)
  }, [])

  useEffect(() => () => clearTimeout(timer.current), [])

  const show = useCallback((message, type = 'success') => {
    clearTimeout(timer.current)
    setCurrent({ message, type })
    timer.current = setTimeout(dismiss, 4500)
  }, [dismiss])

  return <ToastContext.Provider value={show}>
    {children}
    {current && <div className={'site-toast site-toast-' + current.type} role={current.type === 'error' ? 'alert' : 'status'}>
      {current.type === 'error' ? <CircleAlert size={19} /> : <Check size={19} />}
      <span>{current.message}</span>
      <button type="button" className="icon-button" aria-label="Dismiss notification" onClick={dismiss}><X size={17} /></button>
    </div>}
  </ToastContext.Provider>
}

export function useToast() {
  return useContext(ToastContext)
}
