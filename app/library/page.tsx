"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useSession, initialOf } from "@/lib/hooks";
import { keywordsOf } from "@/lib/sna";
import Header from "@/components/Header";
import BottomNav from "@/components/BottomNav";

/** LEADER LIBRARY — 휴먼 라이브러리. 이름/소속/키워드 검색과 키워드 필터 제공 */
export default function LibraryPage() {
  const router = useRouter();
  const { loading, me, peers, reload } = useSession();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<string>("전체");

  useEffect(() => {
    if (!loading && !me) router.replace("/");
  }, [loading, me, router]);

  /** 키워드별 보유 인원 수 (내림차순) */
  const keywordCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const u of peers)
      for (const k of keywordsOf(u)) counts.set(k, (counts.get(k) ?? 0) + 1);
    return Array.from(counts.entries()).sort((a, b) => b[1] - a[1]);
  }, [peers]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return peers.filter((u) => {
      const inFilter = filter === "전체" || keywordsOf(u).includes(filter);
      if (!inFilter) return false;
      if (!q) return true;
      const haystack = [u.name, u.company, u.department, ...keywordsOf(u)]
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [peers, search, filter]);

  if (loading || !me) return null;

  return (
    <div className="min-h-screen bg-slate-50 pb-24">
      <Header showBack />
      <main className="mx-auto max-w-5xl px-4 py-8">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-widest text-blue-950">
              LEADER LIBRARY
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              관심사 등록 완료 리더 · {peers.length}명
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

        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="🔍 이름, 소속, 키워드로 검색..."
          className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm"
        />

        <p className="mt-4 text-xs text-slate-500">키워드로 필터</p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          <button
            onClick={() => setFilter("전체")}
            className={`chip ${filter === "전체" ? "chip-active" : ""}`}
          >
            전체
          </button>
          {keywordCounts.map(([k, n]) => (
            <button
              key={k}
              onClick={() => setFilter(k)}
              className={`chip ${filter === k ? "chip-active" : ""}`}
            >
              #{k} <span className="opacity-60">{n}</span>
            </button>
          ))}
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((u) => (
            <article
              key={u.id}
              className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-lg font-bold text-blue-950">
                  {initialOf(u.name)}
                </span>
                <div>
                  <p className="text-xs text-slate-400">
                    {u.company}
                    <br />
                    {u.department}
                  </p>
                  <p className="font-bold text-slate-800">{u.name}</p>
                  <p className="text-xs text-slate-400">{u.position}</p>
                </div>
              </div>

              <p className="mt-4 text-[10px] font-bold tracking-widest text-slate-500">
                GIVER <span className="font-normal">· 도움을 드릴 수 있어요.</span>
              </p>
              <div className="mt-1 space-y-1.5">
                {(u.giverKeywords ?? []).map((g) => (
                  <div key={g.keyword} className="rounded-xl bg-slate-50 p-3">
                    <p className="text-xs font-bold text-blue-900">#{g.keyword}</p>
                    <p className="mt-0.5 text-xs text-slate-600">{g.description}</p>
                  </div>
                ))}
              </div>

              <p className="mt-4 text-[10px] font-bold tracking-widest text-sky-600">
                TAKER <span className="font-normal">· 도움을 받고 싶어요.</span>
              </p>
              <div className="mt-1 space-y-1.5">
                {(u.takerKeywords ?? []).map((t) => (
                  <div key={t.keyword} className="rounded-xl bg-sky-50 p-3">
                    <p className="text-xs font-bold text-sky-700">#{t.keyword}</p>
                    <p className="mt-0.5 text-xs text-slate-600">{t.description}</p>
                  </div>
                ))}
              </div>
            </article>
          ))}
          {filtered.length === 0 && (
            <p className="col-span-full rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-400">
              조건에 맞는 리더가 없습니다. 검색어나 필터를 바꿔 보세요.
            </p>
          )}
        </div>
      </main>
      <BottomNav />
    </div>
  );
}
