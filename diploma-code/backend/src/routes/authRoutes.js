import { Router } from 'express'
import bcrypt from 'bcrypt'
import { z } from 'zod'

import { prisma } from '../lib/prisma.js'
import { HttpError } from '../lib/httpError.js'
import {
  REFRESH_COOKIE,
  hashToken,
  newJti,
  refreshCookieOptions,
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
} from '../lib/authTokens.js'

export const authRouter = Router()

const RegisterSchema = z.object({
  username: z.string().min(3).max(32),
  password: z.string().min(6).max(128),
  role: z.enum(['Admin', 'Manager', 'Staff']).default('Staff'),
})

const LoginSchema = z.object({
  username: z.string().min(1),
  password: z.string().min(1),
})

function toUserDTO(user) {
  return { id: user.id, username: user.username, role: user.role.name }
}

/**
 * @openapi
 * /api/auth/register:
 *   post:
 *     summary: Register a user
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               username: { type: string }
 *               password: { type: string }
 *               role: { type: string, enum: [Admin, Manager, Staff] }
 *     responses:
 *       200:
 *         description: Session created
 */
authRouter.post('/register', async (req, res, next) => {
  try {
    const body = RegisterSchema.parse(req.body)
    const role = await prisma.role.findUnique({ where: { name: body.role } })
    if (!role) throw new HttpError(400, 'Invalid role')

    const passwordHash = await bcrypt.hash(body.password, 10)
    const user = await prisma.user.create({
      data: {
        username: body.username,
        passwordHash,
        roleId: role.id,
      },
      include: { role: true },
    })

    const accessToken = signAccessToken({
      userId: user.id,
      username: user.username,
      role: user.role.name,
    })

    const jti = newJti()
    const refreshToken = signRefreshToken({ userId: user.id, jti })
    await prisma.refreshToken.create({
      data: {
        userId: user.id,
        jti,
        tokenHash: hashToken(refreshToken),
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      },
    })

    res.cookie(REFRESH_COOKIE, refreshToken, refreshCookieOptions())
    res.json({ accessToken, user: toUserDTO(user) })
  } catch (e) {
    next(e)
  }
})

/**
 * @openapi
 * /api/auth/login:
 *   post:
 *     summary: Login
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *     responses:
 *       200:
 *         description: Session created
 */
authRouter.post('/login', async (req, res, next) => {
  try {
    const body = LoginSchema.parse(req.body)
    const user = await prisma.user.findUnique({
      where: { username: body.username },
      include: { role: true },
    })
    if (!user) throw new HttpError(401, 'Invalid credentials')

    const ok = await bcrypt.compare(body.password, user.passwordHash)
    if (!ok) throw new HttpError(401, 'Invalid credentials')

    const accessToken = signAccessToken({
      userId: user.id,
      username: user.username,
      role: user.role.name,
    })

    const jti = newJti()
    const refreshToken = signRefreshToken({ userId: user.id, jti })
    await prisma.refreshToken.create({
      data: {
        userId: user.id,
        jti,
        tokenHash: hashToken(refreshToken),
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      },
    })

    res.cookie(REFRESH_COOKIE, refreshToken, refreshCookieOptions())
    res.json({ accessToken, user: toUserDTO(user) })
  } catch (e) {
    next(e)
  }
})

/**
 * @openapi
 * /api/auth/refresh:
 *   post:
 *     summary: Rotate refresh token and issue new access token
 *     tags: [Auth]
 *     responses:
 *       200:
 *         description: Session refreshed
 */
authRouter.post('/refresh', async (req, res, next) => {
  try {
    const raw = req.cookies?.[REFRESH_COOKIE]
    if (!raw) throw new HttpError(401, 'Missing refresh token')

    let payload
    try {
      payload = verifyRefreshToken(raw)
    } catch {
      throw new HttpError(401, 'Invalid refresh token')
    }
    if (payload?.typ !== 'refresh') throw new HttpError(401, 'Invalid refresh token')

    const jti = payload.jti
    const userId = payload.sub
    if (!jti || !userId) throw new HttpError(401, 'Invalid refresh token')

    const tokenHash = hashToken(raw)
    const row = await prisma.refreshToken.findFirst({
      where: { jti, tokenHash, revokedAt: null, userId },
    })
    if (!row) throw new HttpError(401, 'Refresh token revoked')
    if (row.expiresAt.getTime() < Date.now()) throw new HttpError(401, 'Refresh token expired')

    // rotate
    await prisma.refreshToken.update({
      where: { id: row.id },
      data: { revokedAt: new Date() },
    })

    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: { role: true },
    })
    if (!user) throw new HttpError(401, 'User not found')

    const accessToken = signAccessToken({
      userId: user.id,
      username: user.username,
      role: user.role.name,
    })

    const newRefreshJti = newJti()
    const refreshToken = signRefreshToken({ userId: user.id, jti: newRefreshJti })
    await prisma.refreshToken.create({
      data: {
        userId: user.id,
        jti: newRefreshJti,
        tokenHash: hashToken(refreshToken),
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      },
    })

    res.cookie(REFRESH_COOKIE, refreshToken, refreshCookieOptions())
    res.json({ accessToken, user: toUserDTO(user) })
  } catch (e) {
    next(e)
  }
})

/**
 * @openapi
 * /api/auth/logout:
 *   post:
 *     summary: Logout (revoke refresh token)
 *     tags: [Auth]
 *     responses:
 *       200:
 *         description: Logged out
 */
authRouter.post('/logout', async (req, res, next) => {
  try {
    const raw = req.cookies?.[REFRESH_COOKIE]
    if (raw) {
      try {
        const payload = verifyRefreshToken(raw)
        const jti = payload?.jti
        if (jti) {
          await prisma.refreshToken.updateMany({
            where: { jti, tokenHash: hashToken(raw), revokedAt: null },
            data: { revokedAt: new Date() },
          })
        }
      } catch {
        // ignore
      }
    }

    res.clearCookie(REFRESH_COOKIE, { ...refreshCookieOptions(), maxAge: 0 })
    res.json({ ok: true })
  } catch (e) {
    next(e)
  }
})

