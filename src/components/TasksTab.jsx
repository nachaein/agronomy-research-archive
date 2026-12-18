import { useMemo, useState } from 'react'
import {
  ClipboardList,
  Plus,
  Pencil,
  Trash2,
  X,
  Calendar,
  Sparkles,
  Loader2,
  Database,
  CheckCircle2,
  User,
  Lock,
} from 'lucide-react'
import { TASK_PRIORITY_OPTIONS, TASK_STATUS_OPTIONS } from '../data/sampleData'

const PRIORITY_STYLE = {
  높음: 'border-rose-200 bg-rose-50 text-rose-700',
  보통: 'border-amber-200 bg-amber-50 text-amber-800',
  낮음: 'border-stone-200 bg-stone-100 text-stone-600',
}

const STATUS_STYLE = {
  '할 일': 'bg-stone-100 text-stone-700',
  '진행 중': 'bg-sky-50 text-sky-800',
  '검토 요청': 'bg-amber-50 text-amber-800',
  완료: 'bg-forest-50 text-forest-800',
}

const EMPTY_FORM = {
  title: '',
  description: '',
  topicTitle: '',
  assigneeName: '',
  assigneeEmail: '',
  status: '할 일',
  priority: '보통',
  dueDate: '',
  visibility: 'lab_only',
}

export default function TasksTab({
  tasks,
  topics,
  members,
  loading,
  userRole,
  onAddTask,
  onUpdateTask,
  onDeleteTask,
  onSeedSamples,
}) {
  const isAdmin = userRole === 'admin'
  const [assigneeFilter, setAssigneeFilter] = useState('전체')
  const [statusFilter, setStatusFilter] = useState('전체')
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [seeding, setSeeding] = useState(false)

  // Workload summary per member
  const memberWorkloads = useMemo(() => {
    const names = new Map()
    members
      .filter((m) => m.active !== false)
      .forEach((m) => {
        names.set(m.name, {
          name: m.name,
          position: m.position,
          cropFocus: m.cropFocus,
          activeCount: 0,
          doneCount: 0,
        })
      })

    tasks.forEach((t) => {
      const key = t.assigneeName || '미지정'
      if (!names.has(key)) {
        names.set(key, {
          name: key,
          position: '연구원',
          cropFocus: '',
          activeCount: 0,
          doneCount: 0,
        })
      }
      const entry = names.get(key)
      if (t.status === '완료') {
        entry.doneCount += 1
      } else {
        entry.activeCount += 1
      }
    })
    return Array.from(names.values())
  }, [members, tasks])

  const filteredTasks = useMemo(() => {
    return tasks.filter((t) => {
      const matchAssignee =
        assigneeFilter === '전체' || (t.assigneeName || '미지정') === assigneeFilter
      const matchStatus = statusFilter === '전체' || t.status === statusFilter
      return matchAssignee && matchStatus
    })
  }, [tasks, assigneeFilter, statusFilter])

  const openCreateForm = () => {
    setEditingId(null)
    setForm(EMPTY_FORM)
    setFormError('')
    setIsFormOpen(true)
  }

  const openEditForm = (task) => {
    setEditingId(task.id)
    setForm({
      title: task.title || '',
      description: task.description || '',
      topicTitle: task.topicTitle || '',
      assigneeName: task.assigneeName || '',
      assigneeEmail: task.assigneeEmail || '',
      status: task.status || '할 일',
      priority: task.priority || '보통',
      dueDate: task.dueDate || '',
      visibility: task.visibility || 'lab_only',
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

  const handleSelectMember = (email) => {
    const found = members.find((m) => m.email === email)
    if (found) {
      setForm((prev) => ({
        ...prev,
        assigneeEmail: found.email,
        assigneeName: found.name,
      }))
    } else {
      setForm((prev) => ({ ...prev, assigneeEmail: '' }))
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.title.trim()) {
      setFormError('업무 제목을 입력해 주세요.')
      return
    }
    if (!form.assigneeName.trim()) {
      setFormError('담당 연구원 이름을 선택하거나 입력해 주세요.')
      return
    }

    const matchedTopic = topics.find((t) => t.title === form.topicTitle)

    const payload = {
      title: form.title.trim(),
      description: form.description.trim(),
      topicId: matchedTopic?.id || '',
      topicTitle: form.topicTitle.trim(),
      assigneeName: form.assigneeName.trim(),
      assigneeEmail: form.assigneeEmail.trim().toLowerCase(),
      status: form.status,
      priority: form.priority,
      dueDate: form.dueDate.trim(),
      source: editingId ? undefined : 'manual',
      visibility: isAdmin ? form.visibility : 'lab_only',
    }

    try {
      setSubmitting(true)
      setFormError('')
      if (editingId) {
        const existing = tasks.find((t) => t.id === editingId)
        await onUpdateTask(editingId, {
          ...payload,
          source: existing?.source || 'manual',
        })
      } else {
        await onAddTask(payload)
      }
      closeForm()
    } catch (err) {
      setFormError(err?.message || '업무 저장 중 오류가 발생했습니다.')
    } finally {
      setSubmitting(false)
    }
  }

  const handleQuickStatusChange = async (task, newStatus) => {
    try {
      await onUpdateTask(task.id, {
        title: task.title,
        description: task.description || '',
        topicId: task.topicId || '',
        topicTitle: task.topicTitle || '',
        assigneeName: task.assigneeName,
        assigneeEmail: task.assigneeEmail || '',
        status: newStatus,
        priority: task.priority || '보통',
        dueDate: task.dueDate || '',
        source: task.source || 'manual',
        visibility: task.visibility || 'lab_only',
      })
    } catch (err) {
      window.alert(err?.message || '상태 변경 중 오류가 발생했습니다.')
    }
  }

  const handleDelete = async (task) => {
    if (!window.confirm(`"${task.title}" 업무를 삭제할까요?`)) return
    try {
      await onDeleteTask(task.id)
    } catch (err) {
      window.alert(err?.message || '삭제 중 오류가 발생했습니다.')
    }
  }

  const handleSeed = async () => {
    try {
      setSeeding(true)
      await onSeedSamples()
    } catch (err) {
      window.alert(err?.message || '샘플 업무 등록 중 오류가 발생했습니다.')
    } finally {
      setSeeding(false)
    }
  }

  return (
    <section className="space-y-6">
      {/* Header Banner */}
      <div className="rounded-2xl border border-forest-200/80 bg-white p-6 shadow-2xs sm:p-7">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="space-y-1.5">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800">
              <Lock className="h-3.5 w-3.5" />
              연구실 내부 전용 · 업무 분장 보드
            </span>
            <h2 className="font-serif text-2xl font-bold text-stone-900">
              연구원(대학원생)별 업무 분장
            </h2>
            <p className="max-w-2xl text-sm leading-relaxed text-stone-600">
              연구원 카드를 클릭하면 해당 대학원생에게 배정된 업무만 모아볼 수
              있습니다. AI 미팅 분석에서 도출된 후속 연구 과제도 이곳에 자동
              연동됩니다.
            </p>
          </div>

          <button
            type="button"
            onClick={isFormOpen && !editingId ? closeForm : openCreateForm}
            className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-xl bg-forest-800 px-4 py-2.5 text-xs font-semibold text-white shadow-2xs transition hover:bg-forest-900 md:self-auto"
          >
            <Plus className="h-4 w-4" />
            <span>새 업무 배정</span>
          </button>
        </div>

        {/* Create / Edit Task Form */}
        {isFormOpen && (
          <form
            onSubmit={handleSubmit}
            className="mt-6 rounded-2xl border border-forest-200 bg-forest-50/40 p-5 sm:p-6"
          >
            <div className="flex items-center justify-between border-b border-forest-200/70 pb-3">
              <h3 className="text-base font-bold text-forest-900">
                {editingId ? '업무 내용 수정' : '새 연구 업무 배정'}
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
                  업무 제목 *
                </label>
                <input
                  type="text"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="예: 콩 36계통 과습 시험구 Fv/Fm 통계 재분석"
                  className="w-full rounded-xl border border-stone-200 bg-white px-3.5 py-2.5 text-sm focus:border-forest-700 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-stone-700">
                  담당 연구원 선택
                </label>
                <select
                  value={form.assigneeEmail}
                  onChange={(e) => handleSelectMember(e.target.value)}
                  className="w-full rounded-xl border border-stone-200 bg-white px-3.5 py-2.5 text-sm focus:border-forest-700 focus:outline-none"
                >
                  <option value="">직접 입력 또는 선택</option>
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
                  담당자 이름 *
                </label>
                <input
                  type="text"
                  value={form.assigneeName}
                  onChange={(e) =>
                    setForm({ ...form, assigneeName: e.target.value })
                  }
                  placeholder="예: 김서연"
                  className="w-full rounded-xl border border-stone-200 bg-white px-3.5 py-2.5 text-sm focus:border-forest-700 focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-stone-700">
                  연결된 연구 주제
                </label>
                <select
                  value={form.topicTitle}
                  onChange={(e) =>
                    setForm({ ...form, topicTitle: e.target.value })
                  }
                  className="w-full rounded-xl border border-stone-200 bg-white px-3.5 py-2.5 text-sm focus:border-forest-700 focus:outline-none"
                >
                  <option value="">연구실 공통 / 주제 선택 안 함</option>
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
                    상태
                  </label>
                  <select
                    value={form.status}
                    onChange={(e) =>
                      setForm({ ...form, status: e.target.value })
                    }
                    className="w-full rounded-xl border border-stone-200 bg-white px-3 py-2.5 text-sm focus:border-forest-700 focus:outline-none"
                  >
                    {TASK_STATUS_OPTIONS.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-stone-700">
                    우선순위
                  </label>
                  <select
                    value={form.priority}
                    onChange={(e) =>
                      setForm({ ...form, priority: e.target.value })
                    }
                    className="w-full rounded-xl border border-stone-200 bg-white px-3 py-2.5 text-sm focus:border-forest-700 focus:outline-none"
                  >
                    {TASK_PRIORITY_OPTIONS.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-stone-700">
                    마감 예정일
                  </label>
                  <input
                    type="date"
                    value={form.dueDate}
                    onChange={(e) =>
                      setForm({ ...form, dueDate: e.target.value })
                    }
                    className="w-full rounded-xl border border-stone-200 bg-white px-3 py-2.5 text-sm focus:border-forest-700 focus:outline-none"
                  />
                </div>
                {isAdmin && (
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-stone-700">
                      공개 범위
                    </label>
                    <select
                      value={form.visibility}
                      onChange={(e) =>
                        setForm({ ...form, visibility: e.target.value })
                      }
                      className="w-full rounded-xl border border-stone-200 bg-white px-3 py-2.5 text-sm focus:border-forest-700 focus:outline-none"
                    >
                      <option value="lab_only">연구실 전체</option>
                      <option value="admin_only">교수 전용</option>
                    </select>
                  </div>
                )}
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-stone-700">
                  세부 수행 지침 / 메모
                </label>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  placeholder="실험 방법, 참고 파일, 결과 보고 형식 등을 적어 주세요."
                  className="w-full resize-y rounded-xl border border-stone-200 bg-white px-3.5 py-2.5 text-sm focus:border-forest-700 focus:outline-none"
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
                <span>{editingId ? '업무 수정 저장' : '업무 등록'}</span>
              </button>
            </div>
          </form>
        )}

        {/* Member Workload Cards */}
        <div className="mt-6 border-t border-stone-100 pt-5">
          <div className="mb-3 flex items-center justify-between">
            <span className="text-xs font-semibold text-stone-500">
              연구원별 업무 현황 (클릭하여 필터링)
            </span>
            {assigneeFilter !== '전체' && (
              <button
                type="button"
                onClick={() => setAssigneeFilter('전체')}
                className="text-xs font-medium text-forest-700 underline underline-offset-4"
              >
                전체 연구원 보기
              </button>
            )}
          </div>

          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
            <button
              type="button"
              onClick={() => setAssigneeFilter('전체')}
              className={`flex items-center justify-between rounded-xl border p-3 text-left transition ${
                assigneeFilter === '전체'
                  ? 'border-forest-800 bg-forest-800 text-white'
                  : 'border-stone-200 bg-stone-50/70 text-stone-700 hover:border-forest-600/40'
              }`}
            >
              <div>
                <div className="text-sm font-bold">전체 연구실</div>
                <div className={`text-[11px] ${assigneeFilter === '전체' ? 'text-white/75' : 'text-stone-500'}`}>
                  모든 구성원 업무
                </div>
              </div>
              <div className="text-right">
                <div className="text-lg font-bold">{tasks.length}</div>
                <div className={`text-[10px] ${assigneeFilter === '전체' ? 'text-white/75' : 'text-stone-400'}`}>
                  전체 건수
                </div>
              </div>
            </button>

            {memberWorkloads.map((m) => {
              const selected = assigneeFilter === m.name
              return (
                <button
                  key={m.name}
                  type="button"
                  onClick={() => setAssigneeFilter(selected ? '전체' : m.name)}
                  className={`flex items-center justify-between rounded-xl border p-3 text-left transition ${
                    selected
                      ? 'border-forest-800 bg-forest-800 text-white'
                      : 'border-stone-200 bg-white text-stone-800 hover:border-forest-600/40 hover:bg-forest-50/40'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="truncate text-sm font-bold">{m.name}</div>
                    <div
                      className={`truncate text-[11px] ${
                        selected ? 'text-white/75' : 'text-stone-500'
                      }`}
                    >
                      {m.position}
                      {m.cropFocus ? ` · ${m.cropFocus}` : ''}
                    </div>
                  </div>
                  <div className="ml-2 shrink-0 text-right">
                    <div className="text-base font-bold">
                      {m.activeCount}
                      <span className="text-xs font-normal opacity-75"> 진행</span>
                    </div>
                    <div
                      className={`text-[10px] ${
                        selected ? 'text-white/75' : 'text-stone-400'
                      }`}
                    >
                      완료 {m.doneCount}
                    </div>
                  </div>
                </button>
              )
            })}
          </div>
        </div>
      </div>

      {/* Status Filter Pills */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-1">
        <div className="flex flex-wrap items-center gap-1.5">
          {['전체', ...TASK_STATUS_OPTIONS].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                statusFilter === st
                  ? 'bg-forest-800 text-white'
                  : 'border border-stone-200 bg-white text-stone-600 hover:border-forest-600/40'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
        <span className="text-xs text-stone-500">
          표시 중 <strong className="text-forest-800">{filteredTasks.length}건</strong>
        </span>
      </div>

      {/* Task List */}
      {loading ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-stone-200 bg-white py-16">
          <Loader2 className="h-7 w-7 animate-spin text-forest-700" />
          <p className="mt-3 text-sm text-stone-500">업무 목록을 불러오는 중입니다...</p>
        </div>
      ) : tasks.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-stone-300 bg-white px-6 py-16 text-center">
          <Database className="h-9 w-9 text-stone-300" />
          <p className="mt-3 text-base font-semibold text-stone-700">
            배정된 연구 업무가 아직 없습니다.
          </p>
          <p className="mt-1 text-sm text-stone-500">
            직접 새 업무를 등록하거나, 샘플 업무 3건을 불러와 바로 테스트해 보세요.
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
              <span>연구원 샘플 업무 3건 채우기</span>
            </button>
          )}
        </div>
      ) : filteredTasks.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-stone-300 bg-white px-6 py-14 text-center">
          <ClipboardList className="h-8 w-8 text-stone-300" />
          <p className="mt-3 text-sm font-semibold text-stone-600">
            선택한 조건의 업무가 없습니다.
          </p>
        </div>
      ) : (
        <div className="space-y-3.5">
          {filteredTasks.map((task) => {
            const isDone = task.status === '완료'
            return (
              <article
                key={task.id}
                className={`rounded-2xl border bg-white p-5 shadow-2xs transition ${
                  isDone
                    ? 'border-stone-200/70 bg-stone-50/60 opacity-85'
                    : 'border-stone-200/90 hover:border-forest-600/35'
                }`}
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold ${
                          PRIORITY_STYLE[task.priority] || PRIORITY_STYLE['보통']
                        }`}
                      >
                        우선순위 {task.priority || '보통'}
                      </span>
                      {task.source === 'ai_meeting' && (
                        <span className="inline-flex items-center gap-1 rounded-md border border-violet-200 bg-violet-50 px-2 py-0.5 text-[11px] font-semibold text-violet-800">
                          <Sparkles className="h-3 w-3" />
                          AI 미팅 도출
                        </span>
                      )}
                      {task.visibility === 'admin_only' && (
                        <span className="rounded-md border border-rose-200 bg-rose-50 px-2 py-0.5 text-[11px] font-semibold text-rose-700">
                          교수 전용
                        </span>
                      )}
                      {task.topicTitle && (
                        <span className="rounded-md bg-forest-50 px-2 py-0.5 text-[11px] font-medium text-forest-800">
                          {task.topicTitle}
                        </span>
                      )}
                    </div>

                    <h3
                      className={`text-base font-bold ${
                        isDone ? 'text-stone-500 line-through' : 'text-stone-900'
                      }`}
                    >
                      {task.title}
                    </h3>

                    {task.description && (
                      <p className="text-sm leading-relaxed text-stone-600">
                        {task.description}
                      </p>
                    )}

                    <div className="flex flex-wrap items-center gap-3 pt-1 text-xs text-stone-500">
                      <span className="inline-flex items-center gap-1 font-semibold text-stone-700">
                        <User className="h-3.5 w-3.5 text-forest-700" />
                        {task.assigneeName}
                      </span>
                      {task.dueDate && (
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5" />
                          마감 {task.dueDate}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Right Actions */}
                  <div className="flex shrink-0 items-center gap-2 self-end sm:self-start">
                    <select
                      aria-label="업무 상태 변경"
                      value={task.status}
                      onChange={(e) =>
                        handleQuickStatusChange(task, e.target.value)
                      }
                      className={`rounded-lg border border-stone-200 px-2.5 py-1.5 text-xs font-semibold focus:border-forest-700 focus:outline-none ${
                        STATUS_STYLE[task.status] || 'bg-stone-100 text-stone-700'
                      }`}
                    >
                      {TASK_STATUS_OPTIONS.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>

                    {!isDone && (
                      <button
                        type="button"
                        onClick={() => handleQuickStatusChange(task, '완료')}
                        title="완료로 표시"
                        className="rounded-lg p-1.5 text-stone-400 hover:bg-forest-50 hover:text-forest-800"
                      >
                        <CheckCircle2 className="h-4 w-4" />
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => openEditForm(task)}
                      aria-label="업무 수정"
                      className="rounded-lg p-1.5 text-stone-400 hover:bg-forest-50 hover:text-forest-800"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDelete(task)}
                      aria-label="업무 삭제"
                      className="rounded-lg p-1.5 text-stone-400 hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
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
