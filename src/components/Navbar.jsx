import {
  LogIn,
  LogOut,
  ShieldCheck,
  UserCheck,
  User,
  Lock,
} from 'lucide-react'
import { APP_MODULES, canAccessModule } from '../config/features'
import { ROLE_META } from '../firebase'
import { CropTriadEmblem } from './CropMotifs'

export default function Navbar({
  activeTab,
  onTabChange,
  counts,
  user,
  userRole,
  authLoading,
  onLogin,
  onLogout,
}) {
  const visibleModules = APP_MODULES.filter((mod) =>
    canAccessModule(userRole, mod.minRole)
  )

  return (
    <header className="sticky top-0 z-30 border-b border-stone-200/80 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Top Bar: Brand + Auth */}
        <div className="flex items-center justify-between gap-3 py-3">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-forest-800 text-white shadow-xs ring-1 ring-wheat-200/40">
              <CropTriadEmblem className="h-8 w-8" />
            </div>
            <div>
              <h1 className="font-serif text-lg font-bold tracking-tight text-stone-900 sm:text-xl">
                농학연구 아카이브
              </h1>
              <p className="text-xs font-medium tracking-wide text-stone-500">
                콩 · 옥수수 · 밀 | Crop Science Lab OS
              </p>
            </div>
          </div>

          <AuthControls
            user={user}
            userRole={userRole}
            authLoading={authLoading}
            onLogin={onLogin}
            onLogout={onLogout}
          />
        </div>

        {/* Bottom Bar: Modular Navigation Tabs */}
        <nav
          aria-label="연구실 주요 메뉴"
          className="-mx-4 flex items-center gap-1.5 overflow-x-auto border-t border-stone-100 px-4 py-2 sm:mx-0 sm:px-0"
        >
          {visibleModules.map((mod) => {
            const Icon = mod.icon
            const isActive = activeTab === mod.id
            const badgeCount = counts?.[mod.countKey]
            return (
              <button
                key={mod.id}
                type="button"
                onClick={() => onTabChange(mod.id)}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition-all sm:text-sm ${
                  isActive
                    ? 'bg-forest-800 text-white shadow-xs'
                    : 'text-stone-600 hover:bg-stone-100 hover:text-stone-900'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{mod.label}</span>
                {mod.privateBadge && (
                  <Lock
                    className={`h-3 w-3 ${
                      isActive ? 'text-wheat-200' : 'text-amber-600/80'
                    }`}
                  />
                )}
                {typeof badgeCount === 'number' && (
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[11px] font-semibold ${
                      isActive
                        ? 'bg-white/20 text-white'
                        : 'bg-stone-200/80 text-stone-600'
                    }`}
                  >
                    {badgeCount}
                  </span>
                )}
              </button>
            )
          })}
        </nav>
      </div>
    </header>
  )
}

function AuthControls({ user, userRole, authLoading, onLogin, onLogout }) {
  if (authLoading) {
    return (
      <div className="rounded-lg border border-stone-200 bg-stone-50 px-3 py-2 text-xs text-stone-400">
        계정 확인 중...
      </div>
    )
  }

  if (!user) {
    return (
      <button
        type="button"
        onClick={onLogin}
        className="inline-flex items-center gap-1.5 rounded-xl border border-forest-800/25 bg-forest-50 px-3.5 py-2 text-xs font-semibold text-forest-800 transition hover:bg-forest-800 hover:text-white"
      >
        <LogIn className="h-3.5 w-3.5" />
        <span>연구실 로그인</span>
      </button>
    )
  }

  const meta = ROLE_META[userRole] || ROLE_META.visitor
  const RoleIcon =
    userRole === 'admin'
      ? ShieldCheck
      : userRole === 'member'
      ? UserCheck
      : User

  return (
    <div className="flex items-center gap-2">
      <div
        className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold ${meta.badgeClass}`}
        title={`${meta.label} (${user.email || ''})`}
      >
        <RoleIcon className="h-3.5 w-3.5 shrink-0" />
        <span className="max-w-[140px] truncate sm:max-w-[200px]">
          {meta.shortLabel}
          {user.email ? ` · ${user.email.split('@')[0]}` : ''}
        </span>
      </div>

      <button
        type="button"
        onClick={onLogout}
        className="inline-flex items-center gap-1 rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 text-xs font-medium text-stone-600 transition hover:border-stone-300 hover:bg-stone-50 hover:text-stone-900"
      >
        <LogOut className="h-3.5 w-3.5" />
        <span className="hidden sm:inline">로그아웃</span>
      </button>
    </div>
  )
}
