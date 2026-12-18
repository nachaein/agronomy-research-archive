export const CROP_OPTIONS = ['콩', '옥수수', '밀', '복합/공통']

export const TOPIC_STATUS_OPTIONS = [
  '기획 중',
  '진행 중',
  '데이터 분석',
  '논문 작성',
  '완료',
]

export const TASK_STATUS_OPTIONS = ['할 일', '진행 중', '검토 요청', '완료']
export const TASK_PRIORITY_OPTIONS = ['높음', '보통', '낮음']
export const MEMBER_POSITION_OPTIONS = [
  '교수',
  '박사후연구원',
  '박사과정',
  '석사과정',
  '학부연구생',
]

export const SAMPLE_MEMBERS = [
  {
    email: 'jasmonicacid@gmail.com',
    name: '나채인 교수',
    role: 'admin',
    position: '교수',
    cropFocus: '복합/공통',
    active: true,
  },
  {
    email: 'soybean.phd@example.com',
    name: '김서연',
    role: 'member',
    position: '박사과정',
    cropFocus: '콩',
    active: true,
  },
  {
    email: 'corn.ms@example.com',
    name: '이준호',
    role: 'member',
    position: '석사과정',
    cropFocus: '옥수수',
    active: true,
  },
  {
    email: 'wheat.ms@example.com',
    name: '박지민',
    role: 'member',
    position: '석사과정',
    cropFocus: '밀',
    active: true,
  },
]

export const SAMPLE_TOPICS = [
  {
    title: '콩 습해·고온 복합 스트레스 저항성 계통 선발 및 생리 지표 확립',
    crop: '콩',
    status: '데이터 분석',
    progress: 72,
    leadName: '김서연',
    leadEmail: '',
    summary:
      '개화기 과습 및 고온 조건에서 국내 주요 콩 36계통의 엽록소 형광(Fv/Fm), 뿌리혹 활성, 협당 립수를 평가하여 우수 내재해 계통 5종을 1차 압축했습니다.',
    nextMilestone: '2026 하계 반복 포장 데이터 통계 통합 및 학술지 투고 초안 작성',
    visibility: 'public',
  },
  {
    title: '다분광 드론 영상 기반 옥수수 질소 이용 효율(NUE) 조기 진단',
    crop: '옥수수',
    status: '진행 중',
    progress: 55,
    leadName: '이준호',
    leadEmail: '',
    summary:
      '옥수수 V6~VT 생육 단계별 드론 NDRE·GNDVI 지수와 엽신 질소 함량 실측치를 매칭해 추비 적기 의사결정 모델을 개발하고 있습니다.',
    nextMilestone: '무인기 3차 촬영 데이터 정사영상 보정 및 회귀모델 교차검증',
    visibility: 'public',
  },
  {
    title: '국산 밀 등숙기 수분·온도 제어에 따른 단백질 함량 및 제분 적성 분석',
    crop: '밀',
    status: '진행 중',
    progress: 40,
    leadName: '박지민',
    leadEmail: 'wheat.ms@example.com',
    summary:
      '출수 후 15~30일 고온·건조 조건이 국산 제빵용 밀 품종의 글루텐 조성과 천립중에 미치는 영향을 온실·노지 비교 시험으로 규명 중입니다.',
    nextMilestone: '종실 근적외선(NIR) 단백질 측정 완료 및 1차 중간 발표',
    visibility: 'lab_only',
  },
  {
    title: '[미공개] 차세대 콩-옥수수 윤작 체계 토양 탄소 격리 예비 시험',
    crop: '복합/공통',
    status: '기획 중',
    progress: 20,
    leadName: '나채인 교수',
    leadEmail: 'jasmonicacid@gmail.com',
    summary:
      '2027년 대형 국가과제 제안서 준비를 위한 예비 포장 설계 및 토양 미생물·유기탄소 베이스라인 측정 프로토콜 초안입니다.',
    nextMilestone: '예비 시험구 배치도 확정 및 토양 시료 채취 일정 수립',
    visibility: 'admin_only',
  },
]

export const SAMPLE_TASKS = [
  {
    title: '콩 36계통 과습 처리구 엽록소 형광(Fv/Fm) 이상치 점검 및 ANOVA 재분석',
    description:
      '2반복 시험구 중 측정 오류가 의심되는 4번 플롯 데이터를 확인하고, 품종×처리 상호작용 분산분석표를 정리해 주세요.',
    topicId: '',
    topicTitle: '콩 습해·고온 복합 스트레스 저항성 계통 선발 및 생리 지표 확립',
    assigneeName: '김서연',
    assigneeEmail: 'soybean.phd@example.com',
    status: '진행 중',
    priority: '높음',
    dueDate: '2026-12-24',
    source: 'manual',
    visibility: 'lab_only',
  },
  {
    title: '옥수수 V8 단계 드론 정사영상 NDRE 추출 및 실측 엽록소(SPAD) 매칭',
    description:
      'QGIS로 구획별 평균 NDRE를 추출한 뒤 실험실 SPAD 측정 엑셀 파일과 병합해 상관분석 그래프를 만들어 주세요.',
    topicId: '',
    topicTitle: '다분광 드론 영상 기반 옥수수 질소 이용 효율(NUE) 조기 진단',
    assigneeName: '이준호',
    assigneeEmail: 'corn.ms@example.com',
    status: '검토 요청',
    priority: '높음',
    dueDate: '2026-12-22',
    source: 'manual',
    visibility: 'lab_only',
  },
  {
    title: '국산 밀 4품종 NIR 단백질 측정 시료 전처리 및 분쇄',
    description:
      '수분 함량 12% 이하 건조 확인 후 각 처리구별 3반복 시료 라벨링 완료하기.',
    topicId: '',
    topicTitle: '국산 밀 등숙기 수분·온도 제어에 따른 단백질 함량 및 제분 적성 분석',
    assigneeName: '박지민',
    assigneeEmail: 'wheat.ms@example.com',
    status: '할 일',
    priority: '보통',
    dueDate: '2026-12-28',
    source: 'manual',
    visibility: 'lab_only',
  },
]

export const SAMPLE_MEETINGS = [
  {
    title: '12월 3주차 작물학 연구실 정기 랩미팅 (콩·옥수수·밀 진도 점검)',
    date: '2026-12-16',
    topicId: '',
    topicTitle: '콩·옥수수·밀 통합 진도 점검',
    participants: ['나채인 교수', '김서연', '이준호', '박지민'],
    notes:
      '1. [콩 연구 - 김서연] 2026 하계 습해 시험에서 선발한 5개 저항성 계통 중 2개 계통은 뿌리혹 무게 유지력이 매우 우수했으나, 2반복 일부 구획의 Fv/Fm 수치 편차가 커서 원시 데이터 재검토 필요. 1월 초 학술지 투고를 위해 다음 주까지 통계 표와 그림 3종 초안 완료 예정.\n2. [옥수수 연구 - 이준호] V8 단계 드론 NDRE와 SPAD 상관계수 r=0.84 확인. 다만 구름이 낀 날 촬영한 2차 비행 영상의 반사율 보정 패널 적용이 누락되어 재보정 필요. 보정 후 추비 추천 기준선 논의 예정.\n3. [밀 연구 - 박지민] 온실 고온 처리구 종실 수확 완료. NIR 분석 장비 예약이 다음 주 화요일로 밀려 있어 그 전까지 3반복 시료 건조·라벨링을 마무리하기로 함. 제분 적성 비교를 위해 대조 품종(금강밀) 문헌 데이터 추가 조사 필요.\n4. [공통] 미공개 예비 시험구 데이터는 반드시 "연구실 미공개" 권한으로만 등록하고 외부 공유 링크는 제한하기로 합의.',
    aiSummary: '',
    visibility: 'lab_only',
  },
]

export const SAMPLE_RESEARCH_ITEMS = [
  {
    id: 'res-1',
    title: '드론 영상 기반 콩 생육 및 습해 스트레스 진단 모델',
    category: '정밀농업',
    crop: '콩',
    topicTitle: '콩 습해·고온 복합 스트레스 저항성 계통 선발 및 생리 지표 확립',
    year: '2026',
    lab: '작물학연구실',
    summary:
      '다분광(Multispectral) 드론 촬영 영상에서 추출한 NDVI·NDRE 식생지수와 지상부 실측 엽면적지수(LAI)를 결합해 콩의 시기별 생육 상태와 습해 스트레스를 비파괴적으로 추정하는 예측 모델을 구축했습니다.',
    tags: ['콩', '드론 원격탐사', '정밀농업', '습해 스트레스'],
    visibility: 'public',
    links: [
      {
        label: '학술지 원문 (DOI)',
        url: 'https://scholar.google.com/scholar?q=%EB%93%9C%EB%A1%A0+%EC%98%81%EC%83%81+%EC%BD%A9+%EC%83%9D%EC%9C%A1+%EC%A7%84%EB%8B%A8',
        type: 'journal',
      },
      {
        label: 'Google Drive 발표자료',
        url: 'https://drive.google.com',
        type: 'drive',
      },
    ],
  },
  {
    id: 'res-2',
    title: '옥수수 질소 시비량에 따른 근권 토양 미생물과 질소 이용 효율 분석',
    category: '토양·비료학',
    crop: '옥수수',
    topicTitle: '다분광 드론 영상 기반 옥수수 질소 이용 효율(NUE) 조기 진단',
    year: '2025',
    lab: '작물학연구실',
    summary:
      '옥수수 재배지의 질소 감비 처리와 관행 처리 간 근권 토양 미생물 군집 다양성과 질소 이용 효율(NUE) 변화를 비교하여, 적정 추비량 산정 근거를 제시했습니다.',
    tags: ['옥수수', '질소 이용 효율', '토양 미생물', '지속가능농업'],
    visibility: 'public',
    links: [
      {
        label: '학술지 원문 (DOI)',
        url: 'https://scholar.google.com/scholar?q=%EC%98%A5%EC%88%98%EC%88%98+%EC%A7%88%EC%86%8C+%EC%9D%B4%EC%9A%A9+%ED%9A%A8%EC%9C%A8',
        type: 'journal',
      },
      {
        label: 'Google Drive 데이터셋',
        url: 'https://drive.google.com',
        type: 'drive',
      },
    ],
  },
  {
    id: 'res-3',
    title: '등숙기 고온 조건에서 국산 밀 품종별 단백질 조성 및 제빵 적성 비교',
    category: '작물육종',
    crop: '밀',
    topicTitle: '국산 밀 등숙기 수분·온도 제어에 따른 단백질 함량 및 제분 적성 분석',
    year: '2026',
    lab: '작물학연구실',
    summary:
      '출수 후 고온 스트레스 환경에서 주요 국산 밀 품종의 글루텐 강도, 천립중, 종실 단백질 함량 변화를 비교해 기후변화 대응 우량 품종 선발 지표를 정리했습니다.',
    tags: ['밀', '기후변화', '고온 스트레스', '품질 분석'],
    visibility: 'public',
    links: [
      {
        label: '학술지 원문 (DOI)',
        url: 'https://scholar.google.com/scholar?q=%EA%B5%AD%EC%82%B0+%EB%B0%80+%EA%B3%A0%EC%98%A8+%EB%8B%A8%EB%B0%B1%EC%A7%88',
        type: 'journal',
      },
      {
        label: 'Google Drive 자료',
        url: 'https://drive.google.com',
        type: 'drive',
      },
    ],
  },
  {
    id: 'res-4',
    title: '[미공개] 2026 하계 콩 36계통 습해 원시 생리 측정 데이터 (내부 검토용)',
    category: '포장시험 원시자료',
    crop: '콩',
    topicTitle: '콩 습해·고온 복합 스트레스 저항성 계통 선발 및 생리 지표 확립',
    year: '2026',
    lab: '작물학연구실 내부',
    summary:
      '논문 투고 전 연구실 내부 통계 검증을 위한 2026년 하계 콩 시험구 원시 측정값(엽록소 형광, 뿌리혹 건중, 수량 구성요소) 링크입니다. 승인된 연구원만 열람 가능합니다.',
    tags: ['콩', '미공개 원시자료', '습해 저항성'],
    visibility: 'lab_only',
    links: [
      {
        label: 'Google Drive 내부 시트',
        url: 'https://drive.google.com',
        type: 'drive',
      },
    ],
  },
]

export const IDEA_CATEGORIES = ['강의', '칼럼', '랩미팅', '영상']

export const SAMPLE_IDEAS = [
  {
    id: 'idea-1',
    category: '랩미팅',
    title: '대학원 세미나: 기후위기 시대의 콩·옥수수·밀 복합 내재해 육종 전략',
    content:
      '1. 최근 10년간 국내 콩·옥수수·밀 주산지 이상기상(폭염·습해·가뭄) 발생 추이 요약\n2. 드론 다분광 표현체(Phenotyping)와 유전체 선발 결합 사례\n3. 우리 연구실 하계·동계 포장 시험 설계 시 표준화할 생리 지표 논의',
    createdAt: '2026-12-14',
    visibility: 'public',
  },
  {
    id: 'idea-2',
    category: '칼럼',
    title: '대중 칼럼: 국산 밀과 콩이 우리 식탁의 식량안보를 지키는 법',
    content:
      '도입: 매일 먹는 두부, 빵, 옥수수 속에 숨어 있는 작물학 연구의 가치\n본론: 기후변화에 강한 국산 콩·밀·옥수수 품종과 정밀농업 기술의 결합\n결론: 현장 중심 농학 연구가 소비자의 건강한 식탁과 지속가능한 농업으로 이어지는 길',
    createdAt: '2026-12-10',
    visibility: 'public',
  },
]
