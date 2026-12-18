import { useState } from 'react'
import {
  Image as ImageIcon,
  Sparkles,
  Download,
  Upload,
  X,
  Loader2,
  AlertTriangle,
  Lock,
  Layers,
} from 'lucide-react'
import { auth } from '../firebase'
import { SoybeanIcon, CornIcon, WheatIcon } from './CropMotifs'

const AGRONOMY_PRESETS = [
  {
    id: 'botanical-triad',
    title: '콩·옥수수·밀 식물학 도감 (투명 배경)',
    crop: '콩',
    aspectRatio: '1:1',
    background: 'transparent',
    prompt:
      'Clean scientific botanical illustration of a soybean pod with leaves (Glycine max), a golden corn cob with green husks (Zea mays), and a slender wheat ear (Triticum aestivum) arranged harmoniously. Fine academic herbarium line art with subtle deep green and warm wheat-gold watercolor wash, crisp white highlights, isolated on a clean transparent background, no text.',
  },
  {
    id: 'soybean-diagram',
    title: '콩 습해 스트레스 생리 모식도',
    crop: '콩',
    aspectRatio: '16:9',
    background: 'opaque',
    prompt:
      'Clean minimalist academic graphical abstract comparing healthy soybean plant roots with abundant nitrogen-fixing nodules on the left versus waterlogged heat-stressed soybean roots on the right, clean white laboratory background, refined forest green and warm earth tones, modern scientific journal illustration style, uncluttered layout, no messy text.',
  },
  {
    id: 'corn-drone',
    title: '드론 기반 옥수수 정밀농업 개념도',
    crop: '옥수수',
    aspectRatio: '16:9',
    background: 'opaque',
    prompt:
      'Modern scientific editorial illustration of an agricultural multispectral drone scanning an experimental corn field (Zea mays) from above, showing subtle translucent green-to-gold NDVI vegetation health mapping bands over neat crop rows, bright clean daylight, trustworthy agronomy university research aesthetic.',
  },
  {
    id: 'wheat-column',
    title: '국산 밀·토양 건강 칼럼 커버 일러스트',
    crop: '밀',
    aspectRatio: '4:3',
    background: 'opaque',
    prompt:
      'Warm minimalist magazine editorial illustration of golden Korean wheat spikes (Triticum aestivum) growing from rich healthy dark soil with subtle roots and beneficial soil ecosystem details below ground, calm white and deep botanical green color palette, high-resolution scholarly style.',
  },
]

export default function ImageStudioTab() {
  const [prompt, setPrompt] = useState(AGRONOMY_PRESETS[0].prompt)
  const [aspectRatio, setAspectRatio] = useState('1:1')
  const [imageSize, setImageSize] = useState('1K')
  const [background, setBackground] = useState('transparent')

  // Optional reference image for editing
  const [refPreview, setRefPreview] = useState('')
  const [refBase64, setRefBase64] = useState('')
  const [refMimeType, setRefMimeType] = useState('')

  const [generating, setGenerating] = useState(false)
  const [error, setError] = useState('')
  const [currentResult, setCurrentResult] = useState(null)
  const [history, setHistory] = useState([])

  const applyPreset = (preset) => {
    setPrompt(preset.prompt)
    setAspectRatio(preset.aspectRatio)
    setBackground(preset.background)
    setError('')
  }

  const handleFileChange = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > 4 * 1024 * 1024) {
      setError('참고 이미지는 4MB 이하 파일만 첨부할 수 있습니다.')
      return
    }
    const reader = new FileReader()
    reader.onload = () => {
      const dataUrl = String(reader.result || '')
      const match = dataUrl.match(/^data:(.+?);base64,(.+)$/)
      if (match) {
        setRefPreview(dataUrl)
        setRefMimeType(match[1])
        setRefBase64(match[2])
        setError('')
      }
    }
    reader.readAsDataURL(file)
  }

  const clearReferenceImage = () => {
    setRefPreview('')
    setRefBase64('')
    setRefMimeType('')
  }

  const handleGenerate = async (e) => {
    e.preventDefault()
    if (!prompt.trim()) {
      setError('생성하거나 편집할 이미지 설명을 입력해 주세요.')
      return
    }

    try {
      setGenerating(true)
      setError('')

      const currentUser = auth.currentUser
      if (!currentUser) {
        setError('승인된 연구실 계정으로 로그인한 뒤 이용해 주세요.')
        return
      }

      const idToken = await currentUser.getIdToken()
      const res = await fetch('/api/ai-image', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${idToken}`,
        },
        body: JSON.stringify({
          prompt: prompt.trim(),
          aspectRatio,
          imageSize,
          background,
          referenceImageBase64: refBase64 || undefined,
          referenceMimeType: refMimeType || undefined,
        }),
      })

      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        setError(
          data.error ||
            'Nano Banana 3 서버리스 API(/api/ai-image) 호출에 실패했습니다. Vercel 배포 주소와 GEMINI_API_KEY를 확인해 주세요.'
        )
        return
      }

      const item = {
        id: Date.now(),
        imageDataUrl: data.imageDataUrl,
        caption: data.caption || '',
        prompt: prompt.trim(),
        aspectRatio,
        imageSize,
        background,
        model: data.model || 'gemini-nano-banana-3',
      }
      setCurrentResult(item)
      setHistory((prev) => [item, ...prev].slice(0, 6))
    } catch {
      setError(
        '로컬 Vite 미리보기(localhost)에서는 Vercel 서버리스 함수(/api/ai-image)가 동작하지 않습니다. 배포된 Vercel 주소(https://...vercel.app)에서 실행해 주세요!'
      )
    } finally {
      setGenerating(false)
    }
  }

  const handleDownload = (item) => {
    if (!item?.imageDataUrl) return
    const link = document.createElement('a')
    link.href = item.imageDataUrl
    const ext = item.imageDataUrl.includes('image/jpeg') ? 'jpg' : 'png'
    link.download = `agronomy-nano-banana-3-${new Date()
      .toISOString()
      .slice(0, 10)}.${ext}`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  return (
    <section className="space-y-6">
      {/* Header Banner */}
      <div className="rounded-2xl border border-forest-200 bg-gradient-to-br from-white via-forest-50/40 to-wheat-50/60 p-6 shadow-2xs sm:p-7">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-forest-800 px-3 py-1 text-xs font-semibold text-white">
              <Sparkles className="h-3.5 w-3.5" />
              Powered by gemini-nano-banana-3
            </span>
            <h2 className="mt-2.5 font-serif text-2xl font-bold text-stone-900">
              AI 연구 시각화·도해 스튜디오 (Nano Banana 3)
            </h2>
            <p className="mt-1 max-w-2xl text-sm leading-relaxed text-stone-600">
              논문 Graphical Abstract, 강의 슬라이드용 <strong>투명 배경</strong>{' '}
              작물 도감, 대중 칼럼 일러스트를{' '}
              <code className="rounded bg-white px-1.5 py-0.5 text-xs font-semibold text-forest-800">
                gemini-nano-banana-3
              </code>
              로 바로 생성·편집하고 PNG로 저장할 수 있습니다.
            </p>
          </div>

          <span className="inline-flex items-center gap-1 self-start rounded-xl border border-forest-200 bg-white px-3 py-1.5 text-[11px] font-semibold text-forest-800">
            <Lock className="h-3 w-3" />
            서버리스 보안 호출 · 무료 Storage 불필요
          </span>
        </div>

        {/* Agronomy Presets */}
        <div className="mt-5 border-t border-forest-200/50 pt-4">
          <div className="mb-2.5 text-xs font-semibold text-stone-600">
            콩·옥수수·밀 연구실 원클릭 추천 프롬프트
          </div>
          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
            {AGRONOMY_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => applyPreset(preset)}
                className="flex flex-col items-start rounded-xl border border-stone-200 bg-white p-3 text-left transition hover:border-forest-700 hover:bg-forest-50/40"
              >
                <div className="flex items-center gap-1.5 text-xs font-bold text-stone-900">
                  {preset.crop === '콩' && (
                    <SoybeanIcon className="h-4 w-4 text-forest-700" />
                  )}
                  {preset.crop === '옥수수' && (
                    <CornIcon className="h-4 w-4 text-wheat-600" />
                  )}
                  {preset.crop === '밀' && (
                    <WheatIcon className="h-4 w-4 text-wheat-600" />
                  )}
                  <span>{preset.title}</span>
                </div>
                <span className="mt-1 text-[11px] text-stone-400">
                  {preset.aspectRatio} ·{' '}
                  {preset.background === 'transparent'
                    ? '투명 배경 PNG'
                    : '일반 배경'}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Split Workspace */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Controls */}
        <form
          onSubmit={handleGenerate}
          className="space-y-4 rounded-2xl border border-stone-200 bg-white p-6 shadow-2xs lg:col-span-5"
        >
          <div>
            <label
              htmlFor="nb3-prompt"
              className="mb-1.5 block text-xs font-bold text-stone-700"
            >
              이미지 생성 / 편집 설명 (한글·영문 모두 가능) *
            </label>
            <textarea
              id="nb3-prompt"
              rows={5}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="예: 고온 스트레스 환경에서 콩의 뿌리혹과 광합성 변화를 비교하는 깔끔한 학술 논문 모식도"
              className="w-full resize-y rounded-xl border border-stone-200 bg-stone-50/70 px-3.5 py-2.5 text-sm leading-relaxed focus:border-forest-700 focus:bg-white focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            <div>
              <label className="mb-1 block text-xs font-semibold text-stone-700">
                화면 비율
              </label>
              <select
                value={aspectRatio}
                onChange={(e) => setAspectRatio(e.target.value)}
                className="w-full rounded-xl border border-stone-200 bg-stone-50/70 px-2.5 py-2 text-xs font-semibold focus:border-forest-700 focus:bg-white focus:outline-none"
              >
                <option value="16:9">16:9 (발표/배너)</option>
                <option value="1:1">1:1 (정사각형)</option>
                <option value="4:3">4:3 (슬라이드)</option>
                <option value="3:4">3:4 (포스터)</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-stone-700">
                해상도
              </label>
              <select
                value={imageSize}
                onChange={(e) => setImageSize(e.target.value)}
                className="w-full rounded-xl border border-stone-200 bg-stone-50/70 px-2.5 py-2 text-xs font-semibold focus:border-forest-700 focus:bg-white focus:outline-none"
              >
                <option value="1K">1K (빠른 생성)</option>
                <option value="2K">2K (고화질)</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-stone-700">
                배경 모드
              </label>
              <select
                value={background}
                onChange={(e) => setBackground(e.target.value)}
                className="w-full rounded-xl border border-stone-200 bg-stone-50/70 px-2.5 py-2 text-xs font-semibold focus:border-forest-700 focus:bg-white focus:outline-none"
              >
                <option value="auto">자동</option>
                <option value="opaque">일반 배경</option>
                <option value="transparent">투명 배경 (PNG)</option>
              </select>
            </div>
          </div>

          {/* Optional Reference Image for Editing */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-stone-700">
              참고 이미지 첨부 (선택 · 기존 사진/스케치 편집용)
            </label>
            {refPreview ? (
              <div className="relative flex items-center gap-3 rounded-xl border border-forest-200 bg-forest-50/40 p-2.5">
                <img
                  src={refPreview}
                  alt="첨부된 참고 이미지"
                  className="h-14 w-14 rounded-lg object-cover"
                />
                <div className="min-w-0 flex-1 text-xs text-stone-600">
                  <div className="font-semibold text-forest-800">
                    참고 이미지 첨부됨
                  </div>
                  <div className="text-[11px] text-stone-500">
                    Nano Banana 3가 이 이미지를 바탕으로 편집합니다.
                  </div>
                </div>
                <button
                  type="button"
                  onClick={clearReferenceImage}
                  className="rounded-lg p-1 text-stone-400 hover:bg-white hover:text-stone-700"
                  aria-label="참고 이미지 제거"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-stone-300 bg-stone-50/60 px-4 py-3 text-xs font-medium text-stone-600 transition hover:border-forest-600 hover:bg-forest-50/40">
                <Upload className="h-4 w-4 text-forest-700" />
                <span>포장 사진이나 스케치 이미지 첨부 (4MB 이하)</span>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>
            )}
          </div>

          {error && (
            <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-relaxed text-amber-900">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={generating}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-forest-800 px-4 py-3 text-sm font-semibold text-white shadow-xs transition hover:bg-forest-900 disabled:opacity-60"
          >
            {generating ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Nano Banana 3 이미지 생성 중...</span>
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                <span>Nano Banana 3로 이미지 생성</span>
              </>
            )}
          </button>
        </form>

        {/* Right: Preview Canvas + Session Gallery */}
        <div className="space-y-4 lg:col-span-7">
          <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-2xs sm:p-6">
            <div className="flex items-center justify-between border-b border-stone-100 pb-3">
              <div className="flex items-center gap-2 text-sm font-bold text-stone-900">
                <ImageIcon className="h-4 w-4 text-forest-800" />
                <span>생성 결과 미리보기</span>
              </div>
              {currentResult && (
                <button
                  type="button"
                  onClick={() => handleDownload(currentResult)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-forest-800 px-3 py-1.5 text-xs font-semibold text-white hover:bg-forest-900"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>PNG 다운로드</span>
                </button>
              )}
            </div>

            {generating ? (
              <div className="flex flex-col items-center justify-center py-24 text-center">
                <Loader2 className="h-8 w-8 animate-spin text-forest-700" />
                <p className="mt-3 text-sm font-semibold text-stone-700">
                  gemini-nano-banana-3가 이미지를 그리고 있습니다...
                </p>
                <p className="mt-1 text-xs text-stone-400">
                  해상도에 따라 보통 5~15초 정도 걸립니다.
                </p>
              </div>
            ) : currentResult ? (
              <div className="mt-4 space-y-3">
                <div
                  className="flex items-center justify-center overflow-hidden rounded-xl border border-stone-200 p-3"
                  style={
                    currentResult.background === 'transparent'
                      ? {
                          backgroundImage:
                            'linear-gradient(45deg, #f3f4f6 25%, transparent 25%), linear-gradient(-45deg, #f3f4f6 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #f3f4f6 75%), linear-gradient(-45deg, transparent 75%, #f3f4f6 75%)',
                          backgroundSize: '20px 20px',
                          backgroundPosition: '0 0, 0 10px, 10px -10px, -10px 0px',
                        }
                      : { backgroundColor: '#fafaf9' }
                  }
                >
                  <img
                    src={currentResult.imageDataUrl}
                    alt="Nano Banana 3 생성 이미지"
                    className="max-h-[420px] w-auto rounded-lg object-contain shadow-xs"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-stone-500">
                  <span className="inline-flex items-center gap-1 font-medium text-forest-800">
                    <Layers className="h-3.5 w-3.5" />
                    모델: {currentResult.model} · {currentResult.aspectRatio} ·{' '}
                    {currentResult.imageSize}
                  </span>
                  {currentResult.background === 'transparent' && (
                    <span className="rounded bg-forest-50 px-2 py-0.5 text-[11px] font-semibold text-forest-800">
                      네이티브 투명 배경(RGBA PNG)
                    </span>
                  )}
                </div>

                {currentResult.caption && (
                  <p className="rounded-xl bg-stone-50 p-3 text-xs leading-relaxed text-stone-600">
                    {currentResult.caption}
                  </p>
                )}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-24 text-center">
                <div className="flex items-center gap-2 opacity-60">
                  <SoybeanIcon className="h-8 w-8 text-forest-700" />
                  <CornIcon className="h-8 w-8 text-wheat-600" />
                  <WheatIcon className="h-8 w-8 text-wheat-600" />
                </div>
                <p className="mt-4 text-sm font-semibold text-stone-700">
                  왼쪽에서 프리셋을 선택하거나 프롬프트를 입력해 보세요
                </p>
                <p className="mt-1 max-w-sm text-xs text-stone-500">
                  생성된 고화질 이미지는 발표 자료, 논문 모식도, 강의 슬라이드에
                  바로 다운로드해 활용하실 수 있습니다.
                </p>
              </div>
            )}
          </div>

          {/* Recent Session History */}
          {history.length > 1 && (
            <div className="rounded-2xl border border-stone-200 bg-white p-4 shadow-2xs">
              <div className="mb-2.5 text-xs font-bold text-stone-600">
                방금 생성한 이미지 ({history.length})
              </div>
              <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-6">
                {history.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setCurrentResult(item)}
                    className={`overflow-hidden rounded-lg border-2 transition ${
                      currentResult?.id === item.id
                        ? 'border-forest-800'
                        : 'border-stone-200 hover:border-forest-600/50'
                    }`}
                  >
                    <img
                      src={item.imageDataUrl}
                      alt="이전 생성 이미지"
                      className="aspect-square w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
