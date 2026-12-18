import { useState } from 'react'
import {
  ShieldCheck,
  UserPlus,
  Trash2,
  KeyRound,
  CheckCircle2,
  AlertCircle,
  Copy,
  Check,
  Sparkles,
  Loader2,
  Database,
  RefreshCw,
  Layers,
} from 'lucide-react'
import {
  CROP_OPTIONS,
  MEMBER_POSITION_OPTIONS,
} from '../data/sampleData'
import { APP_MODULES, EXTENSION_BLUEPRINTS } from '../config/features'
import { PRIMARY_ADMIN_EMAIL } from '../firebase'

const EMPTY_MEMBER = {
  email: '',
  name: '',
  role: 'member',
  position: '석사과정',
  cropFocus: '콩',
}

export default function LabAdminTab({
  members,
  legacyCount,
  onSaveMember,
  onToggleMemberActive,
  onDeleteMember,
  onSeedAllSamples,
  onMigrateLegacyDocs,
}) {
  const [form, setForm] = useState(EMPTY_MEMBER)
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [apiStatus, setApiStatus] = useState(null)
  const [checkingApi, setCheckingApi] = useState(false)
  const [copiedId, setCopiedId] = useState('')
  const [seedingAll, setSeedingAll] = useState(false)
  const [migrating, setMigrating] = useState(false)

  const handleAddMember = async (e) => {
    e.preventDefault()
    const cleanEmail = form.email.trim().toLowerCase()
    if (!cleanEmail || !cleanEmail.includes('@')) {
      setFormError('연구원이 로그인할 정확한 Google 이메일 주소를 입력해 주세요.')
      return
    }
    if (!form.name.trim()) {
      setFormError('연구원 이름을 입력해 주세요.')
      return
    }

    try {
      setSubmitting(true)
      setFormError('')
      await onSaveMember({
        email: cleanEmail,
        name: form.name.trim(),
        role: form.role,
        position: form.position,
        cropFocus: form.cropFocus,
        active: true,
      })
      setForm(EMPTY_MEMBER)
    } catch (err) {
      setFormError(err?.message || '연구원 등록 중 오류가 발생했습니다.')
    } finally {
      setSubmitting(false)
    }
  }

  const handleCheckApiHealth = async () => {
    try {
      setCheckingApi(true)
      const res = await fetch('/api/ai-analyze')
      const data = await res.json()
      setApiStatus(data)
    } catch {
      setApiStatus({
        ok: false,
        configured: false,
        message:
          '로컬 개발 서버(localhost)에서는 서버리스 함수를 확인할 수 없습니다. Vercel 배포 주소에서 확인해 주세요.',
      })
    } finally {
      setCheckingApi(false)
    }
  }

  const handleCopyPrompt = async (bp) => {
    try {
      await navigator.clipboard.writeText(bp.prompt)
      setCopiedId(bp.id)
      setTimeout(() => setCopiedId(''), 2000)
    } catch {
      window.alert('복사에 실패했습니다. 텍스트를 직접 선택해 복사해 주세요.')
    }
  }

  const handleSeedAll = async () => {
    if (
      !window.confirm(
        '연구실 샘플 데이터(연구원·연구주제·업무·미팅기록)를 Firestore에 한 번에 등록할까요?'
      )
    ) {
      return
    }
    try {
      setSeedingAll(true)
      await onSeedAllSamples()
      window.alert('연구실 통합 샘플 데이터 등록이 완료되었습니다!')
    } catch (err) {
      window.alert(err?.message || '샘플 등록 중 오류가 발생했습니다.')
    } finally {
      setSeedingAll(false)
    }
  }

  const handleMigrate = async () => {
    try {
      setMigrating(true)
      const count = await onMigrateLegacyDocs()
      window.alert(`기존 자료 ${count}건에 공개 권한(visibility) 필드를 안전하게 보강했습니다!`)
    } catch (err) {
      window.alert(err?.message || '마이그레이션 중 오류가 발생했습니다.')
    } finally {
      setMigrating(false)
    }
  }

  return (
    <section className="space-y-6">
      {/* Admin Header */}
      <div className="rounded-2xl border border-forest-200 bg-white p-6 shadow-2xs sm:p-7">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-forest-800 px-3 py-1 text-xs font-semibold text-white">
              <ShieldCheck className="h-3.5 w-3.5" />
              교수 · 관리자 전용 제어판
            </span>
            <h2 className="mt-2 font-serif text-2xl font-bold text-stone-900">
              접근 권한 · API 키 보안 · 지속 확장 시스템
            </h2>
            <p className="mt-1 max-w-2xl text-sm leading-relaxed text-stone-600">
              미공개 연구자료를 열람할 대학원생 계정을 승인하고, Gemini API 키
              보안 상태와 교육 후 신규 기능 확장 가이드를 한곳에서 관리합니다.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {legacyCount > 0 && (
              <button
                type="button"
                onClick={handleMigrate}
                disabled={migrating}
                className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2 text-xs font-semibold text-amber-900 hover:bg-amber-100 disabled:opacity-60"
              >
                {migrating ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <RefreshCw className="h-3.5 w-3.5" />
                )}
                <span>기존 자료 권한 일괄 보강 ({legacyCount}건)</span>
              </button>
            )}
            <button
              type="button"
              onClick={handleSeedAll}
              disabled={seedingAll}
              className="inline-flex items-center gap-1.5 rounded-xl bg-forest-800 px-3.5 py-2 text-xs font-semibold text-white hover:bg-forest-900 disabled:opacity-60"
            >
              {seedingAll ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Database className="h-3.5 w-3.5" />
              )}
              <span>통합 샘플 데이터 한 번에 채우기</span>
            </button>
          </div>
        </div>
      </div>

      {/* Section 1: RBAC Lab Members Management */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <form
            onSubmit={handleAddMember}
            className="rounded-2xl border border-stone-200 bg-white p-6 shadow-2xs"
          >
            <div className="flex items-center gap-2 border-b border-stone-100 pb-3">
              <UserPlus className="h-4 w-4 text-forest-800" />
              <h3 className="text-base font-bold text-stone-900">
                연구원(대학원생) 접근 권한 등록
              </h3>
            </div>

            <p className="mt-3 text-xs leading-relaxed text-stone-500">
              여기에 Google 이메일을 등록하면, 해당 대학원생이 로그인하는 즉시
              <strong> [연구실 미공개]</strong> 자료·업무·미팅·AI 분석에 접근할
              수 있습니다.
            </p>

            <div className="mt-4 space-y-3.5">
              <div>
                <label className="mb-1 block text-xs font-semibold text-stone-700">
                  연구원 Google 이메일 *
                </label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="student@gmail.com"
                  className="w-full rounded-xl border border-stone-200 bg-stone-50/70 px-3.5 py-2 text-sm focus:border-forest-700 focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-stone-700">
                  이름 *
                </label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="예: 김서연"
                  className="w-full rounded-xl border border-stone-200 bg-stone-50/70 px-3.5 py-2 text-sm focus:border-forest-700 focus:bg-white focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-stone-700">
                    과정 / 직위
                  </label>
                  <select
                    value={form.position}
                    onChange={(e) =>
                      setForm({ ...form, position: e.target.value })
                    }
                    className="w-full rounded-xl border border-stone-200 bg-stone-50/70 px-3 py-2 text-sm focus:border-forest-700 focus:bg-white focus:outline-none"
                  >
                    {MEMBER_POSITION_OPTIONS.map((pos) => (
                      <option key={pos} value={pos}>
                        {pos}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-stone-700">
                    주력 연구 작물
                  </label>
                  <select
                    value={form.cropFocus}
                    onChange={(e) =>
                      setForm({ ...form, cropFocus: e.target.value })
                    }
                    className="w-full rounded-xl border border-stone-200 bg-stone-50/70 px-3 py-2 text-sm focus:border-forest-700 focus:bg-white focus:outline-none"
                  >
                    {CROP_OPTIONS.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-stone-700">
                  권한 등급
                </label>
                <select
                  value={form.role}
                  onChange={(e) => setForm({ ...form, role: e.target.value })}
                  className="w-full rounded-xl border border-stone-200 bg-stone-50/70 px-3 py-2 text-sm focus:border-forest-700 focus:bg-white focus:outline-none"
                >
                  <option value="member">
                    연구원 (미공개 연구실 자료 열람·작성 + AI 분석)
                  </option>
                  <option value="admin">
                    관리자 (교수 전용 대외비 + 권한 관리 포함 전체)
                  </option>
                </select>
              </div>

              {formError && (
                <p className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">
                  {formError}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-forest-800 px-4 py-2.5 text-sm font-semibold text-white hover:bg-forest-900 disabled:opacity-60"
              >
                {submitting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <UserPlus className="h-4 w-4" />
                )}
                <span>연구원 권한 등록·갱신</span>
              </button>
            </div>
          </form>
        </div>

        <div className="lg:col-span-7">
          <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-2xs">
            <div className="flex items-center justify-between border-b border-stone-100 pb-3">
              <h3 className="text-base font-bold text-stone-900">
                등록된 연구실 구성원 ({members.length}명)
              </h3>
              <span className="text-xs text-stone-400">
                졸업·퇴실 시 &apos;접근 중지&apos; 클릭만으로 즉시 차단
              </span>
            </div>

            {members.length === 0 ? (
              <p className="py-10 text-center text-sm text-stone-500">
                아직 등록된 연구원이 없습니다. 왼쪽에서 대학원생 이메일을
                등록해 주세요.
              </p>
            ) : (
              <div className="mt-4 space-y-2.5">
                {members.map((m) => {
                  const isPrimary =
                    m.email?.toLowerCase() === PRIMARY_ADMIN_EMAIL.toLowerCase()
                  return (
                    <div
                      key={m.email}
                      className={`flex flex-col justify-between gap-3 rounded-xl border p-3.5 sm:flex-row sm:items-center ${
                        m.active === false
                          ? 'border-stone-200 bg-stone-50 opacity-65'
                          : 'border-stone-200/90 bg-white'
                      }`}
                    >
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-bold text-stone-900">
                            {m.name}
                          </span>
                          <span className="rounded bg-stone-100 px-2 py-0.5 text-[11px] font-medium text-stone-600">
                            {m.position}
                          </span>
                          <span className="rounded bg-forest-50 px-2 py-0.5 text-[11px] font-semibold text-forest-800">
                            {m.cropFocus}
                          </span>
                          <span
                            className={`rounded px-2 py-0.5 text-[11px] font-semibold ${
                              m.role === 'admin'
                                ? 'bg-forest-800 text-white'
                                : 'bg-sky-50 text-sky-800'
                            }`}
                          >
                            {m.role === 'admin' ? '관리자' : '연구원'}
                          </span>
                        </div>
                        <p className="mt-0.5 text-xs text-stone-500">
                          {m.email}
                        </p>
                      </div>

                      {!isPrimary && (
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => onToggleMemberActive(m)}
                            className={`rounded-lg border px-2.5 py-1 text-xs font-semibold transition ${
                              m.active === false
                                ? 'border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                                : 'border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100'
                            }`}
                          >
                            {m.active === false ? '접근 재허용' : '접근 중지'}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              if (
                                window.confirm(
                                  `${m.name}(${m.email})의 권한을 완전히 삭제할까요?`
                                )
                              ) {
                                onDeleteMember(m.email)
                              }
                            }}
                            aria-label="연구원 삭제"
                            className="rounded-lg p-1.5 text-stone-400 hover:bg-red-50 hover:text-red-600"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Section 2: API Key Security Center */}
      <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-2xs">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-100 pb-4">
          <div className="flex items-center gap-2">
            <KeyRound className="h-4 w-4 text-forest-800" />
            <h3 className="text-base font-bold text-stone-900">
              API 키 보안 관리 &amp; 서버리스 연결 점검
            </h3>
          </div>
          <button
            type="button"
            onClick={handleCheckApiHealth}
            disabled={checkingApi}
            className="inline-flex items-center gap-1.5 rounded-lg border border-forest-200 bg-forest-50 px-3 py-1.5 text-xs font-semibold text-forest-800 hover:bg-forest-100"
          >
            {checkingApi ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <RefreshCw className="h-3.5 w-3.5" />
            )}
            <span>서버 API 키 상태 점검</span>
          </button>
        </div>

        {apiStatus && (
          <div
            className={`mt-4 flex items-center gap-2 rounded-xl border px-4 py-3 text-xs font-medium ${
              apiStatus.configured
                ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                : 'border-amber-200 bg-amber-50 text-amber-900'
            }`}
          >
            {apiStatus.configured ? (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" />
            ) : (
              <AlertCircle className="h-4 w-4 shrink-0 text-amber-700" />
            )}
            <span>{apiStatus.message}</span>
          </div>
        )}

        <div className="mt-4 grid gap-4 md:grid-cols-3">
          <div className="rounded-xl border border-stone-200 bg-stone-50/70 p-4 text-xs leading-relaxed">
            <div className="font-bold text-forest-800">
              1. 브라우저 노출 원천 차단
            </div>
            <p className="mt-1.5 text-stone-600">
              Gemini API 키는 <code className="rounded bg-white px-1">src/</code>
              코드나 GitHub에 절대 저장하지 않고, Vercel 서버리스 함수(
              <code className="rounded bg-white px-1">/api/ai-analyze</code>,{' '}
              <code className="rounded bg-white px-1">/api/ai-image</code> ·{' '}
              <strong>gemini-nano-banana-3</strong>)의 환경변수에만 보관합니다.
            </p>
          </div>

          <div className="rounded-xl border border-stone-200 bg-stone-50/70 p-4 text-xs leading-relaxed">
            <div className="font-bold text-forest-800">
              2. 승인된 연구원만 AI 호출 허용
            </div>
            <p className="mt-1.5 text-stone-600">
              AI 분석 요청 시 서버가 Firebase 로그인 토큰과{' '}
              <code className="rounded bg-white px-1">lab_members</code> 명단을
              직접 검증하므로 외부인이 API 할당량을 도용할 수 없습니다.
            </p>
          </div>

          <div className="rounded-xl border border-stone-200 bg-stone-50/70 p-4 text-xs leading-relaxed">
            <div className="font-bold text-forest-800">
              3. 분기별 키 교체(Rotation) 방법
            </div>
            <p className="mt-1.5 text-stone-600">
              Google AI Studio에서 새 키 발급 → Vercel{' '}
              <strong>Settings → Environment Variables</strong>의{' '}
              <code className="rounded bg-white px-1">GEMINI_API_KEY</code> 수정
              → Redeploy 클릭 (코드 수정 불필요!).
            </p>
          </div>
        </div>
      </div>

      {/* Section 3: Post-Training Continuous Evolution System */}
      <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-2xs">
        <div className="flex items-center gap-2 border-b border-stone-100 pb-4">
          <Layers className="h-4 w-4 text-forest-800" />
          <div>
            <h3 className="text-base font-bold text-stone-900">
              교육 후 지속 확장 시스템 (모듈 구조 &amp; AI 확장 프롬프트)
            </h3>
            <p className="text-xs text-stone-500">
              새 기능을 붙일 때마다 아래 프롬프트를 복사해 AI 코치에게 붙여넣으면
              기존 권한·보안 구조를 유지한 채 안전하게 확장됩니다.
            </p>
          </div>
        </div>

        {/* Registered Modules Overview */}
        <div className="mt-4 flex flex-wrap gap-2">
          {APP_MODULES.map((mod) => (
            <span
              key={mod.id}
              className="inline-flex items-center gap-1.5 rounded-lg border border-stone-200 bg-stone-50 px-3 py-1.5 text-xs font-medium text-stone-700"
            >
              <span>{mod.label}</span>
              <span className="rounded bg-white px-1.5 py-0.5 text-[10px] text-stone-400">
                {mod.minRole}
              </span>
            </span>
          ))}
        </div>

        {/* Copyable Extension Blueprints */}
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          {EXTENSION_BLUEPRINTS.map((bp) => {
            const isCopied = copiedId === bp.id
            return (
              <div
                key={bp.id}
                className="flex flex-col justify-between rounded-xl border border-stone-200 bg-stone-50/60 p-4"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="text-sm font-bold text-stone-900">
                      {bp.title}
                    </h4>
                    <span className="rounded-full bg-forest-100 px-2 py-0.5 text-[10px] font-semibold text-forest-800">
                      {bp.difficulty}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-stone-600">{bp.target}</p>
                  <p className="mt-2.5 rounded-lg border border-stone-200/80 bg-white p-2.5 text-[11px] leading-relaxed text-stone-500">
                    <Sparkles className="mr-1 inline h-3 w-3 text-forest-700" />
                    {bp.prompt}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => handleCopyPrompt(bp)}
                  className="mt-3 inline-flex items-center justify-center gap-1.5 rounded-lg border border-forest-200 bg-white px-3 py-1.5 text-xs font-semibold text-forest-800 transition hover:bg-forest-50"
                >
                  {isCopied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-700" />
                      <span>프롬프트 복사 완료!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>AI 확장 프롬프트 복사</span>
                    </>
                  )}
                </button>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
