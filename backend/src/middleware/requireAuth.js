import { HttpError } from '../lib/httpError.js'
import { verifyAccessToken } from '../lib/authTokens.js'

export function requireAuth(req, _res, next) {
  const header = req.headers.authorization || ''
  const token = header.startsWith('Bearer ') ? header.slice(7) : null
  if (!token) return next(new HttpError(401, 'Missing access token'))

  try {
    const payload = verifyAccessToken(token)
    req.auth = payload
    next()
  } catch {
    next(new HttpError(401, 'Invalid access token'))
  }
}

export function requireRole(...allowed) {
  return (req, _res, next) => {
    const role = req.auth?.role
    if (!role) return next(new HttpError(401, 'Unauthorized'))
    if (!allowed.includes(role)) return next(new HttpError(403, 'Forbidden'))
    next()
  }
}

