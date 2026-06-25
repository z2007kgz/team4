import axios, { AxiosError } from 'axios'

import { getAccessToken, setAccessToken } from './storage'
import { useAuthStore } from '../state/authStore'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000'

export const api = axios.create({
  baseURL: `${API_URL}/api`,
  withCredentials: true,
  timeout: 20000,
})

api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().accessToken || getAccessToken()
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

let refreshPromise: Promise<string | null> | null = null

async function refreshAccessToken(): Promise<string | null> {
  const { setSession } = useAuthStore.getState()
  try {
    const res = await axios.post(
      `${API_URL}/api/auth/refresh`,
      {},
      { withCredentials: true, timeout: 20000 },
    )
    const token = res.data?.accessToken as string | undefined
    const user = res.data?.user
    if (!token) return null
    setAccessToken(token)
    setSession(token, user)
    return token
  } catch {
    return null
  }
}

api.interceptors.response.use(
  (r) => r,
  async (error: AxiosError) => {
    const status = error.response?.status
    const original = error.config
    if (!original) throw error

    const isAuthError = status === 401
    const isRefreshCall = original.url?.includes('/auth/refresh')
    // @ts-expect-error custom flag
    const alreadyRetried = Boolean(original._retry)

    if (isAuthError && !alreadyRetried && !isRefreshCall) {
      // @ts-expect-error custom flag
      original._retry = true

      refreshPromise ??= refreshAccessToken().finally(() => {
        refreshPromise = null
      })
      const token = await refreshPromise

      if (token) {
        original.headers = original.headers ?? {}
        original.headers.Authorization = `Bearer ${token}`
        return api.request(original)
      }

      useAuthStore.getState().logout()
    }

    throw error
  },
)

