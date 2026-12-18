import { useMemo, useState } from 'react'
import {
  Search,
  X,
  ExternalLink,
  FileText,
  FolderOpen,
  Tag,
  SlidersHorizontal,
  Plus,
  Pencil,
  Trash2,
  Database,
  Loader2,
  Globe,
  Lock,
  ShieldAlert,
} from 'lucide-react'
import { CROP_OPTIONS } from '../data/sampleData'
import { VISIBILITY_META } from '../firebase'
import {
  BotanicalHeroBackdrop,
  CropCardWatermark,
  FOCUS_CROPS,
  getCropTypeForItem,
} from './CropMotifs'

const EMPTY_FORM = {
  title: '',
  category: '작물육종',
  crop: '콩',
  topicTitle: '',
  year: String(new Date().getFullYear()),
  lab: '작물학연구실',
  summary: '',
  tagsText: '',
  visibility: 'lab_only',
  journalLabel: '학술지 원문 (DOI)',
  journalUrl: '',
  driveLabel: 'Google Drive 자료',
  driveUrl: '',
}

function VisibilityPill({ visibility }) {
  const key = visibility || 'public'
  const meta = VISIBILITY_META[key] || VISIBILITY_META.public
  const Icon =
    key === 'admin_only' ? ShieldAlert : key === 'lab_only' ? Lock : Globe
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-semibold ${meta.badgeClass}`}
    >
      <Icon className="h-3 w-3" />
      {meta.label}
    </span>
  )
}

export default function ResearchTab({
  items,
  topics = [],
  loading,
  userRole,
  onAddItem,
  onUpdateItem,
  onDeleteItem,
  onSeedSamples,
}) {
  const isAdmin = userRole === 'admin'
  const isMember = userRole === 'member' || isAdmin

  const [searchQuery, setSearchQuery] = useState('')
  const [selectedTag, setSelectedTag] = useState('전체')
  const [visibilityFilter, setVisibilityFilter] = useState('전체')
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [seeding, setSeeding] = useState(false)

  const allTags = useMemo(() => {
    const tagSet = new Set()
    items.forEach((item) => {
      ;(item.tags || []).forEach((tag) => tagSet.add(tag))
    })
    return ['전체', ...Array.from(tagSet)]
  }, [items])

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return items.filter((item) => {
      const tags = item.tags || []
      const vis = item.visibility || 'public'
      const matchesVis =
        visibilityFilter === '전체' || vis === visibilityFilter
      const matchesTag = selectedTag === '전체' || tags.includes(selectedTag)
      const matchesQuery =
        !q ||
        (item.title || '').toLowerCase().includes(q) ||
        (item.summary || '').toLowerCase().includes(q) ||
        (item.category || '').toLowerCase().includes(q) ||
        (item.crop || '').toLowerCase().includes(q) ||
        (item.topicTitle || '').toLowerCase().includes(q) ||
        (item.lab || '').toLowerCase().includes(q) ||
        tags.some((t) => t.toLowerCase().includes(q))
      return matchesVis && matchesTag && matchesQuery
    })
  }, [items, searchQuery, selectedTag, visibilityFilter])

  const handleResetFilters = () => {
    setSearchQuery('')
    setSelectedTag('전체')
    setVisibilityFilter('전체')
  }

  const canEditItem = (item) => {
    if (isAdmin) return true
    if (userRole === 'member' && item.visibility === 'lab_only') return true
    return false
  }

  const openCreateForm = () => {
    setEditingId(null)
    setForm({
      ...EMPTY_FORM,
      visibility: isAdmin ? 'public' : 'lab_only',
    })
    setFormError('')
    setIsFormOpen(true)
  }

  const openEditForm = (item) => {
    const journalLink = (item.links || []).find((l) => l.type !== 'drive')
    const driveLink = (item.links || []).find((l) => l.type === 'drive')

    setEditingId(item.id)
    setForm({
      title: item.title || '',
      category: item.category || '작물육종',
      crop: item.crop || '콩',
      topicTitle: item.topicTitle || '',
      year: item.year || String(new Date().getFullYear()),
      lab: item.lab || '',
      summary: item.summary || '',
      tagsText: (item.tags || []).join(', '),
      visibility: item.visibility || 'public',
      journalLabel: journalLink?.label || '학술지 원문 (DOI)',
      journalUrl: journalLink?.url || '',
      driveLabel: driveLink?.label || 'Google Drive 자료',
      driveUrl: driveLink?.url || '',
    })
    setFormError('')
    setIsFormOpen(true)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const closeForm = () => {
    setIsFormOpen(false)
    setEditingId(null)
    setForm(EMPTY_FORM)
    setFormError('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.title.trim()) {
      setFormError('연구 제목을 입력해 주세요.')
      return
    }
    if (!form.category.trim()) {
      setFormError('연구 분야를 입력해 주세요.')
      return
    }
    if (!form.summary.trim()) {
      setFormError('핵심 요약을 입력해 주세요.')
      return
    }

    const tags = form.tagsText
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean)
      .slice(0, 20)

    const links = []
    if (form.journalUrl.trim()) {
      links.push({
        label: form.journalLabel.trim() || '학술지 원문',
        url: form.journalUrl.trim(),
        type: 'journal',
      })
    }
    if (form.driveUrl.trim()) {
      links.push({
        label: form.driveLabel.trim() || 'Google Drive 자료',
        url: form.driveUrl.trim(),
        type: 'drive',
      })
    }

    const payload = {
      title: form.title.trim(),
      category: form.category.trim(),
      crop: form.crop || '복합/공통',
      topicTitle: form.topicTitle.trim(),
      year: form.year.trim() || String(new Date().getFullYear()),
      lab: form.lab.trim(),
      summary: form.summary.trim(),
      tags,
      links,
      visibility: isAdmin ? form.visibility : 'lab_only',
    }

    try {
      setSubmitting(true)
      setFormError('')
      if (editingId) {
        await onUpdateItem(editingId, payload)
      } else {
        await onAddItem(payload)
      }
      closeForm()
    } catch (err) {
      setFormError(
        err?.message || '저장 중 오류가 발생했습니다. Firestore 규칙을 확인해 주세요.'
      )
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async (item) => {
    const ok = window.confirm(`"${item.title}" 연구 자료를 삭제할까요?`)
    if (!ok) return
    try {
      await onDeleteItem(item.id)
    } catch (err) {
      window.alert(err?.message || '삭제 중 오류가 발생했습니다.')
    }
  }

  const handleSeed = async () => {
    try {
      setSeeding(true)
      await onSeedSamples()
    } catch (err) {
      window.alert(err?.message || '샘플 자료 등록 중 오류가 발생했습니다.')
    } finally {
      setSeeding(false)
    }
  }

  return (
    <section className="space-y-6">
      {/* Intro Banner */}
      <div className="relative overflow-hidden rounded-2xl border border-forest-200/80 bg-white p-6 shadow-2xs sm:p-7">
        <BotanicalHeroBackdrop className="pointer-events-none absolute -top-2 -right-3 hidden h-48 w-auto opacity-90 md:block lg:right-2" />

        <div className="relative z-10 flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div className="space-y-2 md:max-w-xl">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-forest-200/70 bg-forest-50 px-3 py-1 text-xs font-semibold text-forest-800">
              <FileText className="h-3.5 w-3.5" />
              권한별 연구 자료 저장소
            </span>
            <h2 className="font-serif text-2xl font-bold text-stone-900">
              연구 자료 아카이브
            </h2>
            <p className="text-sm leading-relaxed text-stone-600">
              콩·옥수수·밀 학술 논문부터 미공개 포장 원시자료(Google Drive)까지
              공개 범위를 분리해 안전하게 모아둡니다.
            </p>

            {/* Major Research Crops Quick Filter Chips */}
            <div className="flex flex-wrap items-center gap-2 pt-1.5">
              {FOCUS_CROPS.map(
                ({
                  id,
                  name,
                  scientific,
                  query,
                  Icon,
                  pillStyle,
                  activeStyle,
                }) => {
                  const isActive = searchQuery.trim() === query
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setSearchQuery(isActive ? '' : query)}
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold transition ${
                        isActive ? activeStyle : pillStyle
                      }`}
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      <span>{name}</span>
                      <span
                        className={`hidden text-[11px] font-normal italic sm:inline ${
                          isActive ? 'text-white/80' : 'opacity-70'
                        }`}
                      >
                        {scientific}
                      </span>
                    </button>
                  )
                }
              )}
            </div>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-3 md:rounded-2xl md:bg-white/85 md:p-2 md:backdrop-blur-xs">
            <div className="flex items-center gap-2.5 text-xs text-stone-500">
              <div className="rounded-xl border border-stone-200 bg-stone-50/90 px-3.5 py-2 text-center">
                <div className="text-lg font-bold text-forest-800">
                  {items.length}
                </div>
                <div>열람 가능</div>
              </div>
              <div className="rounded-xl border border-stone-200 bg-stone-50/90 px-3.5 py-2 text-center">
                <div className="text-lg font-bold text-forest-800">
                  {Math.max(0, allTags.length - 1)}
                </div>
                <div>키워드</div>
              </div>
            </div>

            {isMember && (
              <button
                type="button"
                onClick={isFormOpen && !editingId ? closeForm : openCreateForm}
                className="inline-flex items-center gap-1.5 rounded-xl bg-forest-800 px-4 py-2.5 text-xs font-semibold text-white shadow-2xs transition hover:bg-forest-900"
              >
                <Plus className="h-4 w-4" />
                <span>새 연구 자료 추가</span>
              </button>
            )}
          </div>
        </div>

        {/* Create / Edit Form */}
        {isMember && isFormOpen && (
          <form
            onSubmit={handleSubmit}
            className="relative z-10 mt-6 rounded-2xl border border-forest-200 bg-forest-50/40 p-5 sm:p-6"
          >
            <div className="flex items-center justify-between border-b border-forest-200/70 pb-3">
              <h3 className="text-base font-bold text-forest-900">
                {editingId ? '연구 자료 수정' : '새 연구 자료 등록'}
              </h3>
              <button
                type="button"
                onClick={closeForm}
                className="rounded-lg p-1 text-stone-500 hover:bg-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-stone-700">
                  연구 제목 *
                </label>
                <input
                  type="text"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="예: 드론 영상 기반 콩 생육 및 습해 진단 모델"
                  className="w-full rounded-xl border border-stone-200 bg-white px-3.5 py-2.5 text-sm focus:border-forest-700 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-stone-700">
                    대상 작물
                  </label>
                  <select
                    value={form.crop}
                    onChange={(e) => setForm({ ...form, crop: e.target.value })}
                    className="w-full rounded-xl border border-stone-200 bg-white px-3.5 py-2.5 text-sm focus:border-forest-700 focus:outline-none"
                  >
                    {CROP_OPTIONS.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-stone-700">
                    연구 분야 *
                  </label>
                  <input
                    type="text"
                    value={form.category}
                    onChange={(e) =>
                      setForm({ ...form, category: e.target.value })
                    }
                    placeholder="작물육종, 정밀농업 등"
                    className="w-full rounded-xl border border-stone-200 bg-white px-3.5 py-2.5 text-sm focus:border-forest-700 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-stone-700">
                  공개·접근 권한
                </label>
                {isAdmin ? (
                  <select
                    value={form.visibility}
                    onChange={(e) =>
                      setForm({ ...form, visibility: e.target.value })
                    }
                    className="w-full rounded-xl border border-stone-200 bg-white px-3.5 py-2.5 text-sm focus:border-forest-700 focus:outline-none"
                  >
                    <option value="public">전체 공개 (외부 방문자 열람 가능)</option>
                    <option value="lab_only">연구실 미공개 (승인된 대학원생·교수)</option>
                    <option value="admin_only">교수 전용 (대외비)</option>
                  </select>
                ) : (
                  <div className="rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs font-medium text-amber-800">
                    연구실 미공개 (연구원이 올린 자료는 자동으로 내부 전용 저장)
                  </div>
                )}
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-stone-700">
                  연결할 연구 주제 (선택)
                </label>
                <select
                  value={form.topicTitle}
                  onChange={(e) =>
                    setForm({ ...form, topicTitle: e.target.value })
                  }
                  className="w-full rounded-xl border border-stone-200 bg-white px-3.5 py-2.5 text-sm focus:border-forest-700 focus:outline-none"
                >
                  <option value="">특정 주제 연결 안 함</option>
                  {topics.map((t) => (
                    <option key={t.id} value={t.title}>
                      [{t.crop}] {t.title}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-stone-700">
                    연도
                  </label>
                  <input
                    type="text"
                    value={form.year}
                    onChange={(e) => setForm({ ...form, year: e.target.value })}
                    className="w-full rounded-xl border border-stone-200 bg-white px-3.5 py-2.5 text-sm focus:border-forest-700 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-stone-700">
                    연구실 / 작성자
                  </label>
                  <input
                    type="text"
                    value={form.lab}
                    onChange={(e) => setForm({ ...form, lab: e.target.value })}
                    className="w-full rounded-xl border border-stone-200 bg-white px-3.5 py-2.5 text-sm focus:border-forest-700 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-stone-700">
                  키워드 태그 (쉼표로 구분)
                </label>
                <input
                  type="text"
                  value={form.tagsText}
                  onChange={(e) =>
                    setForm({ ...form, tagsText: e.target.value })
                  }
                  placeholder="예: 콩, 습해 저항성, 원시자료"
                  className="w-full rounded-xl border border-stone-200 bg-white px-3.5 py-2.5 text-sm focus:border-forest-700 focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-stone-700">
                  핵심 요약 *
                </label>
                <textarea
                  rows={4}
                  value={form.summary}
                  onChange={(e) =>
                    setForm({ ...form, summary: e.target.value })
                  }
                  placeholder="연구 배경, 주요 실험 결과, 데이터 특이사항 등을 요약해 주세요."
                  className="w-full resize-y rounded-xl border border-stone-200 bg-white px-3.5 py-2.5 text-sm leading-relaxed focus:border-forest-700 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-stone-700">
                  외부 논문·학술지 링크 (URL)
                </label>
                <input
                  type="url"
                  value={form.journalUrl}
                  onChange={(e) =>
                    setForm({ ...form, journalUrl: e.target.value })
                  }
                  placeholder="https://doi.org/..."
                  className="w-full rounded-xl border border-stone-200 bg-white px-3.5 py-2.5 text-sm focus:border-forest-700 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-stone-700">
                  Google Drive 자료 링크 (URL)
                </label>
                <input
                  type="url"
                  value={form.driveUrl}
                  onChange={(e) =>
                    setForm({ ...form, driveUrl: e.target.value })
                  }
                  placeholder="https://drive.google.com/..."
                  className="w-full rounded-xl border border-stone-200 bg-white px-3.5 py-2.5 text-sm focus:border-forest-700 focus:outline-none"
                />
              </div>
            </div>

            {formError && (
              <p className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
                {formError}
              </p>
            )}

            <div className="mt-5 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={closeForm}
                className="rounded-xl border border-stone-200 bg-white px-4 py-2 text-xs font-semibold text-stone-600"
              >
                취소
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-1.5 rounded-xl bg-forest-800 px-5 py-2 text-xs font-semibold text-white hover:bg-forest-900 disabled:opacity-60"
              >
                {submitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                <span>{editingId ? '수정 내용 저장' : '클라우드에 저장'}</span>
              </button>
            </div>
          </form>
        )}

        {/* Search & Filter Bar */}
        <div className="relative z-10 mt-6 space-y-4 border-t border-stone-100 bg-white/90 pt-5 backdrop-blur-xs">
          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-stone-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="연구 제목, 요약, 작물(콩/옥수수/밀), 주제, 키워드로 검색..."
                className="w-full rounded-xl border border-stone-200 bg-stone-50/70 py-2.5 pr-10 pl-10 text-sm text-stone-900 placeholder:text-stone-400 transition focus:border-forest-700 focus:bg-white focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute top-1/2 right-3 -translate-y-1/2 rounded-full p-1 text-stone-400 hover:bg-stone-200/70"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            {isMember && (
              <select
                aria-label="공개 범위 필터"
                value={visibilityFilter}
                onChange={(e) => setVisibilityFilter(e.target.value)}
                className="rounded-xl border border-stone-200 bg-stone-50/70 px-3.5 py-2.5 text-xs font-semibold text-stone-700 focus:border-forest-700 focus:bg-white focus:outline-none"
              >
                <option value="전체">모든 권한 자료</option>
                <option value="public">전체 공개만</option>
                <option value="lab_only">연구실 미공개만</option>
                {isAdmin && <option value="admin_only">교수 전용만</option>}
              </select>
            )}
          </div>

          {allTags.length > 1 && (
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
                      setSelectedTag(
                        isSelected && tag !== '전체' ? '전체' : tag
                      )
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
          )}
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
        {(searchQuery ||
          selectedTag !== '전체' ||
          visibilityFilter !== '전체') && (
          <button
            type="button"
            onClick={handleResetFilters}
            className="text-xs font-medium text-forest-700 underline underline-offset-4"
          >
            필터 초기화
          </button>
        )}
      </div>

      {/* Content Area */}
      {loading ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-stone-200/80 bg-white px-6 py-16 text-center">
          <Loader2 className="h-7 w-7 animate-spin text-forest-700" />
          <p className="mt-3 text-sm text-stone-500">
            클라우드에서 연구 자료를 불러오는 중입니다...
          </p>
        </div>
      ) : items.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-stone-300 bg-white px-6 py-16 text-center">
          <Database className="h-9 w-9 text-stone-300" />
          <p className="mt-3 text-base font-semibold text-stone-700">
            표시할 연구 자료가 없습니다.
          </p>
          <p className="mt-1 max-w-md text-sm text-stone-500">
            {isAdmin
              ? '콩·옥수수·밀 샘플 자료(공개 3건 + 연구실 미공개 1건)를 한 번에 채워 테스트해 보세요.'
              : '미공개 연구 자료는 연구실 구성원 로그인 후 열람할 수 있습니다.'}
          </p>
          {isAdmin && (
            <button
              type="button"
              onClick={handleSeed}
              disabled={seeding}
              className="mt-5 inline-flex items-center gap-1.5 rounded-xl bg-forest-800 px-4 py-2.5 text-xs font-semibold text-white hover:bg-forest-900 disabled:opacity-60"
            >
              {seeding ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Database className="h-4 w-4" />
              )}
              <span>콩·옥수수·밀 샘플 자료 4건 채우기</span>
            </button>
          )}
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-stone-300 bg-white px-6 py-16 text-center">
          <Search className="h-9 w-9 text-stone-300" />
          <p className="mt-3 text-base font-semibold text-stone-700">
            조건에 맞는 연구 자료가 없습니다.
          </p>
          <button
            type="button"
            onClick={handleResetFilters}
            className="mt-5 rounded-lg bg-forest-800 px-4 py-2 text-sm font-medium text-white"
          >
            전체 자료 다시 보기
          </button>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {filteredItems.map((item, idx) => {
            const cropType = getCropTypeForItem(item, idx)
            return (
              <article
                key={item.id}
                className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-stone-200/90 bg-white p-6 shadow-2xs transition hover:border-forest-600/40 hover:shadow-md"
              >
                <CropCardWatermark
                  type={cropType}
                  className="pointer-events-none absolute -right-2 -bottom-2 h-20 w-20 transition-transform duration-300 group-hover:scale-105"
                />

                <div className="relative z-10">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="rounded-md bg-forest-50 px-2.5 py-0.5 font-semibold text-forest-800">
                        {item.category}
                      </span>
                      <VisibilityPill visibility={item.visibility} />
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-stone-400">
                        {item.year}
                      </span>
                      {canEditItem(item) && (
                        <div className="flex items-center gap-1 border-l border-stone-200 pl-2">
                          <button
                            type="button"
                            onClick={() => openEditForm(item)}
                            aria-label={`${item.title} 수정`}
                            className="rounded-md p-1 text-stone-400 hover:bg-forest-50 hover:text-forest-800"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          {isAdmin && (
                            <button
                              type="button"
                              onClick={() => handleDelete(item)}
                              aria-label={`${item.title} 삭제`}
                              className="rounded-md p-1 text-stone-400 hover:bg-red-50 hover:text-red-600"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  {item.topicTitle && (
                    <p className="mt-2 text-[11px] font-medium text-forest-700">
                      연관 주제: {item.topicTitle}
                    </p>
                  )}

                  <h3 className="mt-2 font-serif text-lg font-bold leading-snug text-stone-900 transition group-hover:text-forest-800">
                    {item.title}
                  </h3>

                  <p className="mt-2.5 whitespace-pre-line text-sm leading-relaxed text-stone-600">
                    {item.summary}
                  </p>

                  {(item.tags || []).length > 0 && (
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
                  )}
                </div>

                {(item.links || []).length > 0 && (
                  <div className="relative z-10 mt-6 flex flex-wrap gap-2 border-t border-stone-100 pt-4">
                    {item.links.map((link, linkIdx) => {
                      const isDrive = link.type === 'drive'
                      return (
                        <a
                          key={`${link.label}-${linkIdx}`}
                          href={link.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
                            isDrive
                              ? 'border border-stone-200 bg-white/95 text-stone-700 hover:border-forest-600/40 hover:bg-forest-50 hover:text-forest-800'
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
                )}
              </article>
            )
          })}
        </div>
      )}
    </section>
  )
}
