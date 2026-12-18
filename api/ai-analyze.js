// Vercel Serverless Function: /api/ai-analyze
// Keeps GEMINI_API_KEY strictly on the server (never exposed to browser or GitHub)
// Verifies caller identity via Firebase Auth ID Token + Firestore lab_members check

const FIREBASE_PROJECT_ID = 'agronomy-project-3fcb6'
const FIREBASE_API_KEY = 'AIzaSyAKnyrZfaoIpDTJl461WXKHrZ1HZCYX3B8'
const PRIMARY_ADMIN_EMAIL = 'jasmonicacid@gmail.com'
const GEMINI_FALLBACK_MODELS = [
  'gemini-flash-latest',
  'gemini-3.5-flash-lite',
  'gemini-3.8-flash',
]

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

async function callGeminiWithFallback(apiKey, payload) {
  let lastStatus = 502
  let lastErr = ''

  for (const model of GEMINI_FALLBACK_MODELS) {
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
      return { ok: false, status: lastStatus, errorText: lastErr, model }
    }
  }

  // Dynamic model discovery fallback if all static names returned 404
  const discovered = await discoverLiveFlashModel(apiKey)
  if (discovered && !GEMINI_FALLBACK_MODELS.includes(discovered)) {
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

async function verifyFirebaseUser(idToken) {
  const res = await fetch(
    `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${FIREBASE_API_KEY}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ idToken }),
    }
  )

  if (!res.ok) {
    return null
  }

  const data = await res.json()
  const user = data?.users?.[0]
  if (!user || !user.email || !user.emailVerified) {
    return null
  }

  return {
    email: user.email.toLowerCase(),
    displayName: user.displayName || user.email.split('@')[0],
  }
}

async function checkIsAuthorizedLabMember(email, idToken) {
  if (email === PRIMARY_ADMIN_EMAIL) {
    return { allowed: true, role: 'admin' }
  }

  // Query caller's own lab_members/{email} document using their own Firebase token
  const docUrl = `https://firestore.googleapis.com/v1/projects/${FIREBASE_PROJECT_ID}/databases/(default)/documents/lab_members/${encodeURIComponent(
    email
  )}`

  const res = await fetch(docUrl, {
    headers: {
      Authorization: `Bearer ${idToken}`,
    },
  })

  if (!res.ok) {
    return { allowed: false, role: 'visitor' }
  }

  const docData = await res.json()
  const fields = docData?.fields
  const isActive = fields?.active?.booleanValue === true
  const role = fields?.role?.stringValue || 'visitor'

  if (isActive && (role === 'admin' || role === 'member')) {
    return { allowed: true, role }
  }

  return { allowed: false, role: 'visitor' }
}

function buildPrompt(mode, payload) {
  const {
    topics = [],
    tasks = [],
    researchItems = [],
    meetings = [],
    members = [],
    customQuestion = '',
  } = payload || {}

  const memberNames = members
    .filter((m) => m.active !== false)
    .map((m) => `${m.name}(${m.position || '연구원'}, 담당작물: ${m.cropFocus || '공통'})`)
    .join(', ')

  const topicBlock = topics
    .slice(0, 15)
    .map(
      (t) =>
        `- [${t.crop || '공통'}] ${t.title} | 상태: ${t.status} (${t.progress}%) | 담당: ${t.leadName || '미지정'} | 다음 마일스톤: ${t.nextMilestone || '없음'} | 요약: ${t.summary || ''}`
    )
    .join('\n')

  const taskBlock = tasks
    .slice(0, 25)
    .map(
      (t) =>
        `- [${t.status}] ${t.title} (담당: ${t.assigneeName || '미지정'}, 우선순위: ${t.priority}, 마감: ${t.dueDate || '미정'}, 주제: ${t.topicTitle || '공통'})`
    )
    .join('\n')

  const researchBlock = researchItems
    .slice(0, 15)
    .map(
      (r) =>
        `- [${r.crop || r.category || '연구'}] ${r.title} (${r.year || ''}) | 태그: ${(r.tags || []).join(', ')} | 요약: ${r.summary || ''}`
    )
    .join('\n')

  const meetingBlock = meetings
    .slice(0, 8)
    .map(
      (m) =>
        `### 미팅: ${m.title} (${m.date || ''}, 주제: ${m.topicTitle || '전체'})\n참석자: ${(m.participants || []).join(', ')}\n기록:\n${m.notes || ''}`
    )
    .join('\n\n')

  const modeInstructions = {
    followup_tasks:
      '축적된 미팅 기록과 연구 자료, 현재 업무 현황을 분석해 지금 가장 시급하고 구체적인 "후속 연구 업무(Action Items)"를 3~6개 도출해 주세요. 가능한 경우 연구원 명단에서 적합한 담당자를 추천해 주세요.',
    progress_review:
      '연구실 전체의 콩·옥수수·밀 연구 주제별 진행상황, 지연 위험, 연구원 간 업무 편중, 데이터 보강 필요 영역을 체계적으로 진단하고 향후 2주간의 실행 전략을 제안해 주세요.',
    meeting_brief:
      '최근 미팅 기록을 중심으로 핵심 논의 사항, 확정된 의사결정, 미해결 쟁점, 그리고 다음 랩미팅 전까지 완료해야 할 후속 과제를 명확히 정리해 주세요.',
  }

  return `당신은 농학과 작물학(콩·옥수수·밀) 연구실의 전문 AI 연구 코치이자 프로젝트 매니저입니다.
아래 연구실 데이터베이스(주제 진행상황, 연구원 업무 분장, 연구자료, 랩미팅 기록)를 꼼꼼히 분석해 한국어로 정확하고 실무에 바로 쓸 수 있는 분석 결과를 JSON으로 작성해 주세요.

[분석 목표]
${modeInstructions[mode] || modeInstructions.followup_tasks}
${customQuestion ? `\n[교수/연구원의 추가 질문]\n${customQuestion}` : ''}

[연구실 구성원]
${memberNames || '등록된 연구원 정보 없음'}

[연구 주제별 진행상황]
${topicBlock || '등록된 연구 주제 없음'}

[현재 업무 분장 현황]
${taskBlock || '등록된 업무 없음'}

[축적된 연구 자료]
${researchBlock || '등록된 연구 자료 없음'}

[랩미팅 기록]
${meetingBlock || '등록된 미팅 기록 없음'}

반드시 아래 JSON 스키마만 출력하세요 (코드블록 없이 순수 JSON):
{
  "headline": "분석 결과를 한 줄로 요약한 제목",
  "summary": "연구실 현황과 미팅/자료를 종합한 핵심 분석 요약 (3~5문장)",
  "statusAssessment": "주제별 진행도, 병목 지점, 연구원 업무 분배 균형에 대한 구체적 진단 (3~5문장)",
  "keyInsights": [
    "핵심 인사이트 또는 주의사항 1",
    "핵심 인사이트 또는 주의사항 2",
    "핵심 인사이트 또는 주의사항 3"
  ],
  "suggestedTasks": [
    {
      "title": "구체적이고 실행 가능한 후속 연구 업무 제목",
      "description": "실험·분석·문헌조사 등 세부 수행 가이드 (1~2문장)",
      "assigneeName": "추천 담당자 이름 (구성원 명단 중 선택, 없으면 미지정)",
      "topicTitle": "연관 연구 주제명 (없으면 연구실 공통)",
      "priority": "높음 또는 보통 또는 낮음",
      "dueSuggestion": "예: 1주 이내 / 다음 랩미팅 전"
    }
  ]
}`
}

export default async function handler(req, res) {
  if (req.method === 'GET') {
    const configured = Boolean(process.env.GEMINI_API_KEY)
    return res.status(200).json({
      ok: true,
      configured,
      model: GEMINI_FALLBACK_MODELS[0],
      message: configured
        ? 'Gemini 서버리스 API(최신 무료 Flash 자동 연결)가 정상 연결되어 있습니다.'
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
        '서버에 GEMINI_API_KEY 환경변수가 아직 설정되지 않았습니다. Vercel 프로젝트 → Settings → Environment Variables에 GEMINI_API_KEY를 추가하고 재배포해 주세요.',
    })
  }

  const authHeader = req.headers.authorization || ''
  const idToken = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : ''
  if (!idToken) {
    return res.status(401).json({
      error: 'AI 분석 기능은 승인된 연구실 구성원(관리자 또는 대학원생) 로그인 후 이용할 수 있습니다.',
    })
  }

  try {
    const user = await verifyFirebaseUser(idToken)
    if (!user) {
      return res.status(401).json({
        error: '로그인 인증 토큰이 유효하지 않습니다. 다시 로그인해 주세요.',
      })
    }

    const authz = await checkIsAuthorizedLabMember(user.email, idToken)
    if (!authz.allowed) {
      return res.status(403).json({
        error:
          '승인된 연구실 구성원만 AI 연구 분석 기능을 사용할 수 있습니다. 교수님(관리자)께 연구원 등록을 요청해 주세요.',
      })
    }

    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {}
    const mode = body.mode || 'followup_tasks'
    const prompt = buildPrompt(mode, body.context)

    const geminiOutcome = await callGeminiWithFallback(apiKey, {
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: 0.35,
        responseMimeType: 'application/json',
      },
    })

    if (!geminiOutcome.ok) {
      console.error('Gemini API error:', geminiOutcome.status, geminiOutcome.errorText)
      return res.status(geminiOutcome.status === 429 ? 429 : 502).json({
        error: `Gemini API 호출에 실패했습니다 (HTTP ${geminiOutcome.status}). API 키 유효성 또는 무료 할당량을 확인해 주세요.`,
      })
    }

    const geminiData = geminiOutcome.data
    const rawText = geminiData?.candidates?.[0]?.content?.parts?.[0]?.text || ''

    let parsed
    try {
      const cleaned = rawText.replace(/^```json\s*/i, '').replace(/```\s*$/i, '').trim()
      parsed = JSON.parse(cleaned)
    } catch {
      parsed = {
        headline: 'AI 연구 분석 결과',
        summary: rawText || '분석 결과를 생성했으나 구조화 파싱에 실패했습니다.',
        statusAssessment: '',
        keyInsights: [],
        suggestedTasks: [],
      }
    }

    return res.status(200).json({
      ok: true,
      analyzedAt: new Date().toISOString(),
      analyzedBy: user.email,
      model: geminiOutcome.model,
      result: parsed,
    })
  } catch (err) {
    console.error('Serverless /api/ai-analyze error:', err)
    return res.status(500).json({
      error: 'AI 분석 서버 처리 중 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.',
    })
  }
}
