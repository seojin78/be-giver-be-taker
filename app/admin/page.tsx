"use client";

import { useState } from "react";
import { signInAnonymously } from "firebase/auth";
import { doc, writeBatch } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";
import { DEMO_COURSE, DEMO_SESSIONS, DEMO_USERS } from "@/lib/seed-data";

/**
 * 운영자용 데모 데이터 적재 페이지.
 * Firestore writeBatch는 호출당 500건 제한이 있으나 본 시드는 33건이므로 단일 배치로 처리한다.
 */
export default function AdminPage() {
  const [log, setLog] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);

  const append = (msg: string) => setLog((prev) => [...prev, msg]);

  const seed = async () => {
    if (busy) return;
    if (!confirm("데모 과정/세션/리더 30명 데이터를 생성(덮어쓰기)합니다. 진행할까요?"))
      return;
    setBusy(true);
    setLog([]);
    try {
      await signInAnonymously(auth);
      append("✓ 익명 인증 완료");

      const batch = writeBatch(db);
      batch.set(doc(db, "courses", DEMO_COURSE.id), {
        name: DEMO_COURSE.name,
        companies: DEMO_COURSE.companies,
        isActive: DEMO_COURSE.isActive,
      });
      for (const s of DEMO_SESSIONS) {
        const { id, ...data } = s;
        batch.set(doc(db, "sessions", id), data);
      }
      for (const u of DEMO_USERS) {
        const { id, ...data } = u;
        batch.set(doc(db, "users", id), {
          ...data,
          courseId: DEMO_COURSE.id,
          privacyConsentAt: null,
          createdAt: null,
          isDemo: true,
        });
      }
      await batch.commit();
      append(`✓ 과정 1건 / 세션 ${DEMO_SESSIONS.length}건 / 리더 ${DEMO_USERS.length}명 적재 완료`);
      append("→ 메인 화면에서 '데모 계정으로 입장'을 눌러 체험하세요.");
    } catch (e: any) {
      console.error(e);
      append(`✗ 실패: ${e?.message ?? e}`);
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="mx-auto max-w-xl px-4 py-12">
      <h1 className="text-2xl font-bold tracking-widest text-blue-950">ADMIN</h1>
      <p className="mt-1 text-sm text-slate-500">
        데모 데이터(30명 리더 네트워크)를 Firestore에 생성합니다.
      </p>
      <button onClick={seed} disabled={busy} className="btn-primary mt-6 w-full">
        {busy ? "생성 중..." : "데모 데이터 생성"}
      </button>
      <pre className="mt-6 whitespace-pre-wrap rounded-2xl bg-slate-900 p-4 text-xs text-emerald-300">
        {log.join("\n") || "대기 중..."}
      </pre>
    </main>
  );
}
