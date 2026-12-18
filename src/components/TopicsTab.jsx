import { useMemo, useState } from 'react'
import {
  FolderKanban,
  Plus,
  Pencil,
  Trash2,
  X,
  Loader2,
  Database,
  Flag,
  UserCheck,
  Lock,
  Globe,
  ShieldAlert,
} from 'lucide-react'
import { CROP_OPTIONS, TOPIC_STATUS_OPTIONS } from '../data/sampleData'
import { VISIBILITY_META } from '../firebase'
import {
  BotanicalHeroBackdrop,
  SoybeanIcon,
  CornIcon,
  WheatIcon,
} from './CropMotifs'

const STATUS_STYLE = {
  '기획 중': 'bg-stone-100 text-stone-700',
  '진행 중': 'bg-forest-50 text-forest-800',
  '데이터 분석': 'bg-sky-50 text-sky-800',
  '논문 작성': 'bg-amber-50 text-amber-800',
  완료: 'bg-emerald-100 text-emerald-900',
}

const EMPTY_FORM = {
  title: '',
  crop: '콩',
  status: '진행 중',
  progress: 30,
  leadName: '',
  leadEmail: '',
  summary: '',
  nextMilestone: '',
  visibility: 'lab_only',
}

function CropMiniIcon({ crop }) {
  if (crop === '콩') return <SoybeanIcon className="h-4 w-4 text-forest-700" />
  if (crop === '옥수수') return <CornIcon className="h-4 w-4 text-wheat-600" />
  if (crop === '밀') return <WheatIcon className="h-4 w-4 text-wheat-600" />
  return <FolderKanban className="h-4 w-4 text-forest-700" />
}

function VisibilityBadge({ visibility }) {
  const meta = VISIBILITY_META[visibility] || VISIBILITY_META.public
  const Icon =
    visibility === 'admin_only'
      ? ShieldAlert
      : visibility === 'lab_only'
      ? Lock
      : Globe
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-semibold ${meta.badgeClass}`}
    >
      <Icon className="h-3 w-3" />
      {meta.label}
    </span>
  )
}

export default function TopicsTab({
  topics,
  tasks,
  members,
  loading,
  userRole,
  onAddTopic,
  onUpdateTopic,
  onDeleteTopic,
  onSeedSamples,
}) {
  const isAdmin = userRole === 'admin'
  const isMember = userRole === 'member' || isAdmin

  const [cropFilter, setCropFilter] = useState('전체')
  const [statusFilter, setStatusFilter] = useState('전체')
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [seeding, setSeeding] = useState(false)

  const avgProgress = useMemo(() => {
    if (!topics.length) return 0
    const sum = topics.reduce((acc, t) => acc + (Number(t.progress) || 0), 0)
    return Math.round(sum / topics.length)
  }, [topics])

  const filteredTopics = useMemo(() => {
    return topics.filter((t) => {
      const matchCrop = cropFilter === '전체' || t.crop === cropFilter
      const matchStatus = statusFilter === '전체' || t.status === statusFilter
      return matchCrop && matchStatus
    })
  }, [topics, cropFilter, statusFilter])

  const openCreateForm = () => {
    setEditingId(null)
    setForm({
      ...EMPTY_FORM,
      visibility: isAdmin ? 'public' : 'lab_only',
    })
    setFormError('')
    setIsFormOpen(true)
  }

  const openEditForm = (topic) => {
    setEditingId(topic.id)
    setForm({
      title: topic.title || '',
      crop: topic.crop || '콩',
      status: topic.status || '진행 중',
      progress: Number(topic.progress) || 0,
      leadName: topic.leadName || '',
      leadEmail: topic.leadEmail || '',
      summary: topic.summary || '',
      nextMilestone: topic.nextMilestone || '',
      visibility: topic.visibility || 'lab_only',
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

  const canEditTopic = (topic) => {
    if (isAdmin) return true
    if (userRole === 'member' && topic.visibility === 'lab_only') return true
    return false
  }

  const handleSelectLead = (email) => {
    const found = members.find((m) => m.email === email)
    if (found) {
      setForm((prev) => ({
        ...prev,
        leadEmail: found.email,
        leadName: found.name,
      }))
    } else {
      setForm((prev) => ({ ...prev, leadEmail: '' }))
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.title.trim()) {
      setFormError('연구 주제명을 입력해 주세요.')
      return
    }
    if (!form.summary.trim()) {
      setFormError('연구 개요를 입력해 주세요.')
      return
    }

    const clampedProgress = Math.max(
      0,
      Math.min(100, Math.round(Number(form.progress) || 0))
    )

    const finalVisibility = isAdmin ? form.visibility : 'lab_only'

    const payload = {
      title: form.title.trim(),
      crop: form.crop,
      status: form.status,
      progress: clampedProgress,
      leadName: form.leadName.trim(),
      leadEmail:
        finalVisibility === 'public'
          ? ''
          : form.leadEmail.trim().toLowerCase(),
      summary: form.summary.trim(),
      nextMilestone: form.nextMilestone.trim(),
      visibility: finalVisibility,
    }

    try {
      setSubmitting(true)
      setFormError('')
      if (editingId) {
        await onUpdateTopic(editingId, payload)
      } else {
        await onAddTopic(payload)
      }
      closeForm()
    } catch (err) {
      setFormError(err?.message || '연구 주제 저장 중 오류가 발생했습니다.')
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async (topic) => {
    if (!window.confirm(`"${topic.title}" 연구 주제를 삭제할까요?`)) return
    try {
      await onDeleteTopic(topic.id)
    } catch (err) {
      window.alert(err?.message || '삭제 중 오류가 발생했습니다.')
    }
  }

  const handleSeed = async () => {
    try {
      setSeeding(true)
      await onSeedSamples()
    } catch (err) {
      window.alert(err?.message || '샘플 등록 중 오류가 발생했습니다.')
    } finally {
      setSeeding(false)
    }
  }

  return (
    <section className="space-y-6">
      {/* Hero Banner */}
      <div className="relative overflow-hidden rounded-2xl border border-forest-200/80 bg-white p-6 shadow-2xs sm:p-7">
        <BotanicalHeroBackdrop className="pointer-events-none absolute -top-2 -right-3 hidden h-48 w-auto opacity-90 md:block lg:right-2" />

        <div className="relative z-10 flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div className="space-y-2 md:max-w-xl">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-forest-200/70 bg-forest-50 px-3 py-1 text-xs font-semibold text-forest-800">
              <FolderKanban className="h-3.5 w-3.5" />
              연구실 과제 진행 현황판
            </span>
            <h2 className="font-serif text-2xl font-bold text-stone-900">
              연구 주제별 진행상황
            </h2>
            <p className="text-sm leading-relaxed text-stone-600">
              콩·옥수수·밀 주요 연구 과제의 진척률, 담당 연구원, 다음 마일스톤을
              체계적으로 추적합니다. 미공개 연구는 승인된 연구실 구성원에게만
              표시됩니다.
            </p>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-3 md:rounded-2xl md:bg-white/85 md:p-2 md:backdrop-blur-xs">
            <div className="flex items-center gap-2.5 text-xs text-stone-500">
              <div className="rounded-xl border border-stone-200 bg-stone-50/90 px-3.5 py-2 text-center">
                <div className="text-lg font-bold text-forest-800">
                  {topics.length}
                </div>
                <div>진행 주제</div>
              </div>
              <div className="rounded-xl border border-stone-200 bg-stone-50/90 px-3.5 py-2 text-center">
                <div className="text-lg font-bold text-forest-800">
                  {avgProgress}%
                </div>
                <div>평균 진척률</div>
              </div>
            </div>

            {isMember && (
              <button
                type="button"
                onClick={isFormOpen && !editingId ? closeForm : openCreateForm}
                className="inline-flex items-center gap-1.5 rounded-xl bg-forest-800 px-4 py-2.5 text-xs font-semibold text-white shadow-2xs transition hover:bg-forest-900"
              >
                <Plus className="h-4 w-4" />
                <span>새 연구 주제 등록</span>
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
                {editingId ? '연구 주제 수정' : '새 연구 주제 등록'}
              </h3>
              <button
                type="button"
                onClick={closeForm}
                className="rounded-lg p-1 text-stone-500 hover:bg-white hover:text-stone-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-stone-700">
                  연구 주제명 *
                </label>
                <input
                  type="text"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="예: 콩 습해·고온 복합 스트레스 저항성 계통 선발"
                  className="w-full rounded-xl border border-stone-200 bg-white px-3.5 py-2.5 text-sm focus:border-forest-700 focus:outline-none"
                />
              </div>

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
                  진행 단계
                </label>
                <select
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value })}
                  className="w-full rounded-xl border border-stone-200 bg-white px-3.5 py-2.5 text-sm focus:border-forest-700 focus:outline-none"
                >
                  {TOPIC_STATUS_OPTIONS.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-stone-700">
                  진척률: <span className="text-forest-800">{form.progress}%</span>
                </label>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={5}
                  value={form.progress}
                  onChange={(e) =>
                    setForm({ ...form, progress: Number(e.target.value) })
                  }
                  className="mt-2 w-full accent-forest-800"
                />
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
                    연구실 미공개 (연구원이 작성한 주제는 자동으로 내부 전용 저장)
                  </div>
                )}
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-stone-700">
                  주담당 연구원 (목록에서 선택)
                </label>
                <select
                  value={form.leadEmail}
                  onChange={(e) => handleSelectLead(e.target.value)}
                  className="w-full rounded-xl border border-stone-200 bg-white px-3.5 py-2.5 text-sm focus:border-forest-700 focus:outline-none"
                >
                  <option value="">직접 입력 또는 선택 안 함</option>
                  {members
                    .filter((m) => m.active !== false)
                    .map((m) => (
                      <option key={m.email} value={m.email}>
                        {m.name} ({m.position} · {m.cropFocus})
                      </option>
                    ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-stone-700">
                  담당자 표시 이름
                </label>
                <input
                  type="text"
                  value={form.leadName}
                  onChange={(e) =>
                    setForm({ ...form, leadName: e.target.value })
                  }
                  placeholder="예: 김서연 (박사과정)"
                  className="w-full rounded-xl border border-stone-200 bg-white px-3.5 py-2.5 text-sm focus:border-forest-700 focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-stone-700">
                  연구 개요 및 현재까지의 결과 *
                </label>
                <textarea
                  rows={3}
                  value={form.summary}
                  onChange={(e) =>
                    setForm({ ...form, summary: e.target.value })
                  }
                  placeholder="실험 설계, 현재 확보된 데이터, 주요 발견 등을 요약해 주세요."
                  className="w-full resize-y rounded-xl border border-stone-200 bg-white px-3.5 py-2.5 text-sm focus:border-forest-700 focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-stone-700">
                  다음 핵심 마일스톤
                </label>
                <input
                  type="text"
                  value={form.nextMilestone}
                  onChange={(e) =>
                    setForm({ ...form, nextMilestone: e.target.value })
                  }
                  placeholder="예: 12월 말까지 통계 재분석 완료 및 학술지 초안 작성"
                  className="w-full rounded-xl border border-stone-200 bg-white px-3.5 py-2.5 text-sm focus:border-forest-700 focus:outline-none"
                />
              </div>
            </div>

            {formError && (
              <p className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
                {formError}
              </p>
            )}

            <div className="mt-5 flex justify-end gap-2">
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
                <span>{editingId ? '수정 저장' : '주제 등록'}</span>
              </button>
            </div>
          </form>
        )}

        {/* Filter Bar */}
        <div className="relative z-10 mt-6 flex flex-col gap-3 border-t border-stone-100 bg-white/90 pt-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-1.5">
            {['전체', ...CROP_OPTIONS].map((crop) => (
              <button
                key={crop}
                type="button"
                onClick={() => setCropFilter(crop)}
                className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold transition ${
                  cropFilter === crop
                    ? 'bg-forest-800 text-white'
                    : 'border border-stone-200 bg-white text-stone-600 hover:bg-forest-50 hover:text-forest-800'
                }`}
              >
                {crop !== '전체' && <CropMiniIcon crop={crop} />}
                <span>{crop}</span>
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {['전체', ...TOPIC_STATUS_OPTIONS].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                  statusFilter === st
                    ? 'bg-stone-800 text-white'
                    : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Topic Cards */}
      {loading ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-stone-200 bg-white py-16">
          <Loader2 className="h-7 w-7 animate-spin text-forest-700" />
          <p className="mt-3 text-sm text-stone-500">
            연구 주제 진행현황을 불러오는 중입니다...
          </p>
        </div>
      ) : topics.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-stone-300 bg-white px-6 py-16 text-center">
          <Database className="h-9 w-9 text-stone-300" />
          <p className="mt-3 text-base font-semibold text-stone-700">
            등록된 연구 주제가 아직 없습니다.
          </p>
          <p className="mt-1 max-w-md text-sm text-stone-500">
            {isAdmin
              ? '콩·옥수수·밀 연구실 샘플 주제를 한 번에 채워보거나, 직접 첫 연구 주제를 등록해 보세요.'
              : '관리자 또는 연구원이 공개 연구 주제를 등록하면 이곳에 표시됩니다.'}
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
              <span>콩·옥수수·밀 샘플 연구 주제 4건 채우기</span>
            </button>
          )}
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {filteredTopics.map((topic) => {
            const linkedTaskCount = tasks.filter(
              (tk) => tk.topicTitle && tk.topicTitle === topic.title
            ).length
            const progressVal = Number(topic.progress) || 0

            return (
              <article
                key={topic.id}
                className="flex flex-col justify-between rounded-2xl border border-stone-200/90 bg-white p-6 shadow-2xs transition hover:border-forest-600/40 hover:shadow-md"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="inline-flex items-center gap-1 rounded-md bg-stone-100 px-2.5 py-0.5 text-xs font-semibold text-stone-700">
                        <CropMiniIcon crop={topic.crop} />
                        {topic.crop}
                      </span>
                      <span
                        className={`rounded-md px-2.5 py-0.5 text-xs font-semibold ${
                          STATUS_STYLE[topic.status] ||
                          'bg-stone-100 text-stone-700'
                        }`}
                      >
                        {topic.status}
                      </span>
                      <VisibilityBadge visibility={topic.visibility} />
                    </div>

                    {canEditTopic(topic) && (
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => openEditForm(topic)}
                          aria-label={`${topic.title} 수정`}
                          className="rounded-md p-1 text-stone-400 hover:bg-forest-50 hover:text-forest-800"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        {isAdmin && (
                          <button
                            type="button"
                            onClick={() => handleDelete(topic)}
                            aria-label={`${topic.title} 삭제`}
                            className="rounded-md p-1 text-stone-400 hover:bg-red-50 hover:text-red-600"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    )}
                  </div>

                  <h3 className="mt-3.5 font-serif text-lg font-bold leading-snug text-stone-900">
                    {topic.title}
                  </h3>

                  <p className="mt-2.5 text-sm leading-relaxed text-stone-600">
                    {topic.summary}
                  </p>

                  {/* Progress Bar */}
                  <div className="mt-5 space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-stone-500">
                        연구 진척률
                      </span>
                      <span className="font-bold text-forest-800">
                        {progressVal}%
                      </span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-stone-100">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-forest-700 to-forest-600 transition-all duration-300"
                        style={{ width: `${progressVal}%` }}
                      />
                    </div>
                  </div>
                </div>

                {/* Footer Info */}
                <div className="mt-5 space-y-2.5 border-t border-stone-100 pt-4 text-xs">
                  {topic.nextMilestone && (
                    <div className="flex items-start gap-2 rounded-xl bg-wheat-50 px-3 py-2 text-stone-700">
                      <Flag className="mt-0.5 h-3.5 w-3.5 shrink-0 text-wheat-600" />
                      <div>
                        <span className="font-semibold text-wheat-600">
                          다음 마일스톤:{' '}
                        </span>
                        {topic.nextMilestone}
                      </div>
                    </div>
                  )}

                  <div className="flex items-center justify-between text-stone-500">
                    <span className="inline-flex items-center gap-1">
                      <UserCheck className="h-3.5 w-3.5 text-forest-700" />
                      담당: <strong className="text-stone-700">{topic.leadName || '미지정'}</strong>
                    </span>
                    {isMember && (
                      <span className="rounded-full bg-stone-100 px-2.5 py-0.5 font-medium text-stone-600">
                        연결된 세부 업무 {linkedTaskCount}건
                      </span>
                    )}
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      )}
    </section>
  )
}
