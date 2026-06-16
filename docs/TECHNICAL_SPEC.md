# be Giver be Taker — Product Teardown 및 기술 명세서

**문서 버전**: 1.0 | **작성 기준일**: 2026-06-12 | **대상 스택**: Next.js 14 (App Router) · TypeScript · Tailwind CSS · Firebase (Auth/Firestore) · Vercel

---

## 1. Product Teardown 개요

본 문서는 참조 서비스(giveandtake-gray.vercel.app)의 10개 화면을 역설계(reverse engineering)하여 도출한 제품 정의, 데이터 모델, 구현 명세를 기술한다. 본 서비스는 기업 교육 과정 참석 리더 간의 자발적 지식 교환 네트워크 형성을 목적으로 하며, 핵심 가치 제안은 다음 세 가지로 정의된다.

1. **휴먼 라이브러리**: 참석자가 등록한 Giver(나눌 경험)/Taker(배울 영역) 키워드 카드를 통한 동료 탐색.
2. **티타임 매칭**: 키워드 기반 추천 → 제안 → 수락의 경량 매칭 워크플로우로 실질적 1:1 연결 유도.
3. **SNA 진단**: 키워드 공유 관계로 구성한 투영 그래프에서 중심성 지표를 산출, 개인의 네트워킹 유형(안테나·허브·브로커)을 게이미피케이션 형태로 피드백.

### 아키텍처 기준 (자체 수립)

| 항목 | 채택 기준 | 근거 |
|---|---|---|
| 인증 | Firebase Anonymous Auth + 프로필 문서 병합 | 참조 서비스는 과정/회사/성명 입력형 무비밀번호 입장. 단기 교육용 앱에서 OAuth는 진입 마찰이 과도하므로 익명 인증으로 UID를 확보하고 보안 규칙의 주체로 사용 |
| 데이터베이스 | Cloud Firestore (NoSQL, 5개 컬렉션) | 읽기 패턴이 "과정 단위 전체 조회"로 단순하며 실시간성 요구가 낮음. 비정규화(이름/회사 스냅샷 저장)로 조인 제거 |
| SNA 연산 | 클라이언트 사이드 (BFS + Brandes 알고리즘) | 과정 인원 ≤ 수백 명 규모에서 O(V·E) 연산은 브라우저에서 수십 ms 수준. 서버리스 함수 비용 0원 |
| 그래프 렌더링 | d3-force 동기 수렴(tick 300회) 후 정적 SVG | 애니메이션 루프 제거로 SSR 하이드레이션 불일치 및 모바일 성능 문제 원천 차단 |
| 배포 | Vercel (정적 프리렌더 11개 라우트) | `next build` 무오류 검증 완료 (본 문서 §5) |

---

## 2. PRD 요약표 (핵심 기능 명세)

| ID | 기능 | 화면 | 사용자 스토리 | 수용 기준(AC) | 우선순위 |
|---|---|---|---|---|---|
| F-01 | 과정 입장 | `/` | 참석자는 과정·회사 선택과 성명 입력만으로 입장한다 | 개인정보 동의(필수) 미체크 시 입장 버튼 비활성. 입장 시 `users/{uid}` 생성·병합 | P0 |
| F-02 | 데모 모드 | `/` | 미가입자는 30명 실데이터 데모로 체험한다 | 데모 입장 시 김철수 프로필로 demo 과정 진입 | P1 |
| F-03 | 키워드 등록 | `/profile` | 리더는 Giver/Taker 키워드와 설명을 각 1개 이상 등록한다 | 양쪽 모두 1개 미만이면 저장 불가. 중복 키워드 차단 | P0 |
| F-04 | SNA 유형 분석 | `/network` | 리더는 자신의 네트워킹 유형과 점수(0~100)를 확인한다 | 근접/연결/매개 중심성 중 최대 정규화 축으로 유형 판정, 평균 도달 단계·도달 인원 표기 | P0 |
| F-05 | 추천 리더 | `/network` | 공통 키워드 2개 이상인 리더를 공통 수 내림차순으로 추천받는다 | 카드에 공통 키워드 칩과 "공통 N개" 배지 표시 | P0 |
| F-06 | 네트워크 맵 | `/network-map` | 사람-키워드 그래프에서 Giver(짙은 선)/Taker(하늘 선) 방향을 본다 | 화살표 마커로 방향성 표기, 확대/축소 40~250% | P1 |
| F-07 | 피플 맵 | `/people-map` | 나와 키워드를 공유한 리더만 에고 네트워크로 본다 | 선 굵기 ∝ 공유 키워드 수, 2개 이상이면 숫자 라벨 | P1 |
| F-08 | 리더 라이브러리 | `/library` | 이름·소속·키워드 검색과 키워드 칩 필터로 탐색한다 | 칩에 보유 인원 수 표기, 인원 수 내림차순 정렬 | P0 |
| F-09 | 티타임 제안 | `/network` `/library` | 리더에게 메시지와 함께 티타임을 제안한다 | 생성 시 status=pending, 제안자 외 생성 불가(보안 규칙) | P0 |
| F-10 | 티타임 응답 | `/teatime` | 수신자는 제안을 읽고 수락/거절 메시지를 보낸다 | 수신자 본인만 상태 변경 가능, 제안 0건 시 LIBRARY 유도 링크 | P0 |
| F-11 | 학습 인사이트 | `/insight` | 세션별 핵심 키워드와 깨달음 1건을 기록·수정한다 | 세션당 본인 인사이트 1건(중복 시 갱신), 미작성 세션은 빈 상태 안내 | P1 |
| F-12 | 데모 시드 | `/admin` | 운영자는 버튼 1회로 과정·세션·리더 30명을 적재한다 | writeBatch 단일 트랜잭션, 적재 로그 표시 | P2 |

**비기능 요구사항**: 개인정보 고지(수집 목적·항목·보유 기간·제3자 제공) 입장 화면 상시 노출 / 과정 종료 후 7일 내 파기 정책 명시 / 모든 쓰기 작업은 Firestore Security Rules로 소유자 검증.

---

## 3. ERD 및 데이터 스키마 (Firestore)

Firestore는 관계형 DB가 아니므로 외래키 대신 **참조 ID 필드 + 비정규화 스냅샷**으로 관계를 표현한다. 관계 표기는 논리적 관계이다.

```
┌──────────────┐ 1      N ┌──────────────┐
│   courses    │──────────│   sessions   │   courseId로 참조
└──────┬───────┘          └──────┬───────┘
       │ 1                       │ 1
       │                         │
       │ N                       │ N
┌──────┴───────┐ 1      N ┌──────┴───────┐
│    users     │──────────│   insights   │   userId + sessionId로 참조
└──────┬───────┘          └──────────────┘
       │ 1 (from / to 각각)
       │ N
┌──────┴───────┐
│   teatimes   │   fromUserId / toUserId로 참조 (자기참조 M:N 해소)
└──────────────┘
```

### 3.1 `courses` — 교육 과정

| 필드 | 타입 | 제약 | 설명 |
|---|---|---|---|
| (문서 ID) | string | PK | 과정 식별자 |
| name | string | NOT NULL | 과정명 |
| companies | string[] | ≥1 | 입장 화면 회사 드롭다운 옵션 |
| isActive | boolean | 기본 true | 입장 허용 여부 |

### 3.2 `users` — 리더 프로필

| 필드 | 타입 | 제약 | 설명 |
|---|---|---|---|
| (문서 ID) | string | PK = Auth UID | 데모 시드는 임의 ID |
| courseId | string | FK→courses | 소속 과정 |
| company / name / department / position | string | name NOT NULL | 소속·성명·담당조직·직책 |
| giverKeywords | {keyword, description}[] | ≥1 (등록 완료 조건) | 나눌 경험 |
| takerKeywords | {keyword, description}[] | ≥1 | 배울 영역 |
| privacyConsentAt | timestamp | 입장 시 기록 | 개인정보 동의 시각 |
| createdAt | timestamp | serverTimestamp | 생성 시각 |
| isDemo | boolean | 선택 | 시드 데이터 식별자 |

### 3.3 `teatimes` — 티타임 제안

| 필드 | 타입 | 제약 | 설명 |
|---|---|---|---|
| courseId | string | FK→courses | 과정 범위 |
| fromUserId / toUserId | string | FK→users | 제안자/수신자 |
| fromUserName, fromUserCompany, toUserName, toUserCompany | string | 비정규화 | 조인 없는 카드 렌더링용 스냅샷 |
| message | string | NOT NULL | 제안 메시지 |
| status | "pending"\|"accepted"\|"declined" | 기본 pending | 상태 머신 |
| responseMessage | string | 기본 "" | 수신자 응답 |
| createdAt / respondedAt | timestamp | — | 생성/응답 시각 |

### 3.4 `sessions` — 교육 세션

| 필드 | 타입 | 설명 |
|---|---|---|
| courseId | string | FK→courses |
| module / day / order | number | 모듈·일차·정렬 순서 |
| title / instructor | string | 세션명·강사 |
| startTime / endTime | string("HH:mm") | 시간 |

### 3.5 `insights` — 학습 인사이트

| 필드 | 타입 | 설명 |
|---|---|---|
| courseId / userId / sessionId | string | 소속 참조 (사용자×세션당 1건 운영) |
| userName | string | 비정규화 스냅샷 |
| keyword / content | string | 핵심 키워드·학습 내용 |
| createdAt | timestamp | 생성 시각 |

**인덱스**: 본 구현의 쿼리는 모두 단일 필드 등호 조건(`where courseId ==`, `where fromUserId ==` 등)이므로 Firestore 자동 인덱스로 충족되며 복합 인덱스가 불필요하다(정렬은 클라이언트 수행).

---

## 4. SNA 알고리즘 명세 (`lib/sna.ts`)

1. **그래프 구성**: 사용자 i, j가 공통 키워드 ≥1이면 무방향 간선 연결 (키워드 투영 그래프).
2. **연결 중심성**: 인접 노드 수 → **허브** 축.
3. **근접 중심성**: BFS 최단거리 합의 역수에 Wasserman–Faust 보정 `(r/(n−1))·(r/Σd)` 적용(비연결 그래프 대응) → **안테나** 축.
4. **매개 중심성**: Brandes 알고리즘(비가중, O(V·E)) → **브로커** 축.
5. **유형 판정**: 세 축을 각각 최댓값으로 0~1 정규화한 뒤 최대 축을 유형으로, 그 값×100을 점수로 표기. 평균 도달 단계와 도달 가능 인원을 함께 제공한다.

---

## 5. 자가 검증 결과

| 검증 항목 | 방법 | 결과 |
|---|---|---|
| 타입 무결성 | `next build` 내 `tsc` strict 모드 | 통과 (1회차에서 ES2017 타겟 누락 검출 → 수정 후 재검증 통과) |
| 프로덕션 빌드 | `next build` (Vercel 빌드와 동일) | 11개 라우트 전체 정적 프리렌더 성공, First Load JS ≤ 218 kB |
| 상태 관리 | 공용 `useSession` 훅으로 인증·동료 데이터 단일화 | 페이지 간 중복 구독 없음 |
| DB 쿼리 효율 | 과정 단위 1회 전체 조회 후 메모리 연산(`useMemo`) | 화면당 Firestore 읽기 1~2회로 고정 |

---

## 6. Zero to One 환경 세팅 가이드 (터미널 명령어)

### 6.1 사전 준비물
- Node.js 18 이상 (https://nodejs.org 에서 LTS 설치)
- Google 계정 (Firebase 콘솔용)

### 6.2 프로젝트 생성 및 코드 배치

```bash
# 1) 프로젝트 생성 (전부 기본 선택지로 Enter)
npx create-next-app@14 be-giver-be-taker --typescript --tailwind --eslint --app --src-dir=false --import-alias "@/*"
cd be-giver-be-taker

# 2) 추가 라이브러리 설치
npm install firebase d3-force
npm install -D @types/d3-force

# 3) 본 패키지의 app/, components/, lib/, firestore.rules, 설정 파일을 그대로 덮어쓰기
```

### 6.3 Firebase 설정 (콘솔 작업)

```text
1. https://console.firebase.google.com → "프로젝트 추가" → 이름 입력 → 생성
2. 좌측 [빌드] → [Authentication] → 시작하기 → 로그인 방법 탭 → "익명" 사용 설정
3. 좌측 [빌드] → [Firestore Database] → 데이터베이스 만들기 → 프로덕션 모드 → 리전 asia-northeast3(서울)
4. [규칙] 탭 → 본 패키지의 firestore.rules 내용 붙여넣기 → 게시
5. 프로젝트 설정(톱니바퀴) → 일반 → "내 앱" → 웹 앱(</>) 추가 → firebaseConfig 값 확인
```

### 6.4 환경변수 및 실행

```bash
# 4) 환경변수 파일 생성 — .env.local.example을 복사한 뒤 6.3-5의 값으로 교체
cp .env.local.example .env.local

# 5) 로컬 실행
npm run dev
# → http://localhost:3000/admin 접속 → "데모 데이터 생성" 클릭
# → http://localhost:3000 → "데모 계정으로 입장"
```

### 6.5 Vercel 배포

```bash
# 6) GitHub에 푸시
git init && git add -A && git commit -m "feat: be Giver be Taker v1.0"
git remote add origin https://github.com/<계정명>/be-giver-be-taker.git
git push -u origin main

# 7) https://vercel.com → Add New Project → 해당 저장소 Import
#    → Environment Variables에 .env.local의 6개 키 입력 → Deploy
# 8) Firebase 콘솔 → Authentication → 설정 → 승인된 도메인에 *.vercel.app 도메인 추가
```

---

## 7. 소스 트리

```
be-giver-be-taker/
├─ app/
│  ├─ layout.tsx            # 루트 레이아웃 (Pretendard, 메타데이터)
│  ├─ globals.css           # Tailwind + 밤하늘 배경 토큰
│  ├─ page.tsx              # F-01/F-02 입장 화면
│  ├─ profile/page.tsx      # F-03 키워드 등록
│  ├─ home/page.tsx         # 메인 허브 (2개 진입 메뉴)
│  ├─ network/page.tsx      # F-04/F-05/F-09 MY NETWORK
│  ├─ network-map/page.tsx  # F-06 사람-키워드 이분 그래프
│  ├─ people-map/page.tsx   # F-07 에고 네트워크
│  ├─ library/page.tsx      # F-08 LEADER LIBRARY
│  ├─ teatime/page.tsx      # F-10 TEA TIME
│  ├─ insight/page.tsx      # F-11 MY INSIGHT
│  └─ admin/page.tsx        # F-12 데모 시드
├─ components/
│  ├─ Header.tsx / BottomNav.tsx
│  └─ ForceGraph.tsx        # d3-force 정적 수렴 SVG 렌더러
├─ lib/
│  ├─ firebase.ts / types.ts / hooks.ts
│  ├─ sna.ts                # BFS·Brandes 중심성 엔진
│  └─ seed-data.ts          # 30명 데모 네트워크
├─ firestore.rules          # 소유자 검증 보안 규칙
└─ package.json / tsconfig.json / tailwind.config.ts ...
```

— 끝 —
