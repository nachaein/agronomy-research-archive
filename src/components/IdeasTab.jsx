import { useState } from 'react'
import {
  PenLine,
  Plus,
  Trash2,
  Calendar,
  Lightbulb,
  RotateCcw,
} from 'lucide-react'
import { IDEA_CATEGORIES } from '../data/sampleData'

const CATEGORY_BADGE_STYLES = {
  강의: 'bg-emerald-50 text-emerald-800 border-emerald-200/70',
  칼럼: 'bg-amber-50 text-amber-800 border-amber-200/70',
  랩미팅: 'bg-forest-50 text-forest-800 border-forest-200/70',
  영상: 'bg-sky-50 text-sky-800 border-sky-200/70',
}

export default function IdeasTab({ ideas, onAddIdea, onDeleteIdea, onResetSamples }) {
  const [category, setCategory] = useState('강의')
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [filterCategory, setFilterCategory] = useState('전체')
  const [errorMessage, setErrorMessage] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!title.trim()) {
      setErrorMessage('아이디어 또는 초고의 제목을 입력해 주세요.')
      return
    }
    if (!content.trim()) {
      setErrorMessage('핵심 메모나 초고 내용을 간단히 적어 주세요.')
      return
    }

    const today = new Date().toISOString().slice(0, 10)
    onAddIdea({
      id: `idea-${Date.now()}`,
      category,
      title: title.trim(),
      content: content.trim(),
      createdAt: today,
    })

    setTitle('')
    setContent('')
    setErrorMessage('')
  }

  const filteredIdeas =
    filterCategory === '전체'
      ? ideas
      : ideas.filter((item) => item.category === filterCategory)

  return (
    <section className="space-y-6">
      {/* Intro */}
      <div className="rounded-2xl border border-forest-200/70 bg-white p-6 shadow-2xs sm:p-7">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-forest-50 px-3 py-1 text-xs font-semibold text-forest-800">
          <Lightbulb className="h-3.5 w-3.5" />
          연구실 콘텐츠 메모장
        </span>
        <h2 className="mt-2 font-serif text-2xl font-bold text-stone-900">
          콘텐츠 아이디어·초고
        </h2>
        <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-stone-600">
          강의 주제, 대중 칼럼, 랩미팅 발표, 교육 영상 아이디어를 자유롭게
          기록하고 정리하는 공간입니다. 현재 1차 버전에서는 브라우저에 임시로
          저장되며 언제든 추가·삭제할 수 있습니다.
        </p>
      </div>

      {/* Main Split Grid */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Composer Form */}
        <div className="lg:col-span-5">
          <form
            onSubmit={handleSubmit}
            className="sticky top-24 rounded-2xl border border-stone-200/90 bg-white p-6 shadow-2xs"
          >
            <div className="flex items-center gap-2 border-b border-stone-100 pb-4">
              <PenLine className="h-4 w-4 text-forest-800" />
              <h3 className="text-base font-bold text-stone-900">
                새 아이디어·초고 작성
              </h3>
            </div>

            <div className="mt-5 space-y-4">
              {/* Category Selector */}
              <div>
                <label className="mb-2 block text-xs font-semibold text-stone-700">
                  콘텐츠 유형
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {IDEA_CATEGORIES.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCategory(cat)}
                      className={`rounded-lg border px-2.5 py-2 text-xs font-semibold transition ${
                        category === cat
                          ? 'border-forest-800 bg-forest-800 text-white'
                          : 'border-stone-200 bg-stone-50 text-stone-600 hover:border-forest-600/40 hover:bg-forest-50 hover:text-forest-800'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              {/* Title Input */}
              <div>
                <label
                  htmlFor="idea-title"
                  className="mb-1.5 block text-xs font-semibold text-stone-700"
                >
                  제목
                </label>
                <input
                  id="idea-title"
                  type="text"
                  value={title}
                  onChange={(e) => {
                    setTitle(e.target.value)
                    if (errorMessage) setErrorMessage('')
                  }}
                  placeholder="예: 학부 특강 - 스마트팜과 미래 식량안보"
                  className="w-full rounded-xl border border-stone-200 bg-stone-50/70 px-3.5 py-2.5 text-sm text-stone-900 placeholder:text-stone-400 transition focus:border-forest-700 focus:bg-white focus:ring-2 focus:ring-forest-700/15 focus:outline-none"
                />
              </div>

              {/* Content Textarea */}
              <div>
                <label
                  htmlFor="idea-content"
                  className="mb-1.5 block text-xs font-semibold text-stone-700"
                >
                  핵심 개요 및 초고
                </label>
                <textarea
                  id="idea-content"
                  rows={6}
                  value={content}
                  onChange={(e) => {
                    setContent(e.target.value)
                    if (errorMessage) setErrorMessage('')
                  }}
                  placeholder="핵심 메시지, 목차, 참고할 연구 데이터나 아이디어를 자유롭게 적어 주세요."
                  className="w-full resize-y rounded-xl border border-stone-200 bg-stone-50/70 px-3.5 py-2.5 text-sm leading-relaxed text-stone-900 placeholder:text-stone-400 transition focus:border-forest-700 focus:bg-white focus:ring-2 focus:ring-forest-700/15 focus:outline-none"
                />
              </div>

              {errorMessage && (
                <p className="rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
                  {errorMessage}
                </p>
              )}

              <button
                type="submit"
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-forest-800 px-4 py-3 text-sm font-semibold text-white shadow-2xs transition hover:bg-forest-900"
              >
                <Plus className="h-4 w-4" />
                목록에 임시 저장하기
              </button>
            </div>
          </form>
        </div>

        {/* Right: Ideas List */}
        <div className="space-y-4 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2 px-1">
            <div className="flex flex-wrap items-center gap-1.5">
              {['전체', ...IDEA_CATEGORIES].map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setFilterCategory(cat)}
                  className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                    filterCategory === cat
                      ? 'bg-forest-800 text-white'
                      : 'border border-stone-200 bg-white text-stone-600 hover:border-forest-600/40 hover:text-forest-800'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={onResetSamples}
              className="inline-flex items-center gap-1 text-xs font-medium text-stone-500 transition hover:text-forest-800"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              샘플 복원
            </button>
          </div>

          {filteredIdeas.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-stone-300 bg-white px-6 py-16 text-center">
              <Lightbulb className="h-9 w-9 text-stone-300" />
              <p className="mt-3 text-base font-semibold text-stone-700">
                등록된 아이디어·초고가 없습니다.
              </p>
              <p className="mt-1 text-sm text-stone-500">
                왼쪽 입력창에서 새 아이디어를 작성해 보세요.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredIdeas.map((idea) => {
                const badgeStyle =
                  CATEGORY_BADGE_STYLES[idea.category] ||
                  'bg-stone-100 text-stone-700 border-stone-200'
                return (
                  <article
                    key={idea.id}
                    className="rounded-2xl border border-stone-200/90 bg-white p-6 shadow-2xs transition hover:border-forest-600/30"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`rounded-md border px-2.5 py-0.5 text-xs font-semibold ${badgeStyle}`}
                        >
                          {idea.category}
                        </span>
                        <span className="inline-flex items-center gap-1 text-xs text-stone-400">
                          <Calendar className="h-3.5 w-3.5" />
                          {idea.createdAt}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => onDeleteIdea(idea.id)}
                        aria-label={`${idea.title} 삭제`}
                        className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-stone-400 transition hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        삭제
                      </button>
                    </div>

                    <h3 className="mt-3 font-serif text-lg font-bold leading-snug text-stone-900">
                      {idea.title}
                    </h3>

                    <p className="mt-3 whitespace-pre-line rounded-xl bg-stone-50/80 p-4 text-sm leading-relaxed text-stone-700">
                      {idea.content}
                    </p>
                  </article>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
