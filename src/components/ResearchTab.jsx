import { useMemo, useState } from 'react'
import {
  Search,
  X,
  ExternalLink,
  FileText,
  FolderOpen,
  Tag,
  SlidersHorizontal,
} from 'lucide-react'

export default function ResearchTab({ items }) {
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedTag, setSelectedTag] = useState('전체')

  const allTags = useMemo(() => {
    const tagSet = new Set()
    items.forEach((item) => {
      item.tags.forEach((tag) => tagSet.add(tag))
    })
    return ['전체', ...Array.from(tagSet)]
  }, [items])

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return items.filter((item) => {
      const matchesTag =
        selectedTag === '전체' || item.tags.includes(selectedTag)
      const matchesQuery =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.lab.toLowerCase().includes(q) ||
        item.tags.some((t) => t.toLowerCase().includes(q))
      return matchesTag && matchesQuery
    })
  }, [items, searchQuery, selectedTag])

  const handleResetFilters = () => {
    setSearchQuery('')
    setSelectedTag('전체')
  }

  return (
    <section className="space-y-6">
      {/* Intro Banner */}
      <div className="rounded-2xl border border-forest-200/70 bg-white p-6 shadow-2xs sm:p-7">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="space-y-1.5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-forest-50 px-3 py-1 text-xs font-semibold text-forest-800">
              <FileText className="h-3.5 w-3.5" />
              학술 자료 저장소
            </span>
            <h2 className="font-serif text-2xl font-bold text-stone-900">
              연구 자료 아카이브
            </h2>
            <p className="max-w-2xl text-sm leading-relaxed text-stone-600">
              작물 육종, 토양 생태, 정밀농업, 스마트팜 분야의 핵심 연구 요약과
              원문 링크를 한곳에 정리했습니다. 키워드 태그나 검색어로 원하는
              자료를 빠르게 찾아보세요.
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-3 text-xs text-stone-500">
            <div className="rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2 text-center">
              <div className="text-lg font-bold text-forest-800">
                {items.length}
              </div>
              <div>등록 자료</div>
            </div>
            <div className="rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2 text-center">
              <div className="text-lg font-bold text-forest-800">
                {allTags.length - 1}
              </div>
              <div>연구 키워드</div>
            </div>
          </div>
        </div>

        {/* Search & Tag Filter Bar */}
        <div className="mt-6 space-y-4 border-t border-stone-100 pt-5">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-stone-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="연구 제목, 요약 내용, 분야, 키워드로 검색해 보세요..."
              aria-label="연구 자료 검색"
              className="w-full rounded-xl border border-stone-200 bg-stone-50/70 py-2.5 pr-10 pl-10 text-sm text-stone-900 placeholder:text-stone-400 transition focus:border-forest-700 focus:bg-white focus:ring-2 focus:ring-forest-700/15 focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="검색어 지우기"
                className="absolute top-1/2 right-3 -translate-y-1/2 rounded-full p-1 text-stone-400 hover:bg-stone-200/70 hover:text-stone-700"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="mr-1 inline-flex items-center gap-1 text-xs font-medium text-stone-500">
              <SlidersHorizontal className="h-3.5 w-3.5" />
              태그 필터:
            </span>
            {allTags.map((tag) => {
              const isSelected = selectedTag === tag
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() =>
                    setSelectedTag(isSelected && tag !== '전체' ? '전체' : tag)
                  }
                  className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                    isSelected
                      ? 'bg-forest-800 text-white shadow-2xs'
                      : 'border border-stone-200 bg-white text-stone-600 hover:border-forest-600/40 hover:bg-forest-50 hover:text-forest-800'
                  }`}
                >
                  {tag === '전체' ? '전체 보기' : `#${tag}`}
                </button>
              )
            })}
          </div>
        </div>
      </div>

      {/* Results Info */}
      <div className="flex items-center justify-between px-1 text-sm text-stone-600">
        <p>
          총{' '}
          <span className="font-semibold text-forest-800">
            {filteredItems.length}건
          </span>
          의 연구 자료가 표시되고 있습니다.
        </p>
        {(searchQuery || selectedTag !== '전체') && (
          <button
            type="button"
            onClick={handleResetFilters}
            className="text-xs font-medium text-forest-700 underline underline-offset-4 hover:text-forest-900"
          >
            필터 초기화
          </button>
        )}
      </div>

      {/* Cards Grid */}
      {filteredItems.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-stone-300 bg-white px-6 py-16 text-center">
          <Search className="h-9 w-9 text-stone-300" />
          <p className="mt-3 text-base font-semibold text-stone-700">
            조건에 맞는 연구 자료가 없습니다.
          </p>
          <p className="mt-1 text-sm text-stone-500">
            다른 검색어를 입력하거나 태그 필터를 초기화해 보세요.
          </p>
          <button
            type="button"
            onClick={handleResetFilters}
            className="mt-5 rounded-lg bg-forest-800 px-4 py-2 text-sm font-medium text-white transition hover:bg-forest-900"
          >
            전체 자료 다시 보기
          </button>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {filteredItems.map((item) => (
            <article
              key={item.id}
              className="group flex flex-col justify-between rounded-2xl border border-stone-200/90 bg-white p-6 shadow-2xs transition hover:border-forest-600/40 hover:shadow-md"
            >
              <div>
                {/* Meta Row */}
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2">
                    <span className="rounded-md bg-forest-50 px-2.5 py-1 font-semibold text-forest-800">
                      {item.category}
                    </span>
                    <span className="text-stone-500">{item.lab}</span>
                  </div>
                  <span className="font-mono text-stone-400">{item.year}</span>
                </div>

                {/* Title */}
                <h3 className="mt-3.5 font-serif text-lg font-bold leading-snug text-stone-900 transition group-hover:text-forest-800">
                  {item.title}
                </h3>

                {/* Summary */}
                <p className="mt-2.5 text-sm leading-relaxed text-stone-600">
                  {item.summary}
                </p>

                {/* Tags */}
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {item.tags.map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => setSelectedTag(tag)}
                      className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs transition ${
                        selectedTag === tag
                          ? 'bg-forest-800 text-white'
                          : 'bg-stone-100 text-stone-600 hover:bg-forest-50 hover:text-forest-800'
                      }`}
                    >
                      <Tag className="h-3 w-3 opacity-70" />
                      {tag}
                    </button>
                  ))}
                </div>
              </div>

              {/* External Links */}
              <div className="mt-6 flex flex-wrap gap-2 border-t border-stone-100 pt-4">
                {item.links.map((link) => {
                  const isDrive = link.type === 'drive'
                  return (
                    <a
                      key={link.label}
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
                        isDrive
                          ? 'border border-stone-200 bg-white text-stone-700 hover:border-forest-600/40 hover:bg-forest-50 hover:text-forest-800'
                          : 'bg-forest-800 text-white hover:bg-forest-900'
                      }`}
                    >
                      {isDrive ? (
                        <FolderOpen className="h-3.5 w-3.5" />
                      ) : (
                        <ExternalLink className="h-3.5 w-3.5" />
                      )}
                      {link.label}
                    </a>
                  )
                })}
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  )
}
