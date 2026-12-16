export function backendOrigin(value) {
  if (!value) throw new Error('Set BACKEND_URL in WebReact/.env.')
  const url = new URL(value)
  if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password ||
      url.pathname !== '/' || url.search || url.hash) {
    throw new Error('BACKEND_URL must be an HTTP or HTTPS origin without a path.')
  }
  return url.origin
}

export function allowApiRequest(req, res, next) {
  const method = req.method || 'GET'
  const path = (req.url || '/').split('?')[0]
  const readOnly = ['GET', 'HEAD', 'OPTIONS'].includes(method)
  const browserSite = req.headers['sec-fetch-site']
  const origin = req.headers.origin

  // The backend keeps these legacy GET aliases for other clients.
  if (readOnly && /^\/(?:logout|user\/card\/[^/]+)\/?$/i.test(path)) {
    reply(405, 'Use the website controls to complete this action.')
    return
  }
  if (!readOnly && ((browserSite && browserSite !== 'same-origin') ||
      (origin && !isSameHost(origin, req.headers.host)))) {
    reply(403, 'This action must originate from the website.')
    return
  }
  next()

  function reply(status, message) {
    res.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' })
    res.end(JSON.stringify({ message }))
  }
}

function isSameHost(origin, host) {
  try {
    const url = new URL(origin)
    return ['http:', 'https:'].includes(url.protocol) && url.host === host
  } catch {
    return false
  }
}
