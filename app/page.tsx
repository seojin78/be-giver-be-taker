"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { signInAnonymously } from "firebase/auth";
import {
  collection,
  doc,
  getDoc,
  getDocs,
  serverTimestamp,
  setDoc,
} from "firebase/firestore";
import { auth, db } from "@/lib/firebase";
import { Course } from "@/lib/types";
import { DEMO_COURSE } from "@/lib/seed-data";

/**
 * 입장(로그인) 화면.
 * 참조 서비스와 동일하게 과정 선택 → 회사 선택 → 성명 입력 → 개인정보 동의 →
 * Firebase 익명 인증으로 입장하는 무비밀번호(passwordless) 플로우를 채택한다.
 * 단기 교육 과정용 앱 특성상 OAuth보다 진입 마찰이 낮은 방식이 적합하다.
 */
export default function LoginPage() {
  const router = useRouter();
  const [courses, setCourses] = useState<Course[]>([]);
  const [courseId, setCourseId] = useState("");
  const [company, setCompany] = useState("");
  const [name, setName] = useState("");
  const [agreed, setAgreed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    getDocs(collection(db, "courses")).then((snap) =>
      setCourses(snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Course))
    );
  }, []);

  const selectedCourse = courses.find((c) => c.id === courseId);
  const canSubmit = courseId && company && name.trim().length > 0 && agreed;

  const enter = async () => {
    if (!canSubmit || busy) return;
    setBusy(true);
    setError("");
    try {
      const cred = await signInAnonymously(auth);
      const uid = cred.user.uid;
      const ref = doc(db, "users", uid);
      const existing = await getDoc(ref);
      await setDoc(
        ref,
        {
          courseId,
          company,
          name: name.trim(),
          department: existing.data()?.department ?? "",
          position: existing.data()?.position ?? "",
          giverKeywords: existing.data()?.giverKeywords ?? [],
          takerKeywords: existing.data()?.takerKeywords ?? [],
          privacyConsentAt: serverTimestamp(),
          createdAt: existing.data()?.createdAt ?? serverTimestamp(),
        },
        { merge: true }
      );
      const hasKeywords = (existing.data()?.giverKeywords?.length ?? 0) > 0;
      router.replace(hasKeywords ? "/home" : "/profile");
    } catch (e) {
      console.error(e);
      setError("입장에 실패했습니다. 잠시 후 다시 시도해 주세요.");
    } finally {
      setBusy(false);
    }
  };

  const enterDemo = async () => {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const cred = await signInAnonymously(auth);
      const uid = cred.user.uid;
      await setDoc(
        doc(db, "users", uid),
        {
          courseId: DEMO_COURSE.id,
          company: "현대자동차",
          name: "김철수",
          department: "전동화개발팀",
          position: "팀장",
          giverKeywords: [
            { keyword: "리더십", description: "10년차 팀 리딩 경험을 나눕니다." },
            { keyword: "전략", description: "신사업 전략 수립 경험이 있습니다." },
            { keyword: "독서", description: "연 50권 독서 루틴을 공유합니다." },
          ],
          takerKeywords: [
            { keyword: "AI/AX", description: "업무 AI 도입이 궁금합니다." },
            { keyword: "재테크", description: "자산 배분이 궁금합니다." },
          ],
          privacyConsentAt: serverTimestamp(),
          createdAt: serverTimestamp(),
          isDemo: true,
        },
        { merge: true }
      );
      router.replace("/home");
    } catch (e) {
      console.error(e);
      setError("데모 입장에 실패했습니다. /admin 에서 데모 데이터를 먼저 생성했는지 확인해 주세요.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="constellation flex min-h-screen flex-col items-center px-4 py-12 text-white">
      <div className="mb-8 flex flex-col items-center gap-3">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-500/30 text-2xl">
          ❄
        </div>
        <h1 className="text-4xl font-bold">
          be Giver <span className="text-sky-300">be Taker</span>
        </h1>
        <p className="text-xs tracking-widest text-slate-300">로그인</p>
      </div>

      <section className="card-glass w-full max-w-sm space-y-4 p-6">
        <label className="block">
          <span className="mb-1 block text-xs text-slate-300">과정 선택</span>
          <select
            value={courseId}
            onChange={(e) => {
              setCourseId(e.target.value);
              setCompany("");
            }}
            className="w-full rounded-xl bg-white px-3 py-3 text-slate-800"
          >
            <option value="">과정을 선택하세요</option>
            {courses.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </label>

        <label className="block">
          <span className="mb-1 block text-xs text-slate-300">회사</span>
          <select
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            disabled={!selectedCourse}
            className="w-full rounded-xl bg-white px-3 py-3 text-slate-800 disabled:opacity-50"
          >
            <option value="">회사를 선택하세요</option>
            {selectedCourse?.companies.map((co) => (
              <option key={co} value={co}>
                {co}
              </option>
            ))}
          </select>
        </label>

        <label className="block">
          <span className="mb-1 block text-xs text-slate-300">성명</span>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="이름을 입력하세요"
            className="w-full rounded-xl bg-white px-3 py-3 text-slate-800"
          />
        </label>

        <div className="rounded-xl border border-white/15 bg-white/5 p-4 text-xs leading-relaxed text-slate-300">
          <p className="mb-2 font-semibold text-white">🛡 개인정보 처리 안내</p>
          <p>수집 목적: 사용자 식별 및 서비스 제공</p>
          <p>수집 정보: 소속, 성명, 담당조직, 직책, 관심사</p>
          <p>보유 기간: 과정 종료 후 7일 이내 파기</p>
          <p>제3자 제공: 해당 없음</p>
        </div>

        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={agreed}
            onChange={(e) => setAgreed(e.target.checked)}
            className="h-4 w-4"
          />
          개인정보 수집 및 이용에 동의합니다.{" "}
          <span className="text-red-400">(필수)</span>
        </label>

        {error && <p className="text-sm text-red-300">{error}</p>}

        <button onClick={enter} disabled={!canSubmit || busy} className="btn-primary w-full">
          {busy ? "입장 중..." : "입장하기"}
        </button>
      </section>

      <section className="card-glass mt-6 w-full max-w-sm p-6 text-center">
        <p className="mb-1 text-sm font-semibold tracking-widest text-sky-300">⚗ DEMO</p>
        <p className="mb-4 text-xs text-slate-300">
          가입 없이 앱을 체험해 보세요
          <br />
          30명이 참여한 실제 데이터로 구성됩니다
        </p>
        <button
          onClick={enterDemo}
          disabled={busy}
          className="w-full rounded-xl border border-sky-400/40 py-3 text-sm font-semibold text-sky-200 transition hover:bg-sky-400/10"
        >
          데모 계정으로 입장
        </button>
      </section>
    </main>
  );
}
