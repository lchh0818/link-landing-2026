export type EventType = 'demo-day' | 'other';

export type EventSpeaker = {
  name: string;
  affiliation?: string;
  image?: string;
  topic?: string;
  description?: string;
};

export type EventSession = {
  // Use zero-padded 24-hour times (HH:mm) for chronological sorting.
  start: string;
  end: string;
  title: string;
  description?: string;
  mobileDescription?: string;
  details?: string;
  speakers?: readonly EventSpeaker[];
};

export type Sponsor = {
  name: string;
  logo: string;
  darkLogo?: string;
  width?: number;
  height: number;
  scale?: number;
  offsetX?: number;
  offsetY?: number;
};
export type EventSponsorsData = {
  event: readonly Sponsor[];
  venue: readonly Sponsor[];
};

export type EventRecord = {
  year: number;
  title: string;
  type: EventType;
  description: string;
  image?: string;
  hero?: { title: string; description: string; image: string; imageAlt: string };
  overviewName?: string;
  date?: string;
  location?: string;
  attendance?: string;
  schedule?: readonly EventSession[];
  sponsors?: EventSponsorsData;
};

type EventRepository = {
  getMainEvent(): Promise<EventRecord>;
  listArchivedEvents(): Promise<readonly EventRecord[]>;
  getArchivedEvent(year: string): Promise<EventRecord | undefined>;
};

const event2026: EventRecord = {
  year: 2026,
  title: 'Link Demo Day 2026',
  type: 'demo-day',
  description: '올해 Link가 진행하는 행사를 만나보세요.',
  overviewName: 'Link Demo Day',
  attendance: '150명',
  location: '프론트원 (FRONT1) 5층 박병원홀 (서울특별시 마포구 마포대로 122)',
  date: '2026년 12월 12일 (토) 12:00 ~ 18:00',
  sponsors: { event: [], venue: [] },
  schedule: [
    { start: '12:00', end: '12:30', title: '참가자 등록 및 이름표, 명함 배부' },
    {
      start: '12:30', end: '12:40', title: '행사 소개 및 후원사 소개',
      description: '행사 소개, 후원사(직탐리그, 한빛미디어, 디캠프) 소개',
    },
    { start: '12:40', end: '12:50', title: '한국청년기업가정신재단 소개' },
    {
      start: '12:50', end: '13:40', title: 'Demo Expo ① (5팀 × 10분)',
      description: '동아리별 프로젝트 발표 및 경험 공유',
    },
    { start: '13:40', end: '14:00', title: '퀴즈 및 브레이크 타임' },
    {
      start: '14:00', end: '14:30', title: 'Demo Expo ② (3팀 × 10분)',
      description: '동아리별 프로젝트 발표 및 경험 공유',
    },
    {
      start: '14:30', end: '14:40', title: '특별 초청 청소년 연사',
      description: '우수한 성과와 경험을 쌓은 청소년을 초청하여 그 과정과 인사이트를 공유하는 세션',
      speakers: [
        {
          name: '명준현',
          affiliation: '소속 및 직책',
          topic: '발표 주제',
          description: '연사 또는 발표 소개 문구',
          image: '/images/speakers/speaker-name.webp',
        },
      ],
    },
    {
      start: '14:40', end: '15:30', title: 'CEO 특별 연사 강연 (2명), Q&A 5분',
      description: '현직 종사자의 창업 경험과 ESG 경영 연사',
      speakers: [
   {
    name: '나성수',
    affiliation: 'TEAM 42 대표',
    topic: '대학생 창업자의 고군분투기',
    image: '/images/speakers/나성수.webp',
  },
  {
    name: '설은서',
    affiliation: '現 넥스트젠코퍼레이션 대표 / 前 프라이머 벤처 파트너',
    topic: 'God is in the Details.',
    image: '/images/speakers/설은서.webp',
  },
],
    },
    { start: '15:30', end: '15:35', title: '조정시간 5분' },
    {
      start: '15:35', end: '16:00', title: '졸업생 연사 세션 (1명), Q&A 5분',
      description: '졸업생 선배 창업가의 개인 경험 공유',
      speakers: [
  {
    name: '서승표',
    affiliation: '주식회사 호랑에듀 Product Engineer',
    topic: 'AI 쓰면 실력 안 는다고요?',
    image: '/images/speakers/서승표.webp',
  },
],
    },
    {
      start: '16:00', end: '16:10', title: '랜덤번호 추첨 및 경품 이벤트 (럭키드로우)',
      description: '후원사 상품 추첨 (후원 도서 및 자체 발주 키링)',
    },
    {
      start: '16:10', end: '16:15', title: 'SNS 이벤트 및 네트워킹 미션 안내',
      description: '링크네컷 SNS 이벤트 및 네트워킹 미션 안내',
    },
    {
      start: '16:15', end: '17:40', title: '참가자 네트워킹 및 식사',
      description: '이벤트 및 네트워킹 미션 진행',
    },
    {
      start: '17:30', end: '18:00', title: '폐회식',
      description: '단체 사진 촬영 및 이벤트 상품 추첨 및 지급',
    },
  ],
  hero: {
    title: 'Link Demo Day',
    description: '청소년 창업가들이 한자리에 모여\n아이디어와 경험을 나누고 새로운\n가능성을 만들어가는 행사입니다.',
    image: '/images/past-events/link.png',
    imageAlt: 'Link Demo Day 지난 행사 단체 사진',
  },
};

const archivedEvents: readonly EventRecord[] = [
  {
    year: 2025,
    title: 'Link Demo Day 2025',
    type: 'demo-day',
    description: '학생 창업가들의 아이디어가 현실이 되는 무대',
    // Logo height and offsets are in pixels; width follows the original aspect ratio.
    sponsors: {
      event: [
        { name: '한국청년기업가정신재단', logo: '/sponsors/koef.png', height: 68, scale: 1, offsetX: 0, offsetY: 0 },
        // { name: '오송스튜디오', logo: '/sponsors/osongstudio.png', height: 68, scale: 1, offsetX: 0, offsetY: 0 },
        { name: '한빛미디어', logo: '/sponsors/hanbit.png', height: 68, scale: 1, offsetX: 0, offsetY: 0 },
        // { name: 'Candid', logo: '/sponsors/candid.png', height: 68, scale: 1, offsetX: 0, offsetY: 0 },
        { name: '익스팬드엑스', logo: '/sponsors/expandx_2.png', height: 68, scale: 1, offsetX: 0, offsetY: 0 },
      ],
      venue: [
        { name: '디캠프', logo: '/sponsors/dcamp.png', height: 68, scale: 1, offsetX: 0, offsetY: 0 },
        { name: '프론트원', logo: '/sponsors/front1.png', height: 68, scale: 1, offsetX: 0, offsetY: 0 },
      ],
    },
    schedule: [
      {
        start: '12:00', end: '12:45', title: '참가자 등록 및 행사 소개',
        description: '본 행사 시작 전 행사 및 후원사 소개',
        mobileDescription: '본 행사 시작 전 행사 참가자 간의 간단한 네트워킹',
        details: '명찰 배부 및 좌석 안내, 행사 시작 전 네트워킹',
      },
      {
        start: '12:45', end: '14:40', title: '동아리별 Demo Expo',
        description: '동아리별 성과 및 경험 공유',
        details: '참가 동아리의 2025년 프로젝트 및 성과 공유',
      },
      {
        start: '14:40', end: '15:20', title: '졸업생 연사 초청 특별 강연',
        description: '현직에 종사하시는 졸업생 선배들의 창업 경험 이야기',
        speakers: [
          { name: '김아인', affiliation: '뭐지 뉴스레터 대표 & 호랑에듀 매니저' },
          { name: '설은서', affiliation: 'NextGen Founder & CEO' },
        ],
      },
      {
        start: '15:20', end: '16:00', title: '개인 연사 세션',
        description: '여러 청소년 창업가들의 개인 연사 세션',
        speakers: [
          { name: '김형석', affiliation: '한국디지털미디어고등학교' },
          { name: '정준영', affiliation: '한국디지털미디어고등학교' },
        ],
      },
      { start: '16:00', end: '16:10', title: '경품 이벤트' },
      { start: '16:10', end: '17:40', title: '참가자 네트워킹 및 식사' },
      { start: '17:40', end: '18:00', title: '폐회식 및 단체사진 촬영' },
    ],
  },
  {
    year: 2024,
    title: 'Link Demo Day 2024',
    type: 'demo-day',
    description: '다양한 학교와 동아리가 함께 만든 데모데이',
  },
  {
    year: 2023,
    title: 'Link Demo Day 2023',
    type: 'demo-day',
    description: 'Link Demo Day 2023의 현장을 사진으로 만나보세요.',
  },
];

export const eventRepository: EventRepository = {
  async getMainEvent() {
    return event2026;
  },
  async listArchivedEvents() {
    return archivedEvents;
  },
  async getArchivedEvent(year) {
    return archivedEvents.find((event) => String(event.year) === year);
  },
};
