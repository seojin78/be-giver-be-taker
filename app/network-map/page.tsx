"use client";

import { useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "@/lib/hooks";
import { keywordsOf } from "@/lib/sna";
import ForceGraph, { GraphLink, GraphNode } from "@/components/ForceGraph";
import Header from "@/components/Header";
import BottomNav from "@/components/BottomNav";

/**
 * NETWORK MAP — 사람·키워드 이분(bipartite) 그래프.
 * 사람 → 키워드 방향 화살표로 Giver(짙은 회색) / Taker(하늘색) 관계를 표현한다.
 */
export default function NetworkMapPage() {
  const router = useRouter();
  const { loading, me, peers } = useSession();

  useEffect(() => {
    if (!loading && !me) router.replace("/");
  }, [loading, me, router]);

  const { nodes, links } = useMemo(() => {
    const keywordSet = new Set<string>();
    for (const u of peers) for (const k of keywordsOf(u)) keywordSet.add(k);

    const nodes: GraphNode[] = [
      ...peers.map<GraphNode>((u) => ({
        id: `u:${u.id}`,
        label: u.name,
        kind: u.id === me?.id ? "me" : "person",
      })),
      ...Array.from(keywordSet).map<GraphNode>((k) => ({
        id: `k:${k}`,
        label: k,
        kind: "keyword",
      })),
    ];

    const links: GraphLink[] = [];
    for (const u of peers) {
      for (const g of u.giverKeywords ?? [])
        links.push({ source: `u:${u.id}`, target: `k:${g.keyword}`, kind: "giver" });
      for (const t of u.takerKeywords ?? [])
        links.push({ source: `u:${u.id}`, target: `k:${t.keyword}`, kind: "taker" });
    }
    return { nodes, links };
  }, [peers, me]);

  if (loading || !me) return null;

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 pb-20">
      <Header showBack />
      <main className="relative flex-1 p-4">
        <div className="absolute left-6 top-6 z-10 rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs shadow-sm">
          <p className="mb-2 font-bold tracking-widest text-slate-700">NETWORK MAP</p>
          <p className="flex items-center gap-2">
            <span className="inline-block h-0.5 w-6 bg-slate-600" /> GIVER
          </p>
          <p className="mt-1 flex items-center gap-2">
            <span className="inline-block h-0.5 w-6 bg-sky-400" /> TAKER
          </p>
        </div>
        <div className="h-[calc(100vh-180px)]">
          <ForceGraph nodes={nodes} links={links} width={1100} height={760} />
        </div>
      </main>
      <BottomNav />
    </div>
  );
}
