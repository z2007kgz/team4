import type { PropsWithChildren } from 'react'
import { Navigate, useLocation } from 'react-router-dom'

import { useAuthStore } from '../state/authStore'

export function RequireAuth({ children }: PropsWithChildren) {
  const location = useLocation()
  const status = useAuthStore((s) => s.status)
  const accessToken = useAuthStore((s) => s.accessToken)

  if (status === 'loading') return null
  if (!accessToken) return <Navigate to="/login" replace state={{ from: location }} />
  return children
}

