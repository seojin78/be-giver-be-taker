"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useSession, initialOf } from "@/lib/hooks";
import { computeSna, recommendLeaders, SNA_TYPE_META } from "@/lib/sna";
import Header from "@/components/Header";
import BottomNav from "@/components/BottomNav";

export default function MyNetworkPage() {
  const router = useRouter();
  const { loading, me, peers, reload } = useSession();
  const [requesting, setRequesting] = useState<string | null>(null);

  useEffect(() => {
    if (!loading && !me) router.replace("/");
  }, [loading, me, router]);

  const sna = useMemo(() => (peers.length > 0 ? computeSna(peers) : null), [peers]);
  const myResult = me && sna ? sna.get(me.id) : undefined;
  const recommended = useMemo(
    () => (me ? recommendLeaders(me, peers, 2) : []),
    [me, peers]
  );

  const requestTeatime = async (toId: string, toName: string, toCompany: string) => {
    if (!me) return;
    const message = prompt(`${toName}님께 보낼 티타임 제안 메시지를 입력하세요.`);
    if (!message || !message.trim()) return;
    setRequesting(toId);
    try {
      await addDoc(collection(db, "teatimes"), {
        courseId: me.courseId,
        fromUserId: me.id,
        fromUserName: me.name,
        fromUserCompany: me.company,
        toUserId: toId,
        toUserName: toName,
        toUserCompany: toCompany,
        message: message.trim(),
        status: "pending",
        responseMessage: "",
        createdAt: serverTimestamp(),
        respondedAt: null,
      });
      alert("티타임을 제안했습니다. TEA TIME 탭에서 확인할 수 있습니다.");
    } finally {
      setRequesting(null);
    }
  };

  if (loading || !me) return null;
  const meta = myResult ? SNA_TYPE_META[myResult.type] : null;

  return (
    <div className="min-h-screen bg-slate-50 pb-24">
      <Header showBack />
      <main className="mx-auto max-w-2xl px-4 py-8">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-widest text-blue-950">
              MY NETWORK
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              {me.name}님의 소셜 네트워크 분석
            </p>
          </div>
          <button
            onClick={reload}
            aria-label="새로고침"
            className="rounded-full border border-slate-200 p-2 text-slate-500 hover:bg-slate-100"
          >
            ⟳
          </button>
        </div>
        <hr className="my-4 border-blue-950/20" />

        {/* SNA 개념 설명 */}
        <section className="mb-4">
          <h2 className="mb-3 flex items-center gap-2 font-bold text-blue-950">
            📊 SNA <span className="text-xs font-normal text-slate-400">(Social Network Analysis)</span> 유형 분석
          </h2>
          <div className="rounded-2xl border border-slate-200 bg-white p-5 text-sm leading-relaxed text-slate-600">
            <p>
              소셜 네트워크 분석이란 사람/객체간의 속성(나이, 성별 등)보다는 그들 간의{" "}
              <b>&apos;관계(Relationship)&apos;와 &apos;구조(Structure)&apos;</b>에
              집중하여 사회적 현상을 정량적으로 분석하는 기법입니다.
            </p>
            <p className="mt-2">
              점(Node)과 선(Link)으로 이루어진 데이터를 통해 집단 내의 정보 흐름이나
              권력 지도를 시각화하고 통계적으로 확인합니다.
            </p>
            {myResult && (
              <p className="mt-2">
                리더님께서 입력한 관심사와 본 과정에 참여한 리더분들이 입력한 관심사
                간의 데이터를 종합 분석한 결과, <b>{me.name}</b>님의 네트워크 유형은{" "}
                <b>{myResult.type}</b> 유형입니다.
              </p>
            )}
          </div>
        </section>

        {/* 유형 결과 카드 */}
        {myResult && meta && (
          <section className="rounded-2xl border border-indigo-100 bg-indigo-50/60 p-6">
            <div className="flex items-center gap-4">
              <span className="text-4xl">{meta.icon}</span>
              <div>
                <p className="text-xs text-indigo-500">{meta.axis}</p>
                <p className="text-2xl font-bold text-indigo-950">
                  {myResult.type} 유형 {myResult.score}
                  <span className="text-sm font-normal text-slate-400"> /100</span>
                </p>
                <p className="text-xs text-slate-500">
                  평균 {myResult.avgDistance}단계 거리 · {myResult.reachable}명 도달 가능
                </p>
              </div>
            </div>
            <hr className="my-4 border-indigo-200" />
            <p className="text-sm font-bold text-slate-700">
              리더님은 {meta.axis.split(" ")[0]}이 높은 {myResult.type}형 리더입니다.
            </p>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">{meta.summary}</p>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">{meta.analogy}</p>
          </section>
        )}

        {/* 추천 리더 */}
        <section className="mt-8">
          <h2 className="flex items-center gap-2 font-bold text-blue-950">
            ☆ 네트워크 추천 리더
            <span className="rounded-full border border-blue-200 bg-blue-50 px-2 py-0.5 text-[10px] text-blue-700">
              연결 키워드 2개 이상
            </span>
          </h2>
          <p className="mt-2 text-sm text-slate-500">
            {me.name}님과 공통 키워드가 2개 이상인 리더입니다. 버튼을 눌러 티타임을
            요청해보세요.
          </p>
          <div className="mt-3 space-y-3">
            {recommended.length === 0 && (
              <p className="rounded-2xl border border-slate-200 bg-white p-5 text-center text-sm text-slate-400">
                아직 공통 키워드 2개 이상인 리더가 없습니다. 프로필에서 키워드를 더
                등록해 보세요.
              </p>
            )}
            {recommended.map(({ user, shared }) => (
              <div
                key={user.id}
                className="rounded-2xl border border-slate-200 bg-white p-5"
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 font-bold text-blue-950">
                    {initialOf(user.name)}
                  </span>
                  <div className="flex-1">
                    <p className="text-xs text-slate-400">
                      {user.company} · {user.department}
                    </p>
                    <p className="font-bold text-slate-800">
                      {user.name}{" "}
                      <span className="ml-1 rounded-full bg-blue-900 px-2 py-0.5 text-[10px] text-white">
                        공통 {shared.length}개
                      </span>
                    </p>
                    <p className="text-xs text-slate-400">{user.position}</p>
                  </div>
                  <button
                    onClick={() => requestTeatime(user.id, user.name, user.company)}
                    disabled={requesting === user.id}
                    className="rounded-xl border border-blue-200 px-4 py-2 text-sm font-semibold text-blue-800 hover:bg-blue-50 disabled:opacity-40"
                  >
                    티타임 요청
                  </button>
                </div>
                <p className="mt-3 text-xs text-slate-400">공통 키워드</p>
                <div className="mt-1 flex flex-wrap gap-1.5">
                  {shared.map((k) => (
                    <span key={k} className="chip">
                      #{k}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>
      <BottomNav />
    </div>
  );
}
