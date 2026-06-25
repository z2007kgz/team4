import crypto from 'node:crypto'
import jwt from 'jsonwebtoken'

import { env } from './env.js'

export const REFRESH_COOKIE = 'wpms_refresh'

export function hashToken(raw) {
  return crypto.createHash('sha256').update(raw).digest('hex')
}

export function newJti() {
  return crypto.randomUUID()
}

export function signAccessToken({ userId, username, role }) {
  return jwt.sign({ sub: userId, username, role }, env.JWT_ACCESS_SECRET, {
    expiresIn: env.JWT_ACCESS_EXPIRES_IN,
  })
}

export function signRefreshToken({ userId, jti }) {
  return jwt.sign({ sub: userId, jti, typ: 'refresh' }, env.JWT_REFRESH_SECRET, {
    expiresIn: env.JWT_REFRESH_EXPIRES_IN,
  })
}

export function verifyAccessToken(token) {
  return jwt.verify(token, env.JWT_ACCESS_SECRET)
}

export function verifyRefreshToken(token) {
  return jwt.verify(token, env.JWT_REFRESH_SECRET)
}

export function refreshCookieOptions() {
  const secure = env.COOKIE_SECURE ?? false
  return {
    httpOnly: true,
    sameSite: 'lax',
    secure,
    path: '/api/auth',
    domain: env.COOKIE_DOMAIN || undefined,
    maxAge: 1000 * 60 * 60 * 24 * 7,
  }
}

