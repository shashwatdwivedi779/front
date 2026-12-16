import { useEffect, useState } from 'react'
import { api } from './api'

export function useRequest(path) {
  const [attempt, setAttempt] = useState(0)
  const [result, setResult] = useState({})

  useEffect(() => {
    if (!path) return
    const controller = new AbortController()
    api(path, { signal: controller.signal }).then((data) => {
      if (!controller.signal.aborted) setResult({ path, attempt, data })
    }).catch((error) => {
      if (!controller.signal.aborted) setResult({ path, attempt, error })
    })
    return () => controller.abort()
  }, [path, attempt])

  const current = result.path === path && result.attempt === attempt ? result : {}
  return {
    ...current,
    loading: Boolean(path && current.path !== path),
    retry: () => setAttempt((count) => count + 1),
  }
}
