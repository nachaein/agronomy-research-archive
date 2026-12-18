// Vercel Serverless Function: /api/ai-image
// Supports:
//   1) engine = 'free_svg' (DEFAULT, 100% Free Tier via gemini-2.5-flash)
//      Generates clean, publication-ready academic SVG diagrams & botanical illustrations
//   2) engine = 'nano_banana_3' (Optional, requires paid Tier 1 billing on Google AI Studio)
//      Calls gemini-nano-banana-3 for raster image generation & editing

const FIREBASE_PROJECT_ID = 'agronomy-project-3fcb6'
const FIREBASE_API_KEY = 'AIzaSyAKnyrZfaoIpDTJl461WXKHrZ1HZCYX3B8'
const PRIMARY_ADMIN_EMAIL = 'jasmonicacid@gmail.com'
const FREE_SVG_FALLBACK_MODELS = [
  'gemini-flash-latest',
  'gemini-3.5-flash-lite',
  'gemini-3.8-flash',
]
const NANO_BANANA_MODEL = 'gemini-nano-banana-3'

async function discoverLiveFlashModel(apiKey) {
  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(
        apiKey
      )}`
    )
    if (!res.ok) return null
    const data = await res.json()
    const models = data?.models || []
    const flashCandidate = models.find(
      (m) =>
        Array.isArray(m.supportedGenerationMethods) &&
        m.supportedGenerationMethods.includes('generateContent') &&
        /gemini/i.test(m.name || '') &&
        /flash/i.test(m.name || '') &&
        !/image|tts|audio|live|thinking/i.test(m.name || '')
    )
    return flashCandidate ? flashCandidate.name.replace(/^models\//, '') : null
  } catch {
    return null
  }
}

async function callFreeFlashWithFallback(apiKey, payload) {
  let lastStatus = 502
  let lastErr = ''

  for (const model of FREE_SVG_FALLBACK_MODELS) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(
      apiKey
    )}`
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
    if (res.ok) {
      return { ok: true, model, data: await res.json() }
    }
    lastStatus = res.status
    lastErr = await res.text()
    if (res.status !== 404) {
      return { ok: false, status: lastStatus, errorText: lastErr }
    }
  }

  const discovered = await discoverLiveFlashModel(apiKey)
  if (discovered && !FREE_SVG_FALLBACK_MODELS.includes(discovered)) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${discovered}:generateContent?key=${encodeURIComponent(
      apiKey
    )}`
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
    if (res.ok) {
      return { ok: true, model: discovered, data: await res.json() }
    }
    lastStatus = res.status
    lastErr = await res.text()
  }

  return { ok: false, status: lastStatus, errorText: lastErr }
}

const ASPECT_DIMENSIONS = {
  '16:9': { width: 960, height: 540 },
  '1:1': { width: 720, height: 720 },
  '4:3': { width: 800, height: 600 },
  '3:4': { width: 600, height: 800 },
}

const ALLOWED_IMAGE_SIZES = new Set(['1K', '2K'])
const ALLOWED_BACKGROUNDS = new Set(['auto', 'opaque', 'transparent'])

async function verifyFirebaseUser(idToken) {
  const res = await fetch(
    `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${FIREBASE_API_KEY}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ idToken }),
    }
  )

  if (!res.ok) return null
  const data = await res.json()
  const user = data?.users?.[0]
  if (!user || !user.email || !user.emailVerified) return null

  return {
    email: user.email.toLowerCase(),
  }
}

async function checkIsAuthorizedLabMember(email, idToken) {
  if (email === PRIMARY_ADMIN_EMAIL) return true

  const docUrl = `https://firestore.googleapis.com/v1/projects/${FIREBASE_PROJECT_ID}/databases/(default)/documents/lab_members/${encodeURIComponent(
    email
  )}`

  const res = await fetch(docUrl, {
    headers: { Authorization: `Bearer ${idToken}` },
  })
  if (!res.ok) return false

  const docData = await res.json()
  const fields = docData?.fields
  const isActive = fields?.active?.booleanValue === true
  const role = fields?.role?.stringValue || 'visitor'
  return isActive && (role === 'admin' || role === 'member')
}

function sanitizeSvg(rawSvg) {
  if (!rawSvg) return ''
  // Extract <svg ...>...</svg> block cleanly
  const match = rawSvg.match(/<svg[\s\S]*?<\/svg>/i)
  if (!match) return ''
  let svg = match[0]

  // Strip potentially unsafe elements & attributes
  svg = svg
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<foreignObject[\s\S]*?<\/foreignObject>/gi, '')
    .replace(/<iframe[\s\S]*?<\/iframe>/gi, '')
    .replace(/\son[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/javascript:/gi, '')

  // Ensure xmlns is present so browsers render it in <img> and Canvas cleanly
  if (!/xmlns\s*=/i.test(svg)) {
    svg = svg.replace(/<svg/i, '<svg xmlns="http://www.w3.org/2000/svg"')
  }
  return svg.trim()
}

async function generateFreeSvgDiagram({ apiKey, prompt, aspectRatio, background }) {
  const { width, height } = ASPECT_DIMENSIONS[aspectRatio] || ASPECT_DIMENSIONS['16:9']
  const isTransparent = background === 'transparent'

  const svgPrompt = `You are an expert scientific illustrator and agronomy graphic designer specializing in soybean (콩, Glycine max), corn (옥수수, Zea mays), and wheat (밀, Triticum aestivum) research figures, graphical abstracts, and botanical diagrams.

Create a clean, publication-grade, visually impressive standalone SVG illustration for the user's request below.

[USER REQUEST]
${prompt}

[STRICT TECHNICAL & DESIGN RULES]
1. Output ONLY raw valid SVG code starting with <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}"> and ending with </svg>. Do NOT wrap in markdown code fences or add extra commentary.
2. Background: ${
    isTransparent
      ? 'TRANSPARENT background! Do NOT draw a full-canvas opaque background rectangle.'
      : 'Clean soft white/alabaster academic background (#FFFFFF or #F8FAF8) with subtle rounded card panels if helpful.'
  }
3. Color palette: Deep botanical forest green (#1B4332, #2B6349, #52B788, #EBF4EE), warm wheat/corn gold (#B67E1E, #D9A74A, #FDF6E4), rich soil brown (#6B4F35), slate ink (#1C2420, #4B5563), and crisp accent blue/amber where scientifically meaningful.
4. Typography & Layout:
   - Use font-family="'Noto Sans KR', 'Malgun Gothic', sans-serif".
   - Keep text concise, legible, well-spaced, and NEVER overlapping shapes or overflowing the viewBox edges (keep at least 36px padding on all sides).
   - Use Korean labels naturally when the prompt is in Korean (or scientific Latin names in italics where appropriate).
5. Visual richness:
   - Draw recognizable, graceful vector shapes for crops (soybean pods & root nodules, corn cobs & stalks, wheat ears & grains), lab equipment, arrows (<defs><marker>), clean flow boxes, subtle gradients (<linearGradient>), and clear visual hierarchy.
   - Never include <script>, event handlers, external image URLs, or <foreignObject>.`

  const geminiOutcome = await callFreeFlashWithFallback(apiKey, {
    contents: [{ role: 'user', parts: [{ text: svgPrompt }] }],
    generationConfig: {
      temperature: 0.45,
      maxOutputTokens: 8192,
    },
  })

  if (!geminiOutcome.ok) {
    console.error('Free SVG Gemini error:', geminiOutcome.status, geminiOutcome.errorText)
    return {
      ok: false,
      status: geminiOutcome.status === 429 ? 429 : 502,
      error: `무료 SVG 도해 생성 호출에 실패했습니다 (HTTP ${geminiOutcome.status}). 잠시 후 다시 시도해 주세요.`,
    }
  }

  const data = geminiOutcome.data
  const rawText =
    data?.candidates?.[0]?.content?.parts
      ?.map((p) => p.text || '')
      .join('\n') || ''

  const cleanSvg = sanitizeSvg(rawText)
  if (!cleanSvg) {
    return {
      ok: false,
      status: 502,
      error:
        'AI가 올바른 SVG 도해를 완성하지 못했습니다. 설명을 조금 더 간단히 적고 다시 시도해 주세요.',
    }
  }

  const base64Svg = Buffer.from(cleanSvg, 'utf-8').toString('base64')
  return {
    ok: true,
    model: `${geminiOutcome.model} (무료 학술 SVG)`,
    mimeType: 'image/svg+xml',
    imageDataUrl: `data:image/svg+xml;base64,${base64Svg}`,
    svgCode: cleanSvg,
    caption: `무료 티어 ${geminiOutcome.model}로 생성된 고해상도 벡터(SVG) 학술 도해입니다. SVG 또는 PNG로 다운로드해 PPT·논문에 바로 활용하세요.`,
  }
}

async function generateNanoBananaImage({
  apiKey,
  prompt,
  aspectRatio,
  imageSize,
  background,
  referenceImageBase64,
  referenceMimeType,
}) {
  const parts = [{ text: prompt }]
  if (referenceImageBase64 && referenceMimeType) {
    parts.push({
      inlineData: {
        mimeType: String(referenceMimeType),
        data: String(referenceImageBase64),
      },
    })
  }

  const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${NANO_BANANA_MODEL}:generateContent?key=${encodeURIComponent(
    apiKey
  )}`

  const geminiRes = await fetch(geminiUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ role: 'user', parts }],
      generationConfig: {
        responseModalities: ['TEXT', 'IMAGE'],
        imageConfig: {
          aspectRatio,
          imageSize,
          background,
        },
      },
    }),
  })

  if (!geminiRes.ok) {
    const errBody = await geminiRes.text()
    console.error('Nano Banana 3 API error:', geminiRes.status, errBody)
    if (geminiRes.status === 429) {
      return {
        ok: false,
        status: 429,
        code: 'PAID_TIER_REQUIRED',
        error:
          'gemini-nano-banana-3는 Google AI Studio 유료 결제(Tier 1) 연결 시 사용할 수 있습니다. 위의 [무료 학술 SVG 도해] 모드를 선택하면 무료로 바로 생성할 수 있습니다!',
      }
    }
    return {
      ok: false,
      status: 502,
      error: `Nano Banana 3 호출에 실패했습니다 (HTTP ${geminiRes.status}).`,
    }
  }

  const data = await geminiRes.json()
  const responseParts = data?.candidates?.[0]?.content?.parts || []

  let imageDataUrl = ''
  let mimeType = 'image/png'
  const textChunks = []

  for (const part of responseParts) {
    if (part.thought) continue
    if (part.inlineData?.data) {
      mimeType = part.inlineData.mimeType || 'image/png'
      imageDataUrl = `data:${mimeType};base64,${part.inlineData.data}`
    } else if (part.text) {
      textChunks.push(part.text)
    }
  }

  if (!imageDataUrl) {
    return {
      ok: false,
      status: 502,
      error: '모델이 이미지를 반환하지 않았습니다. 프롬프트를 조금 더 구체적으로 작성해 다시 시도해 주세요.',
    }
  }

  return {
    ok: true,
    model: NANO_BANANA_MODEL,
    mimeType,
    imageDataUrl,
    caption: textChunks.join('\n').trim(),
  }
}

export default async function handler(req, res) {
  if (req.method === 'GET') {
    const configured = Boolean(process.env.GEMINI_API_KEY)
    return res.status(200).json({
      ok: true,
      configured,
      model: `${FREE_SVG_FALLBACK_MODELS[0]} (무료 SVG) / ${NANO_BANANA_MODEL}`,
      message: configured
        ? 'AI 시각화 서버리스 API(최신 무료 Flash SVG 모드)가 정상 연결되어 있습니다.'
        : 'Vercel 환경변수에 GEMINI_API_KEY가 아직 등록되지 않았습니다.',
    })
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' })
  }

  const apiKey = process.env.GEMINI_API_KEY
  if (!apiKey) {
    return res.status(503).json({
      code: 'API_KEY_MISSING',
      error:
        '서버에 GEMINI_API_KEY 환경변수가 설정되지 않았습니다. Vercel → Settings → Environment Variables에 GEMINI_API_KEY를 등록하고 Redeploy해 주세요.',
    })
  }

  const authHeader = req.headers.authorization || ''
  const idToken = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : ''
  if (!idToken) {
    return res.status(401).json({
      error: 'AI 시각화 기능은 승인된 연구실 구성원 로그인 후 사용할 수 있습니다.',
    })
  }

  try {
    const user = await verifyFirebaseUser(idToken)
    if (!user) {
      return res.status(401).json({
        error: '로그인 인증이 유효하지 않습니다. 다시 로그인해 주세요.',
      })
    }

    const allowed = await checkIsAuthorizedLabMember(user.email, idToken)
    if (!allowed) {
      return res.status(403).json({
        error: '승인된 연구실 구성원(관리자 또는 대학원생)만 AI 시각화 기능을 사용할 수 있습니다.',
      })
    }

    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {}
    const prompt = String(body.prompt || '').trim()
    if (!prompt) {
      return res.status(400).json({ error: '생성할 도해나 일러스트 설명을 입력해 주세요.' })
    }

    const engine = body.engine === 'nano_banana_3' ? 'nano_banana_3' : 'free_svg'
    const aspectRatio = ASPECT_DIMENSIONS[body.aspectRatio] ? body.aspectRatio : '16:9'
    const imageSize = ALLOWED_IMAGE_SIZES.has(body.imageSize) ? body.imageSize : '1K'
    const background = ALLOWED_BACKGROUNDS.has(body.background) ? body.background : 'auto'

    const outcome =
      engine === 'nano_banana_3'
        ? await generateNanoBananaImage({
            apiKey,
            prompt,
            aspectRatio,
            imageSize,
            background,
            referenceImageBase64: body.referenceImageBase64,
            referenceMimeType: body.referenceMimeType,
          })
        : await generateFreeSvgDiagram({
            apiKey,
            prompt,
            aspectRatio,
            background,
          })

    if (!outcome.ok) {
      return res.status(outcome.status || 502).json({
        code: outcome.code,
        error: outcome.error,
      })
    }

    return res.status(200).json({
      ok: true,
      engine,
      model: outcome.model,
      generatedAt: new Date().toISOString(),
      imageDataUrl: outcome.imageDataUrl,
      svgCode: outcome.svgCode || '',
      mimeType: outcome.mimeType,
      caption: outcome.caption || '',
    })
  } catch (err) {
    console.error('Serverless /api/ai-image error:', err)
    return res.status(500).json({
      error: 'AI 시각화 서버 처리 중 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.',
    })
  }
}
