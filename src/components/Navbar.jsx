import { Sprout, BookOpen, PenLine } from 'lucide-react'

export default function Navbar({ activeTab, onTabChange, researchCount, ideaCount }) {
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
        <div className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
          {/* Brand Title */}
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-forest-800 text-white shadow-xs">
              <Sprout className="h-5 w-5" strokeWidth={2} />
            </div>
            <div>
              <h1 className="font-serif text-lg font-bold tracking-tight text-stone-900 sm:text-xl">
                농학연구 아카이브
              </h1>
              <p className="text-xs font-medium tracking-wide text-stone-500">
                Agronomy Research &amp; Content Archive
              </p>
            </div>
          </div>

          {/* Tab Navigation */}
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
        </div>
      </div>
    </header>
  )
}
