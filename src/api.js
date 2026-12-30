async function serializeBody(body) {
  if (body === undefined) return { bodyType: 'none', data: null }
  if (body instanceof FormData) {
    const entries = []
    for (const [key, value] of body.entries()) {
      if (value instanceof Blob) {
        const buffer = await value.arrayBuffer()
        entries.push({
          key,
          kind: 'file',
          name: value.name || 'upload.bin',
          type: value.type || 'application/octet-stream',
          buffer,
        })
      } else {
        entries.push({ key, kind: 'text', value: String(value) })
      }
    }
    return { bodyType: 'formdata', data: entries }
  }
  return { bodyType: 'json', data: body }
}

async function desktopApi(path, { method, body, signal }) {
  if (signal?.aborted) {
    throw new DOMException('The operation was aborted.', 'AbortError')
  }
  const serialized = await serializeBody(body)
  let abortListener
  const abortPromise = signal ? new Promise((_resolve, reject) => {
    abortListener = () => reject(new DOMException('The operation was aborted.', 'AbortError'))
    signal.addEventListener('abort', abortListener, { once: true })
  }) : null

  const callPromise = window.ezytekDesktop.apiRequest(path, { method, ...serialized })
  let result
  try {
    result = abortPromise ? await Promise.race([callPromise, abortPromise]) : await callPromise
  } finally {
    if (signal && abortListener) signal.removeEventListener('abort', abortListener)
  }

  if (!result || !result.ok || !result.payload || result.payload.success === false) {
    const fallback = (result?.status ?? 0) >= 500
      ? 'The backend is unavailable. Please try again.'
      : 'The request could not be completed.'
    const message = typeof result?.payload?.message === 'string'
      ? result.payload.message
      : result?.error || fallback
    const error = new Error(message)
    error.status = result?.status || 0
    if (result?.payload?.code) error.code = result.payload.code
    throw error
  }
  return result.payload
}

export async function api(path, { method = 'GET', body, signal } = {}) {
  if (!path.startsWith('/') || path.startsWith('//') || path.includes('\\')) {
    throw new Error('Invalid API path.')
  }
  if (typeof window !== 'undefined' && window.ezytekDesktop?.apiRequest) {
    return desktopApi(path, { method, body, signal })
  }
  const isFormData = body instanceof FormData
  const headers = { Accept: 'application/json' }
  if (body !== undefined && !isFormData) headers['Content-Type'] = 'application/json'

  let response
  try {
    response = await fetch('/api' + path, {
      method,
      credentials: 'same-origin',
      headers,
      body: body === undefined || isFormData ? body : JSON.stringify(body),
      signal,
    })
  } catch (error) {
    if (error.name === 'AbortError') throw error
    throw new Error('Could not reach the backend. Please try again.')
  }

  const payload = await response.json().catch(() => null)
  if (!response.ok || !payload || payload.success === false) {
    const fallback = response.status >= 500
      ? 'The backend is unavailable. Please try again.'
      : 'The request could not be completed.'
    const message = typeof payload?.message === 'string' ? payload.message : fallback
    const error = new Error(message)
    error.status = response.status
    throw error
  }
  return payload
}

export function assetUrl(value) {
  const first = Array.isArray(value) ? value[0] : value
  const raw = typeof first === 'object' && first !== null ? (first.url || first.key || '') : first
  if (typeof raw !== 'string' || !raw.trim()) return ''
  const link = raw.trim()
  if (/[\x00-\x1f\\]/.test(link)) return ''

  if (/^https?:\/\//i.test(link)) {
    try {
      const url = new URL(link)
      return url.username || url.password ? '' : url.href
    } catch {
      return ''
    }
  }

  if (/^(?:\/\/|[a-z][a-z0-9+.-]*:)/i.test(link)) return ''
  const path = link.startsWith('/') || link.startsWith('uploads/') ? link : 'uploads/' + link
  const url = new URL(path, 'https://backend.invalid')
  return '/api' + url.pathname + url.search
}
