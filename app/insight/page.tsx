"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  addDoc,
  collection,
  doc,
  getDocs,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useSession } from "@/lib/hooks";
import { Insight, Session } from "@/lib/types";
import Header from "@/components/Header";

/** MY INSIGHT — 참여한 세션별로 핵심 키워드와 학습 내용을 기록 */
export default function InsightPage() {
  const router = useRouter();
  const { loading, me } = useSession();
  const [sessions, setSessions] = useState<Session[]>([]);
  const [insights, setInsights] = useState<Map<string, Insight>>(new Map());
  const [editing, setEditing] = useState<string | null>(null);
  const [keyword, setKeyword] = useState("");
  const [content, setContent] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!loading && !me) router.replace("/");
  }, [loading, me, router]);

  const fetchAll = useCallback(async () => {
    if (!me) return;
    const [sessSnap, insSnap] = await Promise.all([
      getDocs(query(collection(db, "sessions"), where("courseId", "==", me.courseId))),
      getDocs(query(collection(db, "insights"), where("userId", "==", me.id))),
    ]);
    setSessions(
      sessSnap.docs
        .map((d) => ({ id: d.id, ...d.data() }) as Session)
        .sort((a, b) => a.order - b.order)
    );
    const map = new Map<string, Insight>();
    for (const d of insSnap.docs) {
      const ins = { id: d.id, ...d.data() } as Insight;
      map.set(ins.sessionId, ins);
    }
    setInsights(map);
  }, [me]);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const startEdit = (sessionId: string) => {
    const existing = insights.get(sessionId);
    setKeyword(existing?.keyword ?? "");
    setContent(existing?.content ?? "");
    setEditing(sessionId);
  };

  const save = async (sessionId: string) => {
    if (!me || !keyword.trim() || !content.trim()) return;
    setBusy(true);
    try {
      const existing = insights.get(sessionId);
      if (existing) {
        await updateDoc(doc(db, "insights", existing.id), {
          keyword: keyword.trim(),
          content: content.trim(),
        });
      } else {
        await addDoc(collection(db, "insights"), {
          courseId: me.courseId,
          userId: me.id,
          userName: me.name,
          sessionId,
          keyword: keyword.trim(),
          content: content.trim(),
          createdAt: serverTimestamp(),
        });
      }
      setEditing(null);
      await fetchAll();
    } finally {
      setBusy(false);
    }
  };

  if (loading || !me) return null;

  return (
    <div className="min-h-screen bg-slate-50 pb-24">
      <Header showBack />
      <main className="mx-auto max-w-2xl px-4 py-8">
        <h1 className="text-3xl font-bold tracking-widest text-blue-950">MY INSIGHT</h1>
        <p className="mt-1 text-sm text-slate-500">
          참여한 세션별로 핵심 키워드와 학습 내용을 기록해보세요.
        </p>
        <hr className="my-4 border-blue-950/20" />

        <div className="space-y-4">
          {sessions.length === 0 && (
            <p className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-400">
              등록된 세션이 없습니다. 운영자에게 문의해 주세요.
            </p>
          )}
          {sessions.map((s) => {
            const ins = insights.get(s.id);
            const isEditing = editing === s.id;
            return (
              <article
                key={s.id}
                className={`rounded-2xl border bg-white p-5 ${
                  ins ? "border-sky-200 shadow-[0_-3px_0_0_#7dd3fc_inset]" : "border-slate-200"
                }`}
              >
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-[10px] font-bold tracking-widest text-sky-600">
                      MODULE {s.module} <span className="text-slate-300">·</span> DAY{" "}
                      {s.day}
                    </p>
                    <h2 className="mt-1 text-lg font-bold text-slate-800">{s.title}</h2>
                    <p className="mt-1 text-xs text-slate-400">
                      🕐 {s.startTime}-{s.endTime} &nbsp; 👤 {s.instructor}
                    </p>
                  </div>
                  <button
                    onClick={() => (isEditing ? setEditing(null) : startEdit(s.id))}
                    className="rounded-full border border-sky-200 bg-sky-50 p-2 text-sky-600 hover:bg-sky-100"
                    aria-label={ins ? "인사이트 수정" : "인사이트 추가"}
                  >
                    {ins ? "✎" : "＋"}
                  </button>
                </div>

                {!isEditing && ins && (
                  <div className="mt-4">
                    <p className="text-[10px] tracking-widest text-slate-400">
                      KEYWORD{" "}
                      <span className="ml-2 text-base font-bold tracking-normal text-sky-600">
                        {ins.keyword}
                      </span>
                    </p>
                    <p className="mt-1 text-sm text-slate-600">{ins.content}</p>
                  </div>
                )}
                {!isEditing && !ins && (
                  <p className="mt-4 text-sm italic text-slate-300">
                    ＋ 인사이트 키워드를 등록해주세요.
                  </p>
                )}

                {isEditing && (
                  <div className="mt-4 space-y-2">
                    <input
                      value={keyword}
                      onChange={(e) => setKeyword(e.target.value)}
                      placeholder="핵심 키워드 (예: 심리적 안전감)"
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                    />
                    <textarea
                      value={content}
                      onChange={(e) => setContent(e.target.value)}
                      placeholder="이 세션에서 깨달은 점을 적어 주세요."
                      rows={3}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                    />
                    <button
                      onClick={() => save(s.id)}
                      disabled={busy || !keyword.trim() || !content.trim()}
                      className="btn-primary w-full py-2 text-sm"
                    >
                      {busy ? "저장 중..." : "인사이트 저장"}
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </main>

      <nav className="fixed inset-x-0 bottom-0 z-20 flex justify-center gap-3 border-t border-slate-200 bg-white py-3">
        <span className="rounded-full bg-sky-100 px-5 py-2 text-xs font-bold tracking-widest text-sky-700">
          💡 MY INSIGHT
        </span>
      </nav>
    </div>
  );
}
