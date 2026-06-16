import { Timestamp } from "firebase/firestore";

/** Giver 또는 Taker 키워드 1건 (키워드명 + 경험/궁금증 설명) */
export interface KeywordEntry {
  keyword: string;
  description: string;
}

/** users 컬렉션 문서 — 과정 참석 리더 프로필 */
export interface UserProfile {
  id: string; // Firebase Auth UID (데모 시드는 임의 ID)
  courseId: string;
  company: string;
  name: string;
  department: string;
  position: string;
  giverKeywords: KeywordEntry[]; // 나눌 수 있는 경험
  takerKeywords: KeywordEntry[]; // 배우고 싶은 영역
  privacyConsentAt: Timestamp | null;
  createdAt: Timestamp | null;
  isDemo?: boolean;
}

/** courses 컬렉션 문서 — 교육 과정 */
export interface Course {
  id: string;
  name: string;
  companies: string[];
  isActive: boolean;
}

/** sessions 컬렉션 문서 — 과정 내 교육 세션 */
export interface Session {
  id: string;
  courseId: string;
  module: number;
  day: number;
  title: string;
  startTime: string; // "09:00"
  endTime: string; // "10:30"
  instructor: string;
  order: number;
}

export type TeatimeStatus = "pending" | "accepted" | "declined";

/** teatimes 컬렉션 문서 — 티타임 제안 */
export interface Teatime {
  id: string;
  courseId: string;
  fromUserId: string;
  fromUserName: string;
  fromUserCompany: string;
  toUserId: string;
  toUserName: string;
  toUserCompany: string;
  message: string;
  status: TeatimeStatus;
  responseMessage: string;
  createdAt: Timestamp | null;
  respondedAt: Timestamp | null;
}

/** insights 컬렉션 문서 — 세션별 학습 인사이트 */
export interface Insight {
  id: string;
  courseId: string;
  userId: string;
  userName: string;
  sessionId: string;
  keyword: string;
  content: string;
  createdAt: Timestamp | null;
}
