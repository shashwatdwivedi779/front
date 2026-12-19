import { useEffect, useState } from 'react'
import { api } from './api'

const CACHE_TTL_MS = 5 * 60 * 1000 // 5 minutes for public catalog data
const responseCache = new Map()
const inFlightRequests = new Map()

// Only cache public, non-personalized GET endpoints so private user/admin data is never shared
function isCacheablePublicPath(path) {
  if (typeof path !== 'string') return false
  return path === '/' || path.startsWith('/products') || path === '/workproof'
}

function getFreshCached(path) {
  if (!isCacheablePublicPath(path)) return null
  const entry = responseCache.get(path)
  if (!entry) return null
  if (Date.now() - entry.timestamp > CACHE_TTL_MS) {
    responseCache.delete(path)
    return null
  }
  return entry.data
}

export function invalidateCache(prefix = '') {
  if (!prefix) {
    responseCache.clear()
    return
  }
  for (const key of responseCache.keys()) {
    if (key.startsWith(prefix)) responseCache.delete(key)
  }
}

export function useRequest(path) {
  const [attempt, setAttempt] = useState(0)
  const [result, setResult] = useState(() => {
    const cached = path ? getFreshCached(path) : null
    return cached ? { path, attempt: 0, data: cached } : {}
  })

  useEffect(() => {
    if (!path) return

    const cacheable = isCacheablePublicPath(path)
    if (cacheable && attempt === 0) {
      const cached = getFreshCached(path)
      if (cached) {
        setResult({ path, attempt, data: cached })
        return
      }
    }

    let cancelled = false
    const controller = new AbortController()

    let promise
    if (cacheable && attempt === 0 && inFlightRequests.has(path)) {
      promise = inFlightRequests.get(path)
    } else {
      promise = api(path, { signal: cacheable ? undefined : controller.signal })
      if (cacheable) {
        inFlightRequests.set(path, promise)
        promise.finally(() => {
          if (inFlightRequests.get(path) === promise) {
            inFlightRequests.delete(path)
          }
        })
      }
    }

    promise.then((data) => {
      if (cacheable) {
        responseCache.set(path, { data, timestamp: Date.now() })
      }
      if (!cancelled) setResult({ path, attempt, data })
    }).catch((error) => {
      if (!cancelled && error.name !== 'AbortError') {
        setResult({ path, attempt, error })
      }
    })

    return () => {
      cancelled = true
      if (!cacheable) controller.abort()
    }
  }, [path, attempt])

  const cachedNow = path && attempt === 0 ? getFreshCached(path) : null
  const current = result.path === path && result.attempt === attempt
    ? result
    : (cachedNow ? { path, attempt, data: cachedNow } : {})

  return {
    ...current,
    loading: Boolean(path && current.path !== path),
    retry: () => {
      if (path) responseCache.delete(path)
      setAttempt((count) => count + 1)
    },
  }
}
