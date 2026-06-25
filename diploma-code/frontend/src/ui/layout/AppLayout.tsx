import { useEffect } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import {
  BarChart3,
  Boxes,
  ClipboardList,
  LogOut,
  Package,
  Repeat,
  SunMoon,
} from 'lucide-react'

import { cn } from '../../lib/cn'
import { getSocket } from '../../lib/realtime'
import { useAuthStore } from '../../state/authStore'
import { useUIStore } from '../../state/uiStore'
import { Button } from '../primitives/Button'
import { LanguageSwitcher } from '../LanguageSwitcher'
import { toast } from 'sonner'

const nav = [
  { to: '/app', key: 'nav.dashboard', icon: Boxes },
  { to: '/app/products', key: 'nav.products', icon: Package },
  { to: '/app/warehouses', key: 'nav.warehouses', icon: ClipboardList },
  { to: '/app/stock', key: 'nav.stock', icon: Repeat },
  { to: '/app/procurement', key: 'nav.procurement', icon: ClipboardList },
  { to: '/app/reports', key: 'nav.reports', icon: BarChart3 },
]

export function AppLayout() {
  const { t } = useTranslation();
  const user = useAuthStore((s) => s.user)
  const logout = useAuthStore((s) => s.logout)
  const toggleTheme = useUIStore((s) => s.toggleTheme)
  const navigate = useNavigate()

  useEffect(() => {
    const s = getSocket()
    const onMovement = (payload: any) => {
      toast.message('Realtime update', {
        description: `Stock movement: ${payload?.type ?? '—'} (${payload?.qty ?? '—'})`,
      })
    }
    s.on('stock:movement', onMovement)
    return () => {
      s.off('stock:movement', onMovement)
    }
  }, [])

  return (
    <div className="min-h-full bg-gradient-to-b from-indigo-500/10 via-transparent to-purple-500/10 dark:from-indigo-500/12 dark:to-purple-500/12">
      <div className="pointer-events-none fixed inset-0 -z-10 opacity-70">
        <div className="absolute inset-0 bg-grid" />
        <div className="absolute left-1/2 top-[-180px] h-[420px] w-[420px] -translate-x-1/2 rounded-full bg-gradient-to-tr from-sky-500/30 to-fuchsia-500/25 blur-3xl" />
        <div className="absolute right-[-120px] top-[160px] h-[340px] w-[340px] rounded-full bg-gradient-to-tr from-indigo-500/25 to-purple-500/25 blur-3xl" />
      </div>

      <div className="mx-auto grid min-h-full max-w-7xl grid-cols-1 gap-4 p-4 md:grid-cols-[280px_1fr] md:gap-5 md:p-6">
        <aside className="glass rounded-3xl p-4 md:sticky md:top-6 md:h-[calc(100vh-3rem)]">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="h-9 w-9 rounded-2xl bg-gradient-to-br from-indigo-500/70 to-purple-500/70 shadow-glow" />
              <div>
                <div className="text-sm font-semibold text-zinc-50 dark:text-zinc-50">
                  StoreControl
                </div>
                <div className="text-xs text-zinc-500 dark:text-zinc-400">Management System</div>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <LanguageSwitcher />
              <Button variant="ghost" size="sm" onClick={toggleTheme} aria-label="Toggle theme">
                <SunMoon className="h-4 w-4" />
              </Button>
            </div>
          </div>

          <nav className="space-y-1">
            {nav.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/app'}
                className={({ isActive }) =>
                  cn(
                    'group flex items-center gap-3 rounded-2xl px-3 py-2 text-sm transition',
                    isActive
                      ? 'bg-gradient-to-r from-indigo-500/18 to-purple-500/14 text-zinc-50 shadow-[0_0_0_1px_rgba(255,255,255,0.10)]'
                      : 'text-zinc-300 hover:bg-white/6 hover:text-zinc-50 dark:text-zinc-300',
                  )
                }
              >
                <item.icon className="h-4 w-4 text-zinc-400 group-hover:text-zinc-200" />
                <span>{t(item.key)}</span>
              </NavLink>
            ))}
          </nav>

          <div className="mt-5 border-t border-white/8 pt-4">
            <div className="flex items-center justify-between rounded-2xl bg-white/3 px-3 py-2">
              <div>
                <div className="text-xs text-zinc-400">{t('nav.signedInAs')}</div>
                <div className="text-sm font-medium text-zinc-100">{user?.username ?? '—'}</div>
              </div>
              <span className="rounded-full border border-white/10 bg-white/6 px-2 py-1 text-xs text-zinc-200">
                {user?.role ?? '—'}
              </span>
            </div>

            <div className="mt-3 grid gap-2">
              <Button
                variant="danger"
                size="sm"
                onClick={() => {
                  logout()
                  navigate('/login')
                }}
              >
                <LogOut className="h-4 w-4" />
                {t('nav.logout')}
              </Button>
            </div>
          </div>
        </aside>

        <main className="space-y-5">
          <header className="glass rounded-3xl p-4 md:p-5">
            <div className="flex items-center justify-between gap-4">
              <div>
                <div className="text-sm text-zinc-400">{t('common.workspace')}</div>
                <div className="text-lg font-semibold text-zinc-50">StoreControl</div>
              </div>
              <div className="hidden items-center gap-2 md:flex">
                <Button variant="secondary" size="sm" onClick={() => navigate('/app/products')}>
                  <Package className="h-4 w-4" />
                  {t('products.newProduct')}
                </Button>
                <Button size="sm" onClick={() => navigate('/app/procurement')}>
                  <ClipboardList className="h-4 w-4" />
                  {t('common.newPO')}
                </Button>
              </div>
            </div>
          </header>

          <Outlet />
        </main>
      </div>
    </div>
  )
}

