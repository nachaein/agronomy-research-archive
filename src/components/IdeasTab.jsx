import { useState } from 'react'
import {
  PenLine,
  Plus,
  Pencil,
  Trash2,
  Calendar,
  Lightbulb,
  Database,
  Loader2,
  Lock,
} from 'lucide-react'
import { IDEA_CATEGORIES } from '../data/sampleData'
import {
  BotanicalHeroBackdrop,
  SoybeanIcon,
  CornIcon,
  WheatIcon,
} from './CropMotifs'

const CATEGORY_BADGE_STYLES = {
  강의: 'bg-emerald-50 text-emerald-800 border-emerald-200/70',
  칼럼: 'bg-amber-50 text-amber-800 border-amber-200/70',
  랩미팅: 'bg-forest-50 text-forest-800 border-forest-200/70',
  영상: 'bg-sky-50 text-sky-800 border-sky-200/70',
}

export default function IdeasTab({
  ideas,
  loading,
  isAdmin,
  onAddIdea,
  onUpdateIdea,
  onDeleteIdea,
  onSeedSamples,
}) {
  const [category, setCategory] = useState('강의')
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [editingId, setEditingId] = useState(null)
  const [filterCategory, setFilterCategory] = useState('전체')
  const [errorMessage, setErrorMessage] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [seeding, setSeeding] = useState(false)

  const handleCancelEdit = () => {
    setEditingId(null)
    setCategory('강의')
    setTitle('')
    setContent('')
    setErrorMessage('')
  }

  const handleStartEdit = (idea) => {
    setEditingId(idea.id)
    setCategory(idea.category || '강의')
    setTitle(idea.title || '')
    setContent(idea.content || '')
    setErrorMessage('')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleSubmit = async (e) => {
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

    try {
      setSubmitting(true)
      setErrorMessage('')
      if (editingId) {
        await onUpdateIdea(editingId, {
          category,
          title: title.trim(),
          content: content.trim(),
        })
      } else {
        await onAddIdea({
          category,
          title: title.trim(),
          content: content.trim(),
          date: today,
        })
      }
      handleCancelEdit()
    } catch (err) {
      setErrorMessage(
        err?.message || '저장 중 오류가 발생했습니다. Firestore 규칙을 확인해 주세요.'
      )
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async (idea) => {
    const ok = window.confirm(`"${idea.title}" 초고를 삭제할까요?`)
    if (!ok) return
    try {
      await onDeleteIdea(idea.id)
      if (editingId === idea.id) {
        handleCancelEdit()
      }
    } catch (err) {
      window.alert(err?.message || '삭제 중 오류가 발생했습니다.')
    }
  }

  const handleSeed = async () => {
    try {
      setSeeding(true)
      await onSeedSamples()
    } catch (err) {
      window.alert(err?.message || '샘플 아이디어 등록 중 오류가 발생했습니다.')
    } finally {
      setSeeding(false)
    }
  }

  const filteredIdeas =
    filterCategory === '전체'
      ? ideas
      : ideas.filter((item) => item.category === filterCategory)

  return (
    <section className="space-y-6">
      {/* Intro */}
      <div className="relative overflow-hidden rounded-2xl border border-forest-200/80 bg-white p-6 shadow-2xs sm:p-7">
        <BotanicalHeroBackdrop className="pointer-events-none absolute -right-4 -bottom-4 hidden h-48 w-auto opacity-85 md:block lg:right-2" />

        <div className="relative z-10 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="md:max-w-xl">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-forest-200/70 bg-forest-50 px-3 py-1 text-xs font-semibold text-forest-800">
              <Lightbulb className="h-3.5 w-3.5" />
              클라우드 콘텐츠 메모장
            </span>
            <h2 className="mt-2 font-serif text-2xl font-bold text-stone-900">
              콘텐츠 아이디어·초고
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-stone-600">
              콩·옥수수·밀 연구와 연결된 강의 주제, 대중 칼럼, 랩미팅 발표,
              교육 영상 아이디어를 클라우드에 안전하게 기록하고 공유하는
              공간입니다.
            </p>
            <div className="mt-3 flex items-center gap-3 text-xs text-stone-500">
              <span className="inline-flex items-center gap-1 text-forest-800">
                <SoybeanIcon className="h-4 w-4" /> 콩
              </span>
              <span className="text-stone-300">·</span>
              <span className="inline-flex items-center gap-1 text-wheat-600">
                <CornIcon className="h-4 w-4" /> 옥수수
              </span>
              <span className="text-stone-300">·</span>
              <span className="inline-flex items-center gap-1 text-wheat-600">
                <WheatIcon className="h-4 w-4" /> 밀
              </span>
            </div>
          </div>

          {!isAdmin && (
            <div className="inline-flex items-center gap-1.5 self-start rounded-xl border border-stone-200 bg-white/90 px-3 py-2 text-xs text-stone-500 backdrop-blur-xs sm:self-auto">
              <Lock className="h-3.5 w-3.5" />
              <span>열람 전용 · 관리자 로그인 후 작성 가능</span>
            </div>
          )}
        </div>
      </div>

      {/* Main Layout */}
      <div className={isAdmin ? 'grid gap-6 lg:grid-cols-12' : 'space-y-4'}>
        {/* Admin-Only Composer Form */}
        {isAdmin && (
          <div className="lg:col-span-5">
            <form
              onSubmit={handleSubmit}
              className="sticky top-24 rounded-2xl border border-stone-200/90 bg-white p-6 shadow-2xs"
            >
              <div className="flex items-center justify-between border-b border-stone-100 pb-4">
                <div className="flex items-center gap-2">
                  <PenLine className="h-4 w-4 text-forest-800" />
                  <h3 className="text-base font-bold text-stone-900">
                    {editingId ? '아이디어·초고 수정' : '새 아이디어·초고 작성'}
                  </h3>
                </div>
                {editingId && (
                  <button
                    type="button"
                    onClick={handleCancelEdit}
                    className="text-xs font-medium text-stone-500 underline underline-offset-4 hover:text-stone-800"
                  >
                    취소
                  </button>
                )}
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
                  disabled={submitting}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-forest-800 px-4 py-3 text-sm font-semibold text-white shadow-2xs transition hover:bg-forest-900 disabled:opacity-60"
                >
                  {submitting ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Plus className="h-4 w-4" />
                  )}
                  <span>
                    {editingId ? '수정 내용 클라우드에 저장' : '클라우드에 저장하기'}
                  </span>
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Ideas List */}
        <div className={isAdmin ? 'space-y-4 lg:col-span-7' : 'space-y-4'}>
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
            <span className="text-xs text-stone-500">
              총 <strong className="text-forest-800">{filteredIdeas.length}건</strong>
            </span>
          </div>

          {loading ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-stone-200/80 bg-white px-6 py-16 text-center">
              <Loader2 className="h-7 w-7 animate-spin text-forest-700" />
              <p className="mt-3 text-sm text-stone-500">
                클라우드에서 아이디어를 불러오는 중입니다...
              </p>
            </div>
          ) : ideas.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-stone-300 bg-white px-6 py-16 text-center">
              <Database className="h-9 w-9 text-stone-300" />
              <p className="mt-3 text-base font-semibold text-stone-700">
                아직 클라우드에 저장된 아이디어·초고가 없습니다.
              </p>
              <p className="mt-1 text-sm text-stone-500">
                {isAdmin
                  ? '왼쪽 입력창에서 새 글을 쓰거나, 아래 버튼으로 샘플 아이디어 2건을 채워 보세요.'
                  : '관리자가 콘텐츠 아이디어를 등록하면 이곳에 실시간으로 표시됩니다.'}
              </p>
              {isAdmin && (
                <button
                  type="button"
                  onClick={handleSeed}
                  disabled={seeding}
                  className="mt-5 inline-flex items-center gap-1.5 rounded-xl bg-forest-800 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-forest-900 disabled:opacity-60"
                >
                  {seeding ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Database className="h-4 w-4" />
                  )}
                  <span>농학 샘플 아이디어 2건 한 번에 채우기</span>
                </button>
              )}
            </div>
          ) : filteredIdeas.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-stone-300 bg-white px-6 py-16 text-center">
              <Lightbulb className="h-9 w-9 text-stone-300" />
              <p className="mt-3 text-base font-semibold text-stone-700">
                선택한 유형의 아이디어가 없습니다.
              </p>
            </div>
          ) : (
            <div className={isAdmin ? 'space-y-4' : 'grid gap-4 md:grid-cols-2'}>
              {filteredIdeas.map((idea) => {
                const badgeStyle =
                  CATEGORY_BADGE_STYLES[idea.category] ||
                  'bg-stone-100 text-stone-700 border-stone-200'
                return (
                  <article
                    key={idea.id}
                    className={`rounded-2xl border bg-white p-6 shadow-2xs transition ${
                      editingId === idea.id
                        ? 'border-forest-700 ring-2 ring-forest-700/15'
                        : 'border-stone-200/90 hover:border-forest-600/30'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`rounded-md border px-2.5 py-0.5 text-xs font-semibold ${badgeStyle}`}
                        >
                          {idea.category}
                        </span>
                        {idea.date && (
                          <span className="inline-flex items-center gap-1 text-xs text-stone-400">
                            <Calendar className="h-3.5 w-3.5" />
                            {idea.date}
                          </span>
                        )}
                      </div>

                      {isAdmin && (
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => handleStartEdit(idea)}
                            aria-label={`${idea.title} 수정`}
                            className="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-medium text-stone-400 transition hover:bg-forest-50 hover:text-forest-800"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                            <span>수정</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(idea)}
                            aria-label={`${idea.title} 삭제`}
                            className="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-medium text-stone-400 transition hover:bg-red-50 hover:text-red-600"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            <span>삭제</span>
                          </button>
                        </div>
                      )}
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
