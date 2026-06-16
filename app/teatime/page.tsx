"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  collection,
  doc,
  getDocs,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useSession, initialOf } from "@/lib/hooks";
import { Teatime } from "@/lib/types";
import Header from "@/components/Header";
import BottomNav from "@/components/BottomNav";

export default function TeatimePage() {
  const router = useRouter();
  const { loading, me } = useSession();
  const [sent, setSent] = useState<Teatime[]>([]);
  const [received, setReceived] = useState<Teatime[]>([]);
  const [busy, setBusy] = useState<string | null>(null);

  useEffect(() => {
    if (!loading && !me) router.replace("/");
  }, [loading, me, router]);

  const fetchAll = useCallback(async () => {
    if (!me) return;
    const [sentSnap, recvSnap] = await Promise.all([
      getDocs(query(collection(db, "teatimes"), where("fromUserId", "==", me.id))),
      getDocs(query(collection(db, "teatimes"), where("toUserId", "==", me.id))),
    ]);
    const toItems = (snap: typeof sentSnap) =>
      snap.docs
        .map((d) => ({ id: d.id, ...d.data() }) as Teatime)
        .sort(
          (a, b) => (b.createdAt?.toMillis() ?? 0) - (a.createdAt?.toMillis() ?? 0)
        );
    setSent(toItems(sentSnap));
    setReceived(toItems(recvSnap));
  }, [me]);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const respond = async (t: Teatime, status: "accepted" | "declined") => {
    const responseMessage =
      status === "accepted"
        ? prompt("수락 메시지를 입력하세요. (예: 물론이죠! 세션 쉬는 시간에 이야기 나눠요.)")
        : prompt("정중한 거절 사유를 입력하세요.");
    if (responseMessage === null) return;
    setBusy(t.id);
    try {
      await updateDoc(doc(db, "teatimes", t.id), {
        status,
        responseMessage: responseMessage.trim(),
        respondedAt: serverTimestamp(),
      });
      await fetchAll();
    } finally {
      setBusy(null);
    }
  };

  if (loading || !me) return null;
  const accepted = [...sent, ...received].filter((t) => t.status === "accepted");

  return (
    <div className="min-h-screen bg-slate-50 pb-24">
      <Header showBack />
      <main className="mx-auto max-w-2xl px-4 py-8">
        <h1 className="text-3xl font-bold tracking-widest text-blue-950">TEA TIME</h1>
        <p className="mt-1 text-sm text-slate-500">티타임 제안/수신 현황</p>
        <hr className="my-4 border-blue-950/20" />

        <div className="rounded-2xl bg-sky-50 p-4 text-sm leading-relaxed text-slate-600">
          관심있는 리더분을 탐색하고, 티타임을 제안해보세요. 제안받은 티타임은 내용을
          읽고 응답해주세요.
          <br />본 과정 기간 중에 혹은 과정 종료 후에도 티타임을 통해 유익한 시간을
          보내시기를 바랍니다. :)
        </div>

        <div className="mt-4 flex justify-end">
          <button
            onClick={fetchAll}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm text-slate-600 hover:bg-slate-100"
          >
            ⟳ 최신 데이터로 업데이트
          </button>
        </div>

        <section className="mt-4 rounded-2xl border border-slate-200 bg-white p-5">
          <p className="text-sm font-bold text-slate-700">티타임 진행 현황</p>
          <div className="mt-2 flex gap-2 text-xs">
            <span className="rounded-lg border border-slate-200 px-3 py-1.5">
              제안 {sent.length}건
            </span>
            <span className="rounded-lg border border-sky-200 bg-sky-50 px-3 py-1.5 text-sky-700">
              수신 {received.length}건
            </span>
            <span className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-emerald-700">
              성사 {accepted.length}건
            </span>
          </div>
        </section>

        {/* 내가 제안한 티타임 */}
        <h2 className="mt-8 text-sm font-bold text-slate-700">내가 제안한 티타임</h2>
        <div className="mt-2 space-y-3">
          {sent.length === 0 && (
            <div className="rounded-2xl bg-slate-100 p-6 text-center text-sm text-slate-400">
              아직 제안한 티타임이 없습니다.
              <br />
              <Link href="/library" className="mt-2 inline-block font-semibold text-blue-700 underline">
                LIBRARY에서 리더 탐색하기 →
              </Link>
            </div>
          )}
          {sent.map((t) => (
            <article key={t.id} className="rounded-2xl border border-slate-200 bg-white p-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 font-bold text-blue-950">
                    {initialOf(t.toUserName)}
                  </span>
                  <div>
                    <p className="font-bold text-slate-800">{t.toUserName}</p>
                    <p className="text-xs text-slate-400">{t.toUserCompany}</p>
                  </div>
                </div>
                <StatusBadge status={t.status} />
              </div>
              <div className="mt-3 rounded-xl bg-sky-50 p-3 text-sm">
                <p className="text-xs font-bold text-sky-700">나의 제안</p>
                <p className="mt-1 text-slate-700">{t.message}</p>
              </div>
              {t.responseMessage && (
                <div className="mt-2 rounded-xl bg-emerald-50 p-3 text-sm">
                  <p className="text-xs font-bold text-emerald-700">
                    {t.toUserName}님의 응답
                  </p>
                  <p className="mt-1 text-slate-700">{t.responseMessage}</p>
                </div>
              )}
            </article>
          ))}
        </div>

        {/* 내가 요청받은 티타임 */}
        <h2 className="mt-8 text-sm font-bold text-slate-700">
          내가 요청받은 티타임 ({received.length}건)
        </h2>
        <div className="mt-2 space-y-3">
          {received.length === 0 && (
            <div className="rounded-2xl bg-slate-100 p-6 text-center text-sm text-slate-400">
              아직 받은 제안이 없습니다.
            </div>
          )}
          {received.map((t) => (
            <article key={t.id} className="rounded-2xl border border-slate-200 bg-white p-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 font-bold text-blue-950">
                    {initialOf(t.fromUserName)}
                  </span>
                  <div>
                    <p className="font-bold text-slate-800">{t.fromUserName}</p>
                    <p className="text-xs text-slate-400">{t.fromUserCompany}</p>
                  </div>
                </div>
                {t.status === "pending" ? (
                  <div className="flex gap-2">
                    <button
                      onClick={() => respond(t, "accepted")}
                      disabled={busy === t.id}
                      className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-500 disabled:opacity-40"
                    >
                      수락
                    </button>
                    <button
                      onClick={() => respond(t, "declined")}
                      disabled={busy === t.id}
                      className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs text-slate-600 hover:bg-slate-100 disabled:opacity-40"
                    >
                      거절
                    </button>
                  </div>
                ) : (
                  <StatusBadge status={t.status} />
                )}
              </div>
              <div className="mt-3 rounded-xl bg-sky-50 p-3 text-sm">
                <p className="text-xs font-bold text-sky-700">{t.fromUserName}님의 제안</p>
                <p className="mt-1 text-slate-700">{t.message}</p>
              </div>
              {t.responseMessage && (
                <div className="mt-2 rounded-xl bg-emerald-50 p-3 text-sm">
                  <p className="text-xs font-bold text-emerald-700">내 응답</p>
                  <p className="mt-1 text-slate-700">{t.responseMessage}</p>
                </div>
              )}
            </article>
          ))}
        </div>
      </main>
      <BottomNav />
    </div>
  );
}

function StatusBadge({ status }: { status: Teatime["status"] }) {
  if (status === "accepted")
    return (
      <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700">
        수락함 ✓
      </span>
    );
  if (status === "declined")
    return (
      <span className="rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-500">
        거절됨
      </span>
    );
  return (
    <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-700">
      대기중
    </span>
  );
}
