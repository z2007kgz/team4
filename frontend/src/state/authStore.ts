import { create } from 'zustand'

import { getAccessToken, setAccessToken } from '../lib/storage'

export type UserDTO = {
  id: string
  username: string
  role: 'Admin' | 'Manager' | 'Staff'
}

type AuthStatus = 'loading' | 'ready'

type AuthState = {
  status: AuthStatus
  accessToken: string | null
  user: UserDTO | null
  setSession: (accessToken: string, user: UserDTO) => void
  logout: () => void
  hydrate: () => void
}

export const useAuthStore = create<AuthState>((set) => ({
  status: 'loading',
  accessToken: null,
  user: null,
  setSession: (accessToken, user) => {
    setAccessToken(accessToken)
    localStorage.setItem('wpms_user', JSON.stringify(user))
    set({ accessToken, user, status: 'ready' })
  },
  logout: () => {
    setAccessToken(null)
    localStorage.removeItem('wpms_user')
    set({ accessToken: null, user: null, status: 'ready' })
  },
  hydrate: () => {
    const token = getAccessToken()
    const storedUser = localStorage.getItem('wpms_user')
    const user = storedUser ? JSON.parse(storedUser) : null
    set({ accessToken: token, user, status: 'ready' })
  },
}))

// auto-hydrate once on import
useAuthStore.getState().hydrate()

