import {
  FolderKanban,
  ClipboardList,
  BookOpen,
  Sparkles,
  Image,
  PenLine,
  ShieldCheck,
} from 'lucide-react'

// =========================================================================
// Modular Feature Registry (교육 후 신규 기능 확장 포인트)
// =========================================================================
// 새 탭/모듈을 추가할 때는:
// 1) src/components/ 에 새 컴포넌트 파일 생성
// 2) 아래 APP_MODULES 배열에 항목 추가 (minRole: 'visitor' | 'member' | 'admin')
// 3) src/App.jsx 의 탭 렌더링에 연결
// =========================================================================

export const APP_MODULES = [
  {
    id: 'topics',
    label: '연구 주제·진행',
    shortLabel: '주제·진행',
    description: '콩·옥수수·밀 연구 과제별 진행률, 마일스톤, 공개 범위를 한눈에 관리합니다.',
    icon: FolderKanban,
    minRole: 'visitor',
    countKey: 'topics',
  },
  {
    id: 'tasks',
    label: '연구원 업무분장',
    shortLabel: '업무분장',
    description: '대학원생·연구원별 할 일, 우선순위, 마감일, 연구 주제 연계를 관리합니다.',
    icon: ClipboardList,
    minRole: 'member',
    countKey: 'tasks',
    privateBadge: true,
  },
  {
    id: 'research',
    label: '연구 자료',
    shortLabel: '연구 자료',
    description: '공개 논문 링크부터 연구실 미공개 데이터셋·Drive 자료까지 권한별로 아카이빙합니다.',
    icon: BookOpen,
    minRole: 'visitor',
    countKey: 'research',
  },
  {
    id: 'meetings',
    label: '미팅·AI 분석',
    shortLabel: '미팅·AI',
    description: '랩미팅 기록을 저장하고 Gemini AI로 현황 진단 및 후속 연구 업무를 자동 도출합니다.',
    icon: Sparkles,
    minRole: 'member',
    countKey: 'meetings',
    privateBadge: true,
  },
  {
    id: 'studio',
    label: 'AI 시각화·도해',
    shortLabel: 'AI 시각화',
    description: 'gemini-nano-banana-3로 논문 모식도, 투명 배경 작물 도감, 강의·칼럼 일러스트를 생성합니다.',
    icon: Image,
    minRole: 'member',
    privateBadge: true,
  },
  {
    id: 'ideas',
    label: '아이디어·초고',
    shortLabel: '초고',
    description: '강의, 대중 칼럼, 세미나 발표, 영상 기획 초고를 정리합니다.',
    icon: PenLine,
    minRole: 'visitor',
    countKey: 'ideas',
  },
  {
    id: 'admin',
    label: '권한·보안·확장',
    shortLabel: '권한·확장',
    description: '연구원 접근 권한 등록, API 키 보안 점검, 교육 후 기능 확장 가이드를 제공합니다.',
    icon: ShieldCheck,
    minRole: 'admin',
    countKey: 'members',
    privateBadge: true,
  },
]

export const ROLE_RANK = {
  visitor: 0,
  member: 1,
  admin: 2,
}

export function canAccessModule(userRole, minRole) {
  return (ROLE_RANK[userRole] ?? 0) >= (ROLE_RANK[minRole] ?? 0)
}

// Post-training extension blueprints (copyable AI prompts for lab evolution)
export const EXTENSION_BLUEPRINTS = [
  {
    id: 'field-trial-log',
    title: '1. 포장 시험 생육 조사 기록부 추가',
    target: '콩·옥수수·밀 포장 단위 생육(초장, 엽록소 SPAD, 출수일) 기록 및 CSV 내보내기',
    difficulty: '초급',
    prompt:
      'src/config/features.js에 "포장 시험 기록" 탭(minRole: "member")을 추가하고, Firestore 컬렉션 field_logs에 작물(콩/옥수수/밀), 시험구 번호, 조사일, 초장, SPAD, 메모를 기록하고 CSV로 다운로드할 수 있는 FieldLogsTab.jsx를 만들어 줘. 기존 3단계 권한 규칙(firestore.rules)에도 반영해 줘.',
  },
  {
    id: 'seed-reagent-inventory',
    title: '2. 종자·시약 재고 및 위치 관리',
    target: '저온저장고 종자(품종/계통별 수량)와 실험실 시약 재고 부족 알림',
    difficulty: '초급',
    prompt:
      'src/config/features.js에 "종자·시약 재고" 탭(minRole: "member")을 추가하고, 품종/계통명, 작물(콩/옥수수/밀), 보관 위치, 잔량, 안전재고 기준을 Firestore inventory 컬렉션에 저장해 부족 항목을 주황색 배지로 표시해 줘.',
  },
  {
    id: 'weekly-ai-report',
    title: '3. 주간 랩미팅 보고서 자동 생성',
    target: '이번 주 완료 업무 + 진행 중인 주제 + 다음 주 계획을 AI가 주간 보고서 형식으로 정리',
    difficulty: '중급',
    prompt:
      'api/ai-analyze.js에 mode="weekly_report"를 추가해서, 최근 7일간 완료된 tasks와 업데이트된 research_topics를 바탕으로 교수님 보고용 주간 연구 요약 리포트를 생성하고, 클립보드 복사 버튼을 MeetingsAiTab.jsx에 붙여 줘.',
  },
  {
    id: 'conference-calendar',
    title: '4. 학회·논문·과제 마감 캘린더',
    target: '한국작물학회, 농진청 과제 보고서, 학위논문 심사 일정 D-day 추적',
    difficulty: '초급',
    prompt:
      '연구실 주요 마감일(학회 초록, 과제 보고서, 포장 파종/수확 일정)을 D-day 카드로 보여주고 연구원별로 필터링할 수 있는 "일정·마감" 모듈을 src/config/features.js에 추가해 줘.',
  },
]
