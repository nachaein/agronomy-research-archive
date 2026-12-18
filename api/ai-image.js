// Vercel Serverless Function: /api/ai-image
// Powers Gemini Nano Banana 3 (gemini-nano-banana-3) image generation & editing
// Keeps GEMINI_API_KEY strictly server-side and verifies Firebase Auth + lab_members RBAC

const FIREBASE_PROJECT_ID = 'agronomy-project-3fcb6'
const FIREBASE_API_KEY = 'AIzaSyAKnyrZfaoIpDTJl461WXKHrZ1HZCYX3B8'
const PRIMARY_ADMIN_EMAIL = 'jasmonicacid@gmail.com'
const NANO_BANANA_MODEL = 'gemini-nano-banana-3'

const ALLOWED_ASPECT_RATIOS = new Set(['1:1', '16:9', '4:3', '3:4'])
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

export default async function handler(req, res) {
  if (req.method === 'GET') {
    const configured = Boolean(process.env.GEMINI_API_KEY)
    return res.status(200).json({
      ok: true,
      configured,
      model: NANO_BANANA_MODEL,
      message: configured
        ? `Gemini Nano Banana 3 (${NANO_BANANA_MODEL}) 이미지 API가 정상 연결되어 있습니다.`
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
      error: 'AI 이미지 생성 기능은 승인된 연구실 구성원 로그인 후 사용할 수 있습니다.',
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
        error: '승인된 연구실 구성원(관리자 또는 대학원생)만 Nano Banana 3를 사용할 수 있습니다.',
      })
    }

    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {}
    const prompt = String(body.prompt || '').trim()
    if (!prompt) {
      return res.status(400).json({ error: '생성할 이미지 설명(프롬프트)을 입력해 주세요.' })
    }

    const aspectRatio = ALLOWED_ASPECT_RATIOS.has(body.aspectRatio)
      ? body.aspectRatio
      : '16:9'
    const imageSize = ALLOWED_IMAGE_SIZES.has(body.imageSize)
      ? body.imageSize
      : '1K'
    const background = ALLOWED_BACKGROUNDS.has(body.background)
      ? body.background
      : 'auto'

    const parts = [{ text: prompt }]

    // Optional reference image for Nano Banana 3 editing / style transfer
    if (body.referenceImageBase64 && body.referenceMimeType) {
      parts.push({
        inlineData: {
          mimeType: String(body.referenceMimeType),
          data: String(body.referenceImageBase64),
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
      return res.status(502).json({
        error: `Nano Banana 3 (${NANO_BANANA_MODEL}) 호출에 실패했습니다 (HTTP ${geminiRes.status}). API 키 권한 또는 할당량을 확인해 주세요.`,
      })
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
      return res.status(502).json({
        error:
          '모델이 이미지를 반환하지 않았습니다. 프롬프트를 조금 더 구체적으로 작성해 다시 시도해 주세요.',
        caption: textChunks.join('\n'),
      })
    }

    return res.status(200).json({
      ok: true,
      model: NANO_BANANA_MODEL,
      generatedAt: new Date().toISOString(),
      imageDataUrl,
      mimeType,
      caption: textChunks.join('\n').trim(),
    })
  } catch (err) {
    console.error('Serverless /api/ai-image error:', err)
    return res.status(500).json({
      error: '이미지 생성 서버 처리 중 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.',
    })
  }
}
