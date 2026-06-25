import { ZodError } from 'zod'
import { Prisma } from '@prisma/client'
import { HttpError } from './httpError.js'
import { logger } from './logger.js'

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, _req, res, _next) {
  if (err instanceof ZodError) {
    return res.status(400).json({
      message: 'Validation error',
      issues: err.issues,
    })
  }

  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === 'P2002') {
      return res.status(409).json({ message: 'Unique constraint violation', meta: err.meta })
    }
  }

  if (err instanceof Prisma.PrismaClientInitializationError) {
    const message = err.message || ''
    if (message.includes('P1001') || message.includes("Can't reach database server")) {
      return res.status(503).json({
        message: 'Database is unreachable. Check DATABASE_URL host/port and DB service.',
      })
    }
    if (message.includes('Authentication failed')) {
      return res.status(503).json({
        message: 'Database authentication failed. Check DATABASE_URL username/password.',
      })
    }
    return res.status(503).json({ message: 'Database initialization failed.' })
  }

  if (err instanceof HttpError) {
    return res.status(err.status).json({ message: err.message, details: err.details })
  }

  // fallback
  logger.error({ err }, 'Unhandled error')
  const status = err?.status || 500
  const message = status >= 500 ? 'Server error' : err?.message || 'Error'
  res.status(status).json({ message })
}

