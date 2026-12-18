import {
  BookOpen,
  PenLine,
  LogIn,
  LogOut,
  ShieldCheck,
  User,
} from 'lucide-react'
import { CropTriadEmblem } from './CropMotifs'

export default function Navbar({
  activeTab,
  onTabChange,
  researchCount,
  ideaCount,
  user,
  isAdmin,
  authLoading,
  onLogin,
  onLogout,
}) {
  const tabs = [
    {
      id: 'research',
      label: '연구 자료',
      icon: BookOpen,
      count: researchCount,
    },
    {
      id: 'ideas',
      label: '콘텐츠 아이디어·초고',
      icon: PenLine,
      count: ideaCount,
    },
  ]

  return (
    <header className="sticky top-0 z-30 border-b border-stone-200/80 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-3 py-3.5 lg:flex-row lg:items-center lg:justify-between">
          {/* Top row on mobile: Brand + Auth */}
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-forest-800 text-white shadow-xs ring-1 ring-wheat-200/40">
                <CropTriadEmblem className="h-8 w-8" />
              </div>
              <div>
                <h1 className="font-serif text-lg font-bold tracking-tight text-stone-900 sm:text-xl">
                  농학연구 아카이브
                </h1>
                <p className="text-xs font-medium tracking-wide text-stone-500">
                  콩 · 옥수수 · 밀 | Crop Science Archive
                </p>
              </div>
            </div>

            {/* Mobile Auth Button */}
            <div className="lg:hidden">
              <AuthControls
                user={user}
                isAdmin={isAdmin}
                authLoading={authLoading}
                onLogin={onLogin}
                onLogout={onLogout}
                compact
              />
            </div>
          </div>

          {/* Center/Right: Tabs + Desktop Auth */}
          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between lg:gap-4">
            <nav
              aria-label="주요 메뉴"
              className="flex items-center gap-1.5 rounded-xl bg-stone-100/90 p-1"
            >
              {tabs.map((tab) => {
                const Icon = tab.icon
                const isActive = activeTab === tab.id
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => onTabChange(tab.id)}
                    className={`flex flex-1 items-center justify-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium transition-all sm:flex-none ${
                      isActive
                        ? 'bg-forest-800 text-white shadow-xs'
                        : 'text-stone-600 hover:bg-white/70 hover:text-stone-900'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{tab.label}</span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                        isActive
                          ? 'bg-white/20 text-white'
                          : 'bg-stone-200/80 text-stone-600'
                      }`}
                    >
                      {tab.count}
                    </span>
                  </button>
                )
              })}
            </nav>

            <div className="hidden lg:block">
              <AuthControls
                user={user}
                isAdmin={isAdmin}
                authLoading={authLoading}
                onLogin={onLogin}
                onLogout={onLogout}
              />
            </div>
          </div>
        </div>
      </div>
    </header>
  )
}

function AuthControls({
  user,
  isAdmin,
  authLoading,
  onLogin,
  onLogout,
  compact = false,
}) {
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
        <span>관리자 로그인</span>
      </button>
    )
  }

  return (
    <div className="flex items-center gap-2">
      <div
        className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium ${
          isAdmin
            ? 'border-forest-200 bg-forest-50 text-forest-800'
            : 'border-amber-200 bg-amber-50 text-amber-800'
        }`}
        title={user.email || ''}
      >
        {isAdmin ? (
          <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
        ) : (
          <User className="h-3.5 w-3.5 shrink-0" />
        )}
        <span className={compact ? 'max-w-[96px] truncate' : 'max-w-[160px] truncate'}>
          {isAdmin ? '관리자' : '읽기 전용'}
          {!compact && user.email ? ` · ${user.email.split('@')[0]}` : ''}
        </span>
      </div>

      <button
        type="button"
        onClick={onLogout}
        className="inline-flex items-center gap-1 rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 text-xs font-medium text-stone-600 transition hover:border-stone-300 hover:bg-stone-50 hover:text-stone-900"
      >
        <LogOut className="h-3.5 w-3.5" />
        <span>로그아웃</span>
      </button>
    </div>
  )
}
