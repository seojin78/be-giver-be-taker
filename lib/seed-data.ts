import { KeywordEntry } from "./types";

/**
 * 데모 시드 데이터
 * 스크린샷에 등장하는 30명 규모의 리더 네트워크를 재현한다.
 * /admin 페이지의 "데모 데이터 생성" 버튼으로 Firestore에 적재된다.
 */

export const DEMO_COURSE = {
  id: "demo-hmg-leadership",
  name: "HMG 리더십 과정 1기 (데모)",
  companies: [
    "현대자동차",
    "기아",
    "현대모비스",
    "현대제철",
    "현대오토에버",
    "현대글로비스",
  ],
  isActive: true,
};

export const DEMO_SESSIONS = [
  {
    id: "demo-s1",
    courseId: DEMO_COURSE.id,
    module: 1,
    day: 1,
    title: "AI 시대의 리더십 패러다임",
    startTime: "09:00",
    endTime: "10:30",
    instructor: "홍길동 교수",
    order: 1,
  },
  {
    id: "demo-s2",
    courseId: DEMO_COURSE.id,
    module: 1,
    day: 1,
    title: "조직문화 혁신 워크숍",
    startTime: "10:40",
    endTime: "12:00",
    instructor: "이순신 소장",
    order: 2,
  },
];

const G = (keyword: string, description: string): KeywordEntry => ({
  keyword,
  description,
});

interface DemoUser {
  id: string;
  name: string;
  company: string;
  department: string;
  position: string;
  giverKeywords: KeywordEntry[];
  takerKeywords: KeywordEntry[];
}

/** 키워드 풀 — 스크린샷의 필터 칩과 동일 어휘 사용 */
export const DEMO_USERS: DemoUser[] = [
  {
    id: "demo-u01", name: "김철수", company: "현대자동차", department: "전동화개발팀", position: "팀장",
    giverKeywords: [G("리더십", "10년차 팀 리딩 경험과 위임의 기술을 나눌 수 있습니다."), G("전략", "신사업 전략 수립 경험이 있습니다."), G("독서", "연 50권 독서 루틴을 공유합니다.")],
    takerKeywords: [G("AI/AX", "업무에 AI를 어떻게 도입할지 궁금합니다."), G("재테크", "직장인 자산 배분이 궁금합니다.")],
  },
  {
    id: "demo-u02", name: "임채원", company: "현대모비스", department: "제동시스템설계팀", position: "팀장",
    giverKeywords: [G("리더십", "수평적 팀 문화 구축 경험을 나눕니다."), G("독서", "독서 모임 운영 노하우가 있습니다."), G("전략", "중장기 기술 로드맵 수립 경험이 있습니다.")],
    takerKeywords: [G("골프", "필드 입문 방법이 궁금합니다.")],
  },
  {
    id: "demo-u03", name: "강현우", company: "현대오토에버", department: "클라우드아키텍처", position: "팀장",
    giverKeywords: [G("AI/AX", "업무 프로세스에 AI를 도입한 전환 경험을 공유합니다."), G("혁신", "클라우드 전환을 넘어 기술 혁신 문화를 조직에 정착시킨 경험이 있습니다."), G("데이터기반 의사결정", "클라우드 비용 최적화를 데이터로 의사결정한 경험을 공유합니다.")],
    takerKeywords: [G("골프", "필드 매너와 스코어 관리 팁이 궁금합니다."), G("재테크", "IT 전문직 직장인에 맞는 자산 관리 방법이 궁금합니다.")],
  },
  {
    id: "demo-u04", name: "김민지", company: "기아", department: "브랜드전략팀", position: "책임",
    giverKeywords: [G("마케팅", "글로벌 브랜드 포지셔닝과 캠페인 기획 경험을 나눌 수 있습니다."), G("Open Innovation", "외부 스타트업과의 브랜드 협업 프로젝트 경험을 나눌 수 있습니다."), G("협업", "마케팅과 제품 부서 간의 협업 체계를 만든 경험이 있습니다.")],
    takerKeywords: [G("자기다움", "직장인으로서 자신만의 강점을 재발견하는 방법이 궁금합니다."), G("커뮤니케이션스킬(코칭,피드백)", "코칭형 피드백 방법이 궁금합니다.")],
  },
  {
    id: "demo-u05", name: "김수현", company: "현대제철", department: "에너지전환추진단", position: "책임",
    giverKeywords: [G("정책", "에너지 전환 관련 국내외 정책 동향과 대응 전략 경험이 있습니다."), G("전략", "에너지 전환 시대 사업 포트폴리오 재편 전략 경험을 공유합니다.")],
    takerKeywords: [G("Open Innovation", "외부 파트너와 공동으로 에너지 신기술을 개발하는 방법이 궁금합니다."), G("등산/트래킹", "주말 산행으로 에너지를 재충전하는 코스 추천이 궁금합니다."), G("재테크", "원자재 시황과 자산 관리가 궁금합니다.")],
  },
  {
    id: "demo-u06", name: "서은지", company: "현대자동차", department: "인사기획팀", position: "책임",
    giverKeywords: [G("구성원 육성", "주니어 육성 체계를 설계한 경험이 있습니다."), G("조직문화", "조직문화 진단과 개선 프로젝트 경험을 나눕니다.")],
    takerKeywords: [G("리더십", "첫 보직을 앞두고 리더십이 궁금합니다."), G("독서", "바쁜 일정 속 독서 습관이 궁금합니다.")],
  },
  {
    id: "demo-u07", name: "송미경", company: "기아", department: "고객경험팀", position: "팀장",
    giverKeywords: [G("커뮤니케이션스킬(코칭,피드백)", "코칭 자격을 보유하고 1:1 코칭 경험이 풍부합니다."), G("마음챙김", "명상과 마음챙김으로 번아웃을 극복한 경험이 있습니다.")],
    takerKeywords: [G("전략", "CX 전략 고도화가 궁금합니다."), G("미식(맛집/카페)", "전국 맛집 정보가 궁금합니다.")],
  },
  {
    id: "demo-u08", name: "최동욱", company: "현대모비스", department: "전장부품개발팀", position: "팀장",
    giverKeywords: [G("지정학", "글로벌 공급망과 지정학 리스크 분석 경험이 있습니다."), G("데이터기반 의사결정", "개발 일정 리스크를 데이터로 관리한 경험을 나눕니다.")],
    takerKeywords: [G("리더십", "기술 조직 리더십이 궁금합니다."), G("미식(맛집/카페)", "회식 장소 큐레이션이 궁금합니다.")],
  },
  {
    id: "demo-u09", name: "노재원", company: "현대글로비스", department: "물류혁신팀", position: "책임",
    giverKeywords: [G("혁신", "물류 자동화 혁신 과제를 주도했습니다."), G("심리학", "산업심리 전공 지식을 업무에 접목한 경험이 있습니다.")],
    takerKeywords: [G("리더십", "수평 조직의 리더십이 궁금합니다."), G("독서", "추천 도서 리스트가 궁금합니다.")],
  },
  {
    id: "demo-u10", name: "황도윤", company: "현대자동차", department: "신사업기획팀", position: "팀장",
    giverKeywords: [G("신사업", "사내벤처에서 신사업을 런칭한 경험이 있습니다."), G("Open Innovation", "스타트업 협업 프로그램을 운영했습니다.")],
    takerKeywords: [G("마케팅", "신사업 초기 마케팅이 궁금합니다."), G("와인", "와인 입문이 궁금합니다.")],
  },
  {
    id: "demo-u11", name: "오민준", company: "현대제철", department: "탄소중립전략팀", position: "책임",
    giverKeywords: [G("정책", "탄소 규제 대응 정책 분석 경험을 나눕니다."), G("재테크", "장기 투자 포트폴리오 운영 경험이 있습니다.")],
    takerKeywords: [G("혁신", "공정 혁신 사례가 궁금합니다."), G("OPEN INNOVATION", "외부 협력 모델이 궁금합니다.")],
  },
  {
    id: "demo-u12", name: "조민기", company: "현대오토에버", department: "SW품질팀", position: "팀장",
    giverKeywords: [G("리더십", "원격 근무 조직의 리더십 경험이 있습니다."), G("협업", "부서 간 협업 프로세스를 표준화했습니다.")],
    takerKeywords: [G("심리학", "구성원 동기 이해가 궁금합니다."), G("골프", "주말 라운딩 입문이 궁금합니다.")],
  },
  {
    id: "demo-u13", name: "최준영", company: "기아", department: "상품기획팀", position: "책임",
    giverKeywords: [G("전략", "상품 전략 수립 프로세스를 나눕니다."), G("가드닝", "옥상 텃밭 가드닝 노하우가 있습니다.")],
    takerKeywords: [G("조직문화", "MZ 세대와 일하는 문화가 궁금합니다."), G("재테크", "연금 최적화가 궁금합니다.")],
  },
  {
    id: "demo-u14", name: "나은지", company: "현대자동차", department: "정책지원팀", position: "책임",
    giverKeywords: [G("정책", "대관 업무와 정책 대응 경험을 나눕니다.")],
    takerKeywords: [G("데이터기반 의사결정", "정책 효과 분석 방법이 궁금합니다."), G("요가/필라테스", "사무직 통증 관리 운동이 궁금합니다.")],
  },
  {
    id: "demo-u15", name: "임수빈", company: "현대글로비스", department: "해외사업팀", position: "책임",
    giverKeywords: [G("협상", "해외 파트너 계약 협상 경험이 풍부합니다."), G("와인", "소믈리에 자격 보유, 와인 페어링을 나눕니다.")],
    takerKeywords: [G("전략", "해외 사업 전략이 궁금합니다."), G("리더십", "현지 조직 리딩이 궁금합니다.")],
  },
  {
    id: "demo-u16", name: "정수아", company: "현대모비스", department: "조직개발팀", position: "책임",
    giverKeywords: [G("구성원 육성", "리더 육성 프로그램을 설계했습니다."), G("마음챙김", "사내 명상 프로그램을 운영합니다.")],
    takerKeywords: [G("변화관리", "조직 개편기 변화관리가 궁금합니다."), G("AI/AX", "HR에 AI를 적용하는 방법이 궁금합니다.")],
  },
  {
    id: "demo-u17", name: "박지민", company: "기아", department: "생산혁신팀", position: "팀장",
    giverKeywords: [G("변화관리", "스마트팩토리 전환의 변화관리를 주도했습니다."), G("성과관리", "OKR 도입 경험을 나눕니다.")],
    takerKeywords: [G("마음챙김", "스트레스 관리가 궁금합니다."), G("등산/트래킹", "백두대간 코스가 궁금합니다.")],
  },
  {
    id: "demo-u18", name: "이지훈", company: "현대오토에버", department: "재무팀", position: "책임",
    giverKeywords: [G("재무", "IT 기업 재무 관리 경험을 나눕니다."), G("재테크", "절세와 투자 기초를 나눕니다.")],
    takerKeywords: [G("AI/AX", "재무 업무 자동화가 궁금합니다."), G("요가/필라테스", "거북목 교정 운동이 궁금합니다.")],
  },
  {
    id: "demo-u19", name: "윤서연", company: "현대자동차", department: "UX기획팀", position: "책임",
    giverKeywords: [G("커뮤니케이션스킬(코칭,피드백)", "디자인 크리틱 문화를 정착시켰습니다."), G("인문학", "철학 기반 사고법 스터디를 운영합니다.")],
    takerKeywords: [G("데이터기반 의사결정", "UX 지표 설계가 궁금합니다."), G("성과관리", "디자인 조직 성과 평가가 궁금합니다.")],
  },
  {
    id: "demo-u20", name: "한준호", company: "현대제철", department: "구매전략팀", position: "팀장",
    giverKeywords: [G("협상", "원자재 구매 협상 20년 경험을 나눕니다."), G("재무", "원가 구조 분석 경험이 있습니다.")],
    takerKeywords: [G("지정학", "공급망 리스크 분석이 궁금합니다."), G("낚시", "주말 선상 낚시 포인트가 궁금합니다.")],
  },
  {
    id: "demo-u21", name: "이성훈", company: "현대글로비스", department: "디지털전환팀", position: "팀장",
    giverKeywords: [G("AI/AX", "물류 현장에 AI 비전 검수를 도입했습니다."), G("신사업", "디지털 물류 신사업을 기획했습니다.")],
    takerKeywords: [G("조직문화", "기술 조직 문화 구축이 궁금합니다."), G("혁신", "타사 혁신 사례가 궁금합니다.")],
  },
  {
    id: "demo-u22", name: "황정훈", company: "현대자동차", department: "오픈이노베이션팀", position: "책임",
    giverKeywords: [G("Open Innovation", "글로벌 스타트업 발굴과 PoC 운영 경험을 나눕니다."), G("신사업", "CVC 투자 검토 경험이 있습니다.")],
    takerKeywords: [G("혁신", "사내 혁신 확산 방법이 궁금합니다."), G("와인", "내추럴 와인이 궁금합니다.")],
  },
  {
    id: "demo-u23", name: "손민재", company: "기아", department: "성과관리팀", position: "책임",
    giverKeywords: [G("성과관리", "전사 KPI 체계를 재설계했습니다."), G("일하는방식", "회의 문화 개선 프로젝트를 주도했습니다.")],
    takerKeywords: [G("심리학", "평가 면담 심리가 궁금합니다."), G("테니스", "테니스 입문이 궁금합니다.")],
  },
  {
    id: "demo-u24", name: "이영희", company: "현대모비스", department: "전동화시스템설계", position: "책임연구원",
    giverKeywords: [G("데이터기반 의사결정", "실험 데이터 기반 설계 검증 체계를 만들었습니다."), G("등산/트래킹", "히말라야 트레킹 경험을 나눕니다.")],
    takerKeywords: [G("리더십", "리더십 경험을 나눠주실 수 있을까요? 첫 보직이 궁금합니다."), G("변화관리", "조직 통합기 변화관리가 궁금합니다.")],
  },
  {
    id: "demo-u25", name: "신지원", company: "현대오토에버", department: "보안기획팀", position: "책임",
    giverKeywords: [G("일하는방식", "비동기 협업 도구 정착 경험을 나눕니다."), G("잡크래프팅", "직무 재설계로 몰입을 높인 경험이 있습니다.")],
    takerKeywords: [G("협업", "유관부서 협업 팁이 궁금합니다."), G("마음챙김", "불안 관리 루틴이 궁금합니다.")],
  },
  {
    id: "demo-u26", name: "유나라", company: "현대글로비스", department: "ESG경영팀", position: "책임",
    giverKeywords: [G("사회공헌/멘토링", "임직원 멘토링 프로그램을 운영합니다."), G("조직관리", "분산 조직 운영 경험이 있습니다.")],
    takerKeywords: [G("정책", "ESG 규제 동향이 궁금합니다."), G("일하는방식", "효율적 보고 문화가 궁금합니다.")],
  },
  {
    id: "demo-u27", name: "정하윤", company: "현대자동차", department: "협업툴혁신팀", position: "책임",
    giverKeywords: [G("협업", "전사 협업툴 도입을 주도했습니다."), G("혁신", "업무 자동화 혁신 사례를 나눕니다.")],
    takerKeywords: [G("사회공헌/멘토링", "사내 멘토링 운영이 궁금합니다."), G("와인", "와인 모임 운영이 궁금합니다.")],
  },
  {
    id: "demo-u28", name: "박현아", company: "기아", department: "문화기획팀", position: "책임",
    giverKeywords: [G("조직문화", "수평 호칭 도입 등 문화 실험을 주도했습니다."), G("악기연주", "사내 밴드를 운영합니다.")],
    takerKeywords: [G("협업", "문화 확산 협업 방법이 궁금합니다."), G("낚시", "캠핑 낚시가 궁금합니다.")],
  },
  {
    id: "demo-u29", name: "배성호", company: "현대제철", department: "안전혁신팀", position: "팀장",
    giverKeywords: [G("조직관리", "교대 근무 조직 관리 경험을 나눕니다."), G("동기부여", "현장 동기부여 프로그램을 설계했습니다.")],
    takerKeywords: [G("혁신", "안전 기술 혁신이 궁금합니다."), G("협업", "본사-현장 협업이 궁금합니다.")],
  },
  {
    id: "demo-u30", name: "문지혜", company: "현대모비스", department: "AX추진팀", position: "책임",
    giverKeywords: [G("AI/AX", "생성형 AI 업무 적용 가이드를 만들었습니다."), G("자기다움", "강점 기반 커리어 설계 워크숍을 운영합니다.")],
    takerKeywords: [G("성과관리", "AI 도입 성과 측정이 궁금합니다."), G("테니스", "동호회 활동이 궁금합니다.")],
  },
];
