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
  FileCode2,
} from 'lucide-react'
import { auth } from '../firebase'
import { SoybeanIcon, CornIcon, WheatIcon } from './CropMotifs'

const AGRONOMY_PRESETS = [
  {
    id: 'soybean-diagram',
    title: '콩 습해 스트레스 생리 모식도',
    crop: '콩',
    aspectRatio: '16:9',
    background: 'opaque',
    prompt:
      '논문 발표용 학술 모식도: 왼쪽에는 정상 재배 환경의 건강한 콩(Glycine max) 식물체(풍부한 뿌리혹, 높은 광합성 효율 Fv/Fm, 정상 꼬투리 결실)를, 오른쪽에는 과습·고온 스트레스 환경의 콩(뿌리혹 활성 저하, 잎 황화, 수량 감소)을 깔끔하게 대비해 보여주고, 중앙에 핵심 생리 변화 화살표와 한글 라벨을 배치해 주세요.',
  },
  {
    id: 'corn-drone',
    title: '드론 옥수수 질소 진단 워크플로우',
    crop: '옥수수',
    aspectRatio: '16:9',
    background: 'opaque',
    prompt:
      '정밀농업 연구 모식도: 옥수수(Zea mays) 포장에서 1) 다분광 드론 촬영 → 2) NDVI·NDRE 식생지수 추출 → 3) 엽록소(SPAD) 실측 매칭 → 4) 적정 질소 추비 처방으로 이어지는 4단계 연구 워크플로우 다이어그램을 깔끔한 화이트·딥그린·골드 톤으로 그려 주세요.',
  },
  {
    id: 'wheat-quality',
    title: '국산 밀 등숙기 고온·품질 비교 도해',
    crop: '밀',
    aspectRatio: '4:3',
    background: 'opaque',
    prompt:
      '국산 밀(Triticum aestivum) 등숙기 적정 온도 조건과 고온·건조 스트레스 조건에서 이삭 발달, 천립중, 종실 단백질 함량 및 글루텐 제분 적성 차이를 한눈에 보여주는 학술 세미나용 인포그래픽 모식도를 만들어 주세요.',
  },
  {
    id: 'botanical-triad',
    title: '콩·옥수수·밀 보태니컬 도감 (투명 배경)',
    crop: '콩',
    aspectRatio: '1:1',
    background: 'transparent',
    prompt:
      '강의 슬라이드 표지용 투명 배경 보태니컬 벡터 일러스트: 콩 꼬투리와 잎(Glycine max), 껍질에 싸인 옥수수 이삭(Zea mays), 까끄라기가 살아있는 황금빛 밀 이삭(Triticum aestivum) 세 작물을 우아한 식물학 도감 선화와 은은한 딥그린·밀빛 골드 채색으로 조화롭게 배치해 주세요.',
  },
]

export default function ImageStudioTab() {
  const [engine, setEngine] = useState('free_svg')
  const [prompt, setPrompt] = useState(AGRONOMY_PRESETS[0].prompt)
  const [aspectRatio, setAspectRatio] = useState('16:9')
  const [imageSize, setImageSize] = useState('1K')
  const [background, setBackground] = useState('opaque')

  // Optional reference image (only used in Nano Banana 3 paid mode)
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
      setError('생성할 연구 도해나 일러스트 설명을 입력해 주세요.')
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
          engine,
          prompt: prompt.trim(),
          aspectRatio,
          imageSize,
          background,
          referenceImageBase64:
            engine === 'nano_banana_3' && refBase64 ? refBase64 : undefined,
          referenceMimeType:
            engine === 'nano_banana_3' && refMimeType ? refMimeType : undefined,
        }),
      })

      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        setError(
          data.error ||
            'AI 시각화 서버리스 API(/api/ai-image) 호출에 실패했습니다. Vercel 배포 주소와 GEMINI_API_KEY를 확인해 주세요.'
        )
        return
      }

      const item = {
        id: Date.now(),
        engine: data.engine || engine,
        imageDataUrl: data.imageDataUrl,
        svgCode: data.svgCode || '',
        caption: data.caption || '',
        prompt: prompt.trim(),
        aspectRatio,
        imageSize,
        background,
        model: data.model || 'gemini-2.5-flash',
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

  const handleDownloadSvg = (item) => {
    if (!item?.svgCode) return
    const blob = new Blob([item.svgCode], {
      type: 'image/svg+xml;charset=utf-8',
    })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `agronomy-diagram-${new Date().toISOString().slice(0, 10)}.svg`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }

  const handleDownloadPng = (item) => {
    if (!item?.imageDataUrl) return

    // If already raster PNG/JPEG (Nano Banana 3), download directly
    if (!item.imageDataUrl.startsWith('data:image/svg+xml')) {
      const link = document.createElement('a')
      link.href = item.imageDataUrl
      link.download = `agronomy-visual-${new Date().toISOString().slice(0, 10)}.png`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      return
    }

    // Convert SVG to crisp 2x high-resolution PNG via offscreen Canvas
    const img = new window.Image()
    img.onload = () => {
      const scale = 2
      const canvas = document.createElement('canvas')
      canvas.width = (img.naturalWidth || 960) * scale
      canvas.height = (img.naturalHeight || 540) * scale
      const ctx = canvas.getContext('2d')
      if (!ctx) return
      if (item.background !== 'transparent') {
        ctx.fillStyle = '#ffffff'
        ctx.fillRect(0, 0, canvas.width, canvas.height)
      }
      ctx.scale(scale, scale)
      ctx.drawImage(img, 0, 0)
      const pngUrl = canvas.toDataURL('image/png')
      const link = document.createElement('a')
      link.href = pngUrl
      link.download = `agronomy-diagram-2x-${new Date().toISOString().slice(0, 10)}.png`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
    }
    img.src = item.imageDataUrl
  }

  return (
    <section className="space-y-6">
      {/* Header Banner */}
      <div className="rounded-2xl border border-forest-200 bg-gradient-to-br from-white via-forest-50/40 to-wheat-50/60 p-6 shadow-2xs sm:p-7">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-forest-800 px-3 py-1 text-xs font-semibold text-white">
              <Sparkles className="h-3.5 w-3.5" />
              무료 학술 SVG 도해 · Nano Banana 3 지원
            </span>
            <h2 className="mt-2.5 font-serif text-2xl font-bold text-stone-900">
              AI 연구 시각화·도해 스튜디오
            </h2>
            <p className="mt-1 max-w-2xl text-sm leading-relaxed text-stone-600">
              결제 카드 없이 <strong>무료 티어(최신 Gemini Flash)</strong>로
              확대해도 깨지지 않는 학술 모식도·보태니컬 도감을 생성하고{' '}
              <strong>SVG · 2배 고화질 PNG</strong>로 바로 저장할 수 있습니다.
            </p>
          </div>

          <span className="inline-flex items-center gap-1 self-start rounded-xl border border-forest-200 bg-white px-3 py-1.5 text-[11px] font-semibold text-forest-800">
            <Lock className="h-3 w-3" />
            서버리스 보안 호출 · 100% 무료 모드 기본
          </span>
        </div>

        {/* Engine Switcher */}
        <div className="mt-5 grid gap-2.5 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => {
              setEngine('free_svg')
              setError('')
            }}
            className={`rounded-xl border p-3.5 text-left transition ${
              engine === 'free_svg'
                ? 'border-forest-800 bg-forest-800 text-white shadow-xs'
                : 'border-stone-200 bg-white text-stone-800 hover:border-forest-600/40'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-bold">
                무료 학술 SVG 도해 (추천 · 무료)
              </span>
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                  engine === 'free_svg'
                    ? 'bg-white/20 text-white'
                    : 'bg-emerald-100 text-emerald-800'
                }`}
              >
                Free Tier
              </span>
            </div>
            <p
              className={`mt-1 text-xs ${
                engine === 'free_svg' ? 'text-white/80' : 'text-stone-500'
              }`}
            >
              최신 Gemini Flash 자동 연결 · 논문 모식도, 흐름도, 투명 배경 벡터
              도감 생성 (SVG + 고화질 PNG 저장)
            </p>
          </button>

          <button
            type="button"
            onClick={() => {
              setEngine('nano_banana_3')
              setError('')
            }}
            className={`rounded-xl border p-3.5 text-left transition ${
              engine === 'nano_banana_3'
                ? 'border-forest-800 bg-forest-800 text-white shadow-xs'
                : 'border-stone-200 bg-white text-stone-800 hover:border-forest-600/40'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-bold">
                Nano Banana 3 (포토·실사 고화질)
              </span>
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                  engine === 'nano_banana_3'
                    ? 'bg-white/20 text-white'
                    : 'bg-amber-100 text-amber-800'
                }`}
              >
                결제 연결 시
              </span>
            </div>
            <p
              className={`mt-1 text-xs ${
                engine === 'nano_banana_3' ? 'text-white/80' : 'text-stone-500'
              }`}
            >
              gemini-nano-banana-3 · AI Studio 결제(Tier 1) 연결 후 사진 편집 및
              고화질 일러스트 생성
            </p>
          </button>
        </div>

        {/* Agronomy Presets */}
        <div className="mt-5 border-t border-forest-200/50 pt-4">
          <div className="mb-2.5 text-xs font-semibold text-stone-600">
            콩·옥수수·밀 연구실 원클릭 추천 프리셋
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
                  {preset.background === 'transparent' ? '투명 배경' : '일반 배경'}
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
              htmlFor="visual-prompt"
              className="mb-1.5 block text-xs font-bold text-stone-700"
            >
              생성할 연구 도해 / 일러스트 설명 *
            </label>
            <textarea
              id="visual-prompt"
              rows={5}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="예: 고온 스트레스 환경에서 콩의 뿌리혹과 광합성 변화를 비교하는 깔끔한 학술 논문 모식도"
              className="w-full resize-y rounded-xl border border-stone-200 bg-stone-50/70 px-3.5 py-2.5 text-sm leading-relaxed focus:border-forest-700 focus:bg-white focus:outline-none"
            />
          </div>

          <div
            className={`grid gap-2.5 ${
              engine === 'nano_banana_3' ? 'grid-cols-3' : 'grid-cols-2'
            }`}
          >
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

            {engine === 'nano_banana_3' && (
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
            )}

            <div>
              <label className="mb-1 block text-xs font-semibold text-stone-700">
                배경 모드
              </label>
              <select
                value={background}
                onChange={(e) => setBackground(e.target.value)}
                className="w-full rounded-xl border border-stone-200 bg-stone-50/70 px-2.5 py-2 text-xs font-semibold focus:border-forest-700 focus:bg-white focus:outline-none"
              >
                <option value="opaque">깔끔한 학술 배경</option>
                <option value="transparent">투명 배경</option>
              </select>
            </div>
          </div>

          {engine === 'nano_banana_3' && (
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-stone-700">
                참고 이미지 첨부 (선택 · Nano Banana 3 편집용)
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
                  </div>
                  <button
                    type="button"
                    onClick={clearReferenceImage}
                    className="rounded-lg p-1 text-stone-400 hover:bg-white"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-stone-300 bg-stone-50/60 px-4 py-3 text-xs font-medium text-stone-600 hover:border-forest-600">
                  <Upload className="h-4 w-4 text-forest-700" />
                  <span>사진·스케치 첨부 (4MB 이하)</span>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </label>
              )}
            </div>
          )}

          {error && (
            <div className="space-y-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-relaxed text-amber-900">
              <div className="flex items-start gap-2">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
                <span>{error}</span>
              </div>
              {engine === 'nano_banana_3' && (
                <button
                  type="button"
                  onClick={() => {
                    setEngine('free_svg')
                    setError('')
                  }}
                  className="rounded-lg bg-forest-800 px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-forest-900"
                >
                  무료 학술 SVG 도해 모드로 전환하기
                </button>
              )}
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
                <span>
                  {engine === 'free_svg'
                    ? '무료 학술 도해(SVG) 생성 중...'
                    : 'Nano Banana 3 이미지 생성 중...'}
                </span>
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                <span>
                  {engine === 'free_svg'
                    ? '무료 학술 도해 생성하기'
                    : 'Nano Banana 3로 이미지 생성'}
                </span>
              </>
            )}
          </button>
        </form>

        {/* Right: Preview Canvas + Session Gallery */}
        <div className="space-y-4 lg:col-span-7">
          <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-2xs sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-100 pb-3">
              <div className="flex items-center gap-2 text-sm font-bold text-stone-900">
                <ImageIcon className="h-4 w-4 text-forest-800" />
                <span>생성 결과 미리보기</span>
              </div>

              {currentResult && (
                <div className="flex items-center gap-2">
                  {currentResult.svgCode && (
                    <button
                      type="button"
                      onClick={() => handleDownloadSvg(currentResult)}
                      className="inline-flex items-center gap-1 rounded-lg border border-forest-200 bg-forest-50 px-3 py-1.5 text-xs font-semibold text-forest-800 hover:bg-forest-100"
                    >
                      <FileCode2 className="h-3.5 w-3.5" />
                      <span>SVG 다운로드</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handleDownloadPng(currentResult)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-forest-800 px-3 py-1.5 text-xs font-semibold text-white hover:bg-forest-900"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>고화질 PNG 저장</span>
                  </button>
                </div>
              )}
            </div>

            {generating ? (
              <div className="flex flex-col items-center justify-center py-24 text-center">
                <Loader2 className="h-8 w-8 animate-spin text-forest-700" />
                <p className="mt-3 text-sm font-semibold text-stone-700">
                  AI가 연구실 맞춤 학술 도해를 그리고 있습니다...
                </p>
                <p className="mt-1 text-xs text-stone-400">
                  보통 5~12초 정도 소요됩니다.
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
                    alt="AI 생성 학술 도해"
                    className="max-h-[440px] w-full rounded-lg object-contain"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-stone-500">
                  <span className="inline-flex items-center gap-1 font-medium text-forest-800">
                    <Layers className="h-3.5 w-3.5" />
                    모델: {currentResult.model} · {currentResult.aspectRatio}
                  </span>
                  {currentResult.background === 'transparent' && (
                    <span className="rounded bg-forest-50 px-2 py-0.5 text-[11px] font-semibold text-forest-800">
                      투명 배경 지원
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
                  위의 콩·옥수수·밀 프리셋을 클릭하고 [무료 학술 도해 생성하기]를
                  눌러 보세요!
                </p>
                <p className="mt-1 max-w-sm text-xs text-stone-500">
                  결제 카드 없이 무료 티어로 생성되며, 파워포인트·논문용 SVG와
                  2배 고화질 PNG로 바로 저장할 수 있습니다.
                </p>
              </div>
            )}
          </div>

          {/* Recent Session History */}
          {history.length > 1 && (
            <div className="rounded-2xl border border-stone-200 bg-white p-4 shadow-2xs">
              <div className="mb-2.5 text-xs font-bold text-stone-600">
                방금 생성한 도해 ({history.length})
              </div>
              <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-6">
                {history.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setCurrentResult(item)}
                    className={`overflow-hidden rounded-lg border-2 bg-stone-50 transition ${
                      currentResult?.id === item.id
                        ? 'border-forest-800'
                        : 'border-stone-200 hover:border-forest-600/50'
                    }`}
                  >
                    <img
                      src={item.imageDataUrl}
                      alt="이전 생성 도해"
                      className="aspect-square w-full object-contain p-1"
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
