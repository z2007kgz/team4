import 'dotenv/config'
import http from 'node:http'
import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import cookieParser from 'cookie-parser'
import pinoHttp from 'pino-http'
import swaggerUi from 'swagger-ui-express'

import { env } from './lib/env.js'
import { logger } from './lib/logger.js'
import { buildOpenApiSpec } from './lib/openapi.js'
import { createSocket } from './lib/socket.js'
import { apiRouter } from './routes/apiRouter.js'
import { errorHandler } from './lib/errorHandler.js'

const app = express()
const server = http.createServer(app)
const io = createSocket(server)

app.set('io', io)

app.use(
  pinoHttp({
    logger,
    customLogLevel: (_req, res, err) => {
      if (err || res.statusCode >= 500) return 'error'
      if (res.statusCode >= 400) return 'warn'
      return 'info'
    },
  }),
)

app.use(helmet())
app.use(
  cors({
    origin: true,
    credentials: true,
  }),
)
app.use(express.json({ limit: '1mb' }))
app.use(cookieParser())

app.get('/health', (_req, res) => res.json({ ok: true }))

const spec = buildOpenApiSpec()
app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(spec, { explorer: true }))

app.use('/api', apiRouter)
app.use(errorHandler)

server.listen(env.PORT, () => {
  logger.info({ port: env.PORT }, 'API listening')
})

