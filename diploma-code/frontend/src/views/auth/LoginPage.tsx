import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Lock, User } from 'lucide-react'
import { toast } from 'sonner'

import { api } from '../../lib/api'
import { Card } from '../../ui/primitives/Card'
import { Input } from '../../ui/primitives/Input'
import { Button } from '../../ui/primitives/Button'
import { useAuthStore } from '../../state/authStore'
import { AuthBackground } from './AuthBackground'

export function LoginPage() {
  const { t } = useTranslation();
  const navigate = useNavigate()
  const setSession = useAuthStore((s) => s.setSession)
  const [username, setUsername] = useState('admin')
  const [password, setPassword] = useState('admin123')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const canSubmit = useMemo(
    () => username.trim().length >= 3 && password.trim().length >= 6 && !busy,
    [username, password, busy],
  )

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      const res = await api.post('/auth/login', { username, password })
      setSession(res.data.accessToken, res.data.user)
      toast.success(t('auth.welcome'))
      navigate('/app')
    } catch (err: any) {
      const message =
        err?.response?.data?.message || err?.message || 'Could not sign in. Try again.'
      setError(message)
      toast.error('Login failed', { description: message })
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="relative min-h-full">
      <AuthBackground />
      <div className="mx-auto flex min-h-full max-w-7xl items-center justify-center px-4 py-10">
        <div className="w-full max-w-md">
          <div className="mb-6 text-center">
            <div className="mx-auto mb-3 h-12 w-12 rounded-3xl bg-gradient-to-br from-indigo-500/70 to-purple-500/70 shadow-glow" />
            <div className="text-2xl font-semibold text-zinc-900 dark:text-zinc-50">
              {t('auth.title')}
            </div>
            <div className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
              {t('auth.subtitle')}
            </div>
          </div>

          <Card className="p-6">
            <form onSubmit={onSubmit} className="space-y-3">
              <div>
                <div className="mb-1 text-sm font-medium text-zinc-700 dark:text-zinc-200">
                  {t('auth.username')}
                </div>
                <Input
                  icon={<User className="h-4 w-4" />}
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="admin / manager / staff"
                  autoComplete="username"
                />
              </div>

              <div>
                <div className="mb-1 text-sm font-medium text-zinc-700 dark:text-zinc-200">
                  {t('auth.password')}
                </div>
                <Input
                  icon={<Lock className="h-4 w-4" />}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  type="password"
                  autoComplete="current-password"
                />
              </div>

              {error ? (
                <div className="rounded-2xl border border-rose-500/25 bg-rose-500/10 px-3 py-2 text-sm text-rose-200">
                  {error}
                </div>
              ) : null}

              <Button className="w-full" disabled={!canSubmit} type="submit">
                {busy ? t('auth.signingIn') : t('auth.signIn')}
              </Button>

              <div className="pt-2 text-center text-sm text-zinc-600 dark:text-zinc-400">
                {t('auth.noAccount')} {' '}
                <Link
                  to="/register"
                  className="text-indigo-600 transition hover:text-indigo-500 dark:text-indigo-300 dark:hover:text-indigo-200"
                >
                  {t('auth.createOne')}
                </Link>
              </div>
            </form>
          </Card>

          <div className="mt-4 text-center text-xs text-zinc-500">
            {t('auth.demoSeeds')}: <span className="text-zinc-400">admin/admin123</span>,{' '}
            <span className="text-zinc-400">manager/manager123</span>,{' '}
            <span className="text-zinc-400">staff/staff123</span>
          </div>
        </div>
      </div>
    </div>
  )
}

