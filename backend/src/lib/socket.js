import { Server } from 'socket.io'

export function createSocket(httpServer) {
  const io = new Server(httpServer, {
    cors: { origin: true, credentials: true },
  })

  io.on('connection', (socket) => {
    socket.emit('hello', { ok: true })
  })

  return io
}

