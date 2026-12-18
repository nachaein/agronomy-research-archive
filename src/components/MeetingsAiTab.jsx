import { useState } from 'react'
import {
  Sparkles,
  Plus,
  Trash2,
  Calendar,
  Users,
  Loader2,
  CheckCircle2,
  AlertTriangle,
  Database,
  FileText,
  Save,
  Lock,
  X,
} from 'lucide-react'
import { auth } from '../firebase'

const ANALYSIS_MODES = [
  {
    id: 'followup_tasks',
    label: '후속 연구 업무 도출',
    description: '미팅 기록과 자료를 분석해 실행 가능한 후속 업무(담당자 추천 포함)를 뽑아냅니다.',
  },
  {
    id: 'progress_review',
    label: '연구 진행상황 종합 진단',
    description: '콩·옥수수·밀 과제별 진도, 병목 지점, 연구원 업무 편중을 진단합니다.',
  },
  {
    id: 'meeting_brief',
    label: '미팅 핵심 요약·결정사항',
    description: '최근 랩미팅 논의 사항과 확정된 결정, 미해결 쟁점을 정리합니다.',
  },
]

const EMPTY_MEETING = {
  title: '',
  date: new Date().toISOString().slice(0, 10),
  topicTitle: '',
  participantsText: '',
  notes: '',
  visibility: 'lab_only',
}

export default function MeetingsAiTab({
  meetings,
  topics,
  tasks,
  researchItems,
  members,
  loading,
  userRole,
  onAddMeeting,
  onUpdateMeeting,
  onDeleteMeeting,
  onCreateTaskFromAi,
  onSeedSamples,
}) {
  const isAdmin = userRole === 'admin'

  // AI State
  const [mode, setMode] = useState('followup_tasks')
  const [customQuestion, setCustomQuestion] = useState('')
  const [aiLoading, setAiLoading] = useState(false)
  const [aiError, setAiError] = useState('')
  const [aiResult, setAiResult] = useState(null)
  const [addedTaskKeys, setAddedTaskKeys] = useState({})
  const [savingSummary, setSavingSummary] = useState(false)

  // Meeting Form State
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [form, setForm] = useState(EMPTY_MEETING)
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [seeding, setSeeding] = useState(false)

  const handleRunAi = async () => {
    try {
      setAiLoading(true)
      setAiError('')
      setAddedTaskKeys({})

      const currentUser = auth.currentUser
      if (!currentUser) {
        setAiError('승인된 연구실 계정으로 로그인한 뒤 AI 분석을 실행해 주세요.')
        return
      }

      const idToken = await currentUser.getIdToken()
      const response = await fetch('/api/ai-analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${idToken}`,
        },
        body: JSON.stringify({
          mode,
          context: {
            topics,
            tasks,
            researchItems,
            meetings,
            members,
            customQuestion: customQuestion.trim(),
          },
        }),
      })

      const data = await response.json().catch(() => ({}))

      if (!response.ok) {
        setAiError(
          data.error ||
            'AI 서버리스 함수(/api/ai-analyze)에 연결할 수 없습니다. Vercel 배포 환경과 GEMINI_API_KEY 환경변수를 확인해 주세요.'
        )
        return
      }

      setAiResult(data.result)
    } catch {
      setAiError(
        '로컬 Vite 미리보기(localhost)에서는 Vercel 서버리스 함수(/api/ai-analyze)가 실행되지 않습니다. Vercel 배포 주소(https://...vercel.app)에서 실행하거나 Vercel 환경변수에 GEMINI_API_KEY를 등록해 주세요!'
      )
    } finally {
      setAiLoading(false)
    }
  }

  const handleAcceptTask = async (suggested, idx) => {
    try {
      const matchedMember = members.find((m) => m.name === suggested.assigneeName)
      const matchedTopic = topics.find((t) => t.title === suggested.topicTitle)

      await onCreateTaskFromAi({
        title: (suggested.title || 'AI 추천 후속 업무').slice(0, 200),
        description: `${suggested.description || ''}${
          suggested.dueSuggestion ? `\n[권장 일정] ${suggested.dueSuggestion}` : ''
        }`.trim(),
        topicId: matchedTopic?.id || '',
        topicTitle: (suggested.topicTitle || '').slice(0, 200),
        assigneeName: (suggested.assigneeName || '미지정').slice(0, 80),
        assigneeEmail: matchedMember?.email || '',
        status: '할 일',
        priority: ['높음', '보통', '낮음'].includes(suggested.priority)
          ? suggested.priority
          : '보통',
        dueDate: '',
        source: 'ai_meeting',
        visibility: 'lab_only',
      })

      setAddedTaskKeys((prev) => ({ ...prev, [idx]: true }))
    } catch (err) {
      window.alert(err?.message || '업무 등록 중 오류가 발생했습니다.')
    }
  }

  const handleSaveAiToLatestMeeting = async () => {
    if (!aiResult || !meetings.length) return
    const latest = meetings[0]
    const formatted = `[AI 분석: ${aiResult.headline || ''}]\n${aiResult.summary || ''}\n\n[진단]\n${aiResult.statusAssessment || ''}\n\n[핵심 인사이트]\n${(aiResult.keyInsights || []).map((k) => `- ${k}`).join('\n')}`

    try {
      setSavingSummary(true)
      await onUpdateMeeting(latest.id, {
        title: latest.title,
        date: latest.date,
        topicId: latest.topicId || '',
        topicTitle: latest.topicTitle || '',
        participants: latest.participants || [],
        notes: latest.notes,
        aiSummary: formatted.slice(0, 15000),
        visibility: latest.visibility || 'lab_only',
      })
      window.alert(`"${latest.title}" 미팅 기록에 AI 분석 결과를 저장했습니다!`)
    } catch (err) {
      window.alert(err?.message || 'AI 요약 저장 중 오류가 발생했습니다.')
    } finally {
      setSavingSummary(false)
    }
  }

  const handleAddMeeting = async (e) => {
    e.preventDefault()
    if (!form.title.trim()) {
      setFormError('미팅 제목을 입력해 주세요.')
      return
    }
    if (!form.notes.trim()) {
      setFormError('미팅 논의 기록을 입력해 주세요.')
      return
    }

    const participants = form.participantsText
      .split(',')
      .map((p) => p.trim())
      .filter(Boolean)
      .slice(0, 30)

    const matchedTopic = topics.find((t) => t.title === form.topicTitle)

    try {
      setSubmitting(true)
      setFormError('')
      await onAddMeeting({
        title: form.title.trim(),
        date: form.date || new Date().toISOString().slice(0, 10),
        topicId: matchedTopic?.id || '',
        topicTitle: form.topicTitle.trim(),
        participants,
        notes: form.notes.trim(),
        aiSummary: '',
        visibility: isAdmin ? form.visibility : 'lab_only',
      })
      setForm(EMPTY_MEETING)
      setIsFormOpen(false)
    } catch (err) {
      setFormError(err?.message || '미팅 기록 저장 중 오류가 발생했습니다.')
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async (meeting) => {
    if (!window.confirm(`"${meeting.title}" 미팅 기록을 삭제할까요?`)) return
    try {
      await onDeleteMeeting(meeting.id)
    } catch (err) {
      window.alert(err?.message || '삭제 중 오류가 발생했습니다.')
    }
  }

  const handleSeed = async () => {
    try {
      setSeeding(true)
      await onSeedSamples()
    } catch (err) {
      window.alert(err?.message || '샘플 미팅 기록 등록 중 오류가 발생했습니다.')
    } finally {
      setSeeding(false)
    }
  }

  return (
    <section className="space-y-6">
      {/* AI Lab Research Analyst Panel */}
      <div className="rounded-2xl border border-forest-200 bg-gradient-to-br from-white via-forest-50/40 to-wheat-50/50 p-6 shadow-2xs sm:p-7">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-forest-200 bg-forest-800 px-3 py-1 text-xs font-semibold text-white">
              <Sparkles className="h-3.5 w-3.5" />
              Gemini AI 연구 분석 엔진 (보안 서버리스 연동)
            </span>
            <h2 className="mt-2.5 font-serif text-2xl font-bold text-stone-900">
              미팅 기록 · 연구자료 AI 분석 &amp; 후속 업무 도출
            </h2>
            <p className="mt-1 max-w-2xl text-sm leading-relaxed text-stone-600">
              현재 데이터베이스에 축적된{' '}
              <strong className="text-forest-800">
                주제 {topics.length}건 · 업무 {tasks.length}건 · 연구자료{' '}
                {researchItems.length}건 · 미팅 {meetings.length}건
              </strong>
              을 Gemini AI가 종합 분석해 후속 연구 업무를 자동 제안합니다.
            </p>
          </div>
          <span className="inline-flex items-center gap-1 self-start rounded-xl border border-forest-200 bg-white px-3 py-1.5 text-[11px] font-semibold text-forest-800">
            <Lock className="h-3 w-3" />
            API 키 서버 격리 보호됨
          </span>
        </div>

        {/* Mode Selector */}
        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          {ANALYSIS_MODES.map((m) => {
            const active = mode === m.id
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => setMode(m.id)}
                className={`rounded-xl border p-3.5 text-left transition ${
                  active
                    ? 'border-forest-800 bg-forest-800 text-white shadow-xs'
                    : 'border-stone-200 bg-white text-stone-800 hover:border-forest-600/40'
                }`}
              >
                <div className="text-sm font-bold">{m.label}</div>
                <p
                  className={`mt-1 text-xs leading-relaxed ${
                    active ? 'text-white/80' : 'text-stone-500'
                  }`}
                >
                  {m.description}
                </p>
              </button>
            )
          })}
        </div>

        {/* Custom Question + Run Button */}
        <div className="mt-4 flex flex-col gap-2.5 sm:flex-row">
          <input
            type="text"
            value={customQuestion}
            onChange={(e) => setCustomQuestion(e.target.value)}
            placeholder="(선택) 추가로 궁금한 질문 입력 — 예: 다음 주 랩미팅 전 콩·옥수수 팀이 최우선으로 해결할 과제는?"
            className="flex-1 rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-sm focus:border-forest-700 focus:outline-none"
          />
          <button
            type="button"
            onClick={handleRunAi}
            disabled={aiLoading}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-forest-800 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-forest-900 disabled:opacity-60"
          >
            {aiLoading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>AI 분석 중...</span>
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                <span>Gemini AI 분석 실행</span>
              </>
            )}
          </button>
        </div>

        {/* Error Display */}
        {aiError && (
          <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs leading-relaxed text-amber-900">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
            <div>
              <p className="font-semibold">AI 분석 실행 안내</p>
              <p className="mt-1">{aiError}</p>
            </div>
          </div>
        )}

        {/* Structured AI Output */}
        {aiResult && (
          <div className="mt-6 space-y-5 rounded-2xl border border-forest-200 bg-white p-5 sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-stone-100 pb-4">
              <div>
                <span className="text-xs font-semibold text-forest-700">
                  AI 종합 분석 리포트
                </span>
                <h3 className="mt-0.5 font-serif text-xl font-bold text-stone-900">
                  {aiResult.headline}
                </h3>
              </div>

              {meetings.length > 0 && (
                <button
                  type="button"
                  onClick={handleSaveAiToLatestMeeting}
                  disabled={savingSummary}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-forest-200 bg-forest-50 px-3 py-1.5 text-xs font-semibold text-forest-800 hover:bg-forest-100 disabled:opacity-60"
                >
                  <Save className="h-3.5 w-3.5" />
                  <span>
                    {savingSummary
                      ? '저장 중...'
                      : '최근 미팅 기록에 요약 저장'}
                  </span>
                </button>
              )}
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="rounded-xl bg-stone-50 p-4">
                <h4 className="text-xs font-bold text-forest-800">
                  핵심 분석 요약
                </h4>
                <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-stone-700">
                  {aiResult.summary}
                </p>
              </div>
              {aiResult.statusAssessment && (
                <div className="rounded-xl bg-wheat-50/70 p-4">
                  <h4 className="text-xs font-bold text-wheat-600">
                    진행 현황 및 병목 진단
                  </h4>
                  <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-stone-700">
                    {aiResult.statusAssessment}
                  </p>
                </div>
              )}
            </div>

            {(aiResult.keyInsights || []).length > 0 && (
              <div>
                <h4 className="text-xs font-bold text-stone-700">
                  주요 인사이트 및 제언
                </h4>
                <ul className="mt-2 space-y-1.5">
                  {aiResult.keyInsights.map((insight, i) => (
                    <li
                      key={i}
                      className="flex items-start gap-2 text-sm text-stone-700"
                    >
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-forest-700" />
                      <span>{insight}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {(aiResult.suggestedTasks || []).length > 0 && (
              <div className="border-t border-stone-100 pt-4">
                <div className="mb-3 flex items-center justify-between">
                  <h4 className="text-sm font-bold text-stone-900">
                    AI 추천 후속 연구 업무 ({aiResult.suggestedTasks.length}건)
                  </h4>
                  <span className="text-xs text-stone-500">
                    버튼을 누르면 [연구원 업무분장] 탭에 바로 등록됩니다
                  </span>
                </div>

                <div className="grid gap-3 md:grid-cols-2">
                  {aiResult.suggestedTasks.map((st, idx) => {
                    const added = Boolean(addedTaskKeys[idx])
                    return (
                      <div
                        key={idx}
                        className="flex flex-col justify-between rounded-xl border border-stone-200 bg-stone-50/60 p-4"
                      >
                        <div>
                          <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                            <span className="rounded bg-forest-100 px-2 py-0.5 font-semibold text-forest-800">
                              추천 담당: {st.assigneeName || '미지정'}
                            </span>
                            <span className="rounded bg-amber-100 px-2 py-0.5 font-semibold text-amber-800">
                              우선순위 {st.priority || '보통'}
                            </span>
                            {st.dueSuggestion && (
                              <span className="text-stone-500">
                                · {st.dueSuggestion}
                              </span>
                            )}
                          </div>
                          <h5 className="mt-2 text-sm font-bold text-stone-900">
                            {st.title}
                          </h5>
                          <p className="mt-1 text-xs leading-relaxed text-stone-600">
                            {st.description}
                          </p>
                        </div>

                        <button
                          type="button"
                          disabled={added}
                          onClick={() => handleAcceptTask(st, idx)}
                          className={`mt-3 inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition ${
                            added
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-forest-800 text-white hover:bg-forest-900'
                          }`}
                        >
                          {added ? (
                            <>
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              <span>업무 분장에 등록 완료</span>
                            </>
                          ) : (
                            <>
                              <Plus className="h-3.5 w-3.5" />
                              <span>업무 분장에 바로 등록</span>
                            </>
                          )}
                        </button>
                      </div>
                    )
                  })}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Lab Meetings Archive */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 px-1">
          <div>
            <h3 className="font-serif text-xl font-bold text-stone-900">
              랩미팅 기록 아카이브
            </h3>
            <p className="text-xs text-stone-500">
              미팅 기록이 쌓일수록 AI의 후속 연구 업무 도출 정확도가 높아집니다.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setIsFormOpen((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-forest-800 px-4 py-2.5 text-xs font-semibold text-white hover:bg-forest-900"
          >
            <Plus className="h-4 w-4" />
            <span>새 미팅 기록 작성</span>
          </button>
        </div>

        {/* New Meeting Form */}
        {isFormOpen && (
          <form
            onSubmit={handleAddMeeting}
            className="rounded-2xl border border-forest-200 bg-white p-6 shadow-2xs"
          >
            <div className="flex items-center justify-between border-b border-stone-100 pb-3">
              <h4 className="text-base font-bold text-stone-900">
                새 랩미팅 기록 등록
              </h4>
              <button
                type="button"
                onClick={() => setIsFormOpen(false)}
                className="rounded p-1 text-stone-400 hover:bg-stone-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-stone-700">
                  미팅 제목 *
                </label>
                <input
                  type="text"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="예: 12월 4주차 작물학 연구실 정기 랩미팅"
                  className="w-full rounded-xl border border-stone-200 bg-stone-50/70 px-3.5 py-2.5 text-sm focus:border-forest-700 focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-stone-700">
                  미팅 날짜
                </label>
                <input
                  type="date"
                  value={form.date}
                  onChange={(e) => setForm({ ...form, date: e.target.value })}
                  className="w-full rounded-xl border border-stone-200 bg-stone-50/70 px-3.5 py-2.5 text-sm focus:border-forest-700 focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-stone-700">
                  연관 연구 주제
                </label>
                <select
                  value={form.topicTitle}
                  onChange={(e) =>
                    setForm({ ...form, topicTitle: e.target.value })
                  }
                  className="w-full rounded-xl border border-stone-200 bg-stone-50/70 px-3.5 py-2.5 text-sm focus:border-forest-700 focus:bg-white focus:outline-none"
                >
                  <option value="">연구실 전체 통합 미팅</option>
                  {topics.map((t) => (
                    <option key={t.id} value={t.title}>
                      [{t.crop}] {t.title}
                    </option>
                  ))}
                </select>
              </div>

              <div className={isAdmin ? '' : 'sm:col-span-2'}>
                <label className="mb-1 block text-xs font-semibold text-stone-700">
                  참석자 (쉼표로 구분)
                </label>
                <input
                  type="text"
                  value={form.participantsText}
                  onChange={(e) =>
                    setForm({ ...form, participantsText: e.target.value })
                  }
                  placeholder="예: 나채인 교수, 김서연, 이준호, 박지민"
                  className="w-full rounded-xl border border-stone-200 bg-stone-50/70 px-3.5 py-2.5 text-sm focus:border-forest-700 focus:bg-white focus:outline-none"
                />
              </div>

              {isAdmin && (
                <div>
                  <label className="mb-1 block text-xs font-semibold text-stone-700">
                    열람 권한
                  </label>
                  <select
                    value={form.visibility}
                    onChange={(e) =>
                      setForm({ ...form, visibility: e.target.value })
                    }
                    className="w-full rounded-xl border border-stone-200 bg-stone-50/70 px-3.5 py-2.5 text-sm focus:border-forest-700 focus:bg-white focus:outline-none"
                  >
                    <option value="lab_only">연구실 구성원 전체</option>
                    <option value="admin_only">교수 전용 (대외비)</option>
                  </select>
                </div>
              )}

              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-stone-700">
                  미팅 논의 내용 및 실험 이슈 *
                </label>
                <textarea
                  rows={6}
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  placeholder="연구원별 발표 내용, 데이터 이상치, 다음 주 실험 계획, 합의 사항 등을 자유롭게 적어 주세요."
                  className="w-full resize-y rounded-xl border border-stone-200 bg-stone-50/70 px-3.5 py-2.5 text-sm leading-relaxed focus:border-forest-700 focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            {formError && (
              <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">
                {formError}
              </p>
            )}

            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsFormOpen(false)}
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
                <span>미팅 기록 저장</span>
              </button>
            </div>
          </form>
        )}

        {/* Meetings List */}
        {loading ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-stone-200 bg-white py-12">
            <Loader2 className="h-6 w-6 animate-spin text-forest-700" />
          </div>
        ) : meetings.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-stone-300 bg-white px-6 py-14 text-center">
            <FileText className="h-8 w-8 text-stone-300" />
            <p className="mt-3 text-sm font-semibold text-stone-700">
              저장된 랩미팅 기록이 아직 없습니다.
            </p>
            {isAdmin && (
              <button
                type="button"
                onClick={handleSeed}
                disabled={seeding}
                className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-forest-800 px-4 py-2 text-xs font-semibold text-white hover:bg-forest-900 disabled:opacity-60"
              >
                {seeding ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Database className="h-4 w-4" />
                )}
                <span>샘플 랩미팅 기록 1건 채우기</span>
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {meetings.map((meeting) => (
              <article
                key={meeting.id}
                className="rounded-2xl border border-stone-200/90 bg-white p-6 shadow-2xs"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-stone-500">
                      <span className="inline-flex items-center gap-1 font-medium text-forest-800">
                        <Calendar className="h-3.5 w-3.5" />
                        {meeting.date}
                      </span>
                      {meeting.topicTitle && (
                        <span className="rounded bg-forest-50 px-2 py-0.5 font-medium text-forest-800">
                          {meeting.topicTitle}
                        </span>
                      )}
                      {meeting.visibility === 'admin_only' && (
                        <span className="rounded bg-rose-50 px-2 py-0.5 font-semibold text-rose-700">
                          교수 전용
                        </span>
                      )}
                    </div>
                    <h4 className="mt-2 font-serif text-lg font-bold text-stone-900">
                      {meeting.title}
                    </h4>
                    {(meeting.participants || []).length > 0 && (
                      <p className="mt-1 inline-flex items-center gap-1.5 text-xs text-stone-500">
                        <Users className="h-3.5 w-3.5" />
                        참석: {meeting.participants.join(', ')}
                      </p>
                    )}
                  </div>

                  {isAdmin && (
                    <button
                      type="button"
                      onClick={() => handleDelete(meeting)}
                      aria-label="미팅 기록 삭제"
                      className="rounded-lg p-1.5 text-stone-400 hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>

                <div className="mt-4 whitespace-pre-line rounded-xl bg-stone-50 p-4 text-sm leading-relaxed text-stone-700">
                  {meeting.notes}
                </div>

                {meeting.aiSummary && (
                  <div className="mt-3 whitespace-pre-line rounded-xl border border-forest-200 bg-forest-50/50 p-4 text-xs leading-relaxed text-forest-900">
                    <div className="mb-1.5 flex items-center gap-1 font-bold text-forest-800">
                      <Sparkles className="h-3.5 w-3.5" />
                      저장된 AI 분석 요약
                    </div>
                    {meeting.aiSummary}
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
