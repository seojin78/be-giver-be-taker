"use client";

import { useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "@/lib/hooks";
import { sharedKeywords } from "@/lib/sna";
import ForceGraph, { GraphLink, GraphNode } from "@/components/ForceGraph";
import Header from "@/components/Header";
import BottomNav from "@/components/BottomNav";

/**
 * PEOPLE MAP — 나를 중심으로 공통 키워드가 1개 이상인 리더만 표시하는
 * 에고 네트워크(ego network). 선이 굵을수록 공유 키워드 수가 많다.
 */
export default function PeopleMapPage() {
  const router = useRouter();
  const { loading, me, peers } = useSession();

  useEffect(() => {
    if (!loading && !me) router.replace("/");
  }, [loading, me, router]);

  const { nodes, links } = useMemo(() => {
    if (!me) return { nodes: [] as GraphNode[], links: [] as GraphLink[] };
    const related = peers
      .filter((u) => u.id !== me.id)
      .map((u) => ({ user: u, shared: sharedKeywords(me, u) }))
      .filter((r) => r.shared.length > 0);

    const nodes: GraphNode[] = [
      { id: `u:${me.id}`, label: me.name, kind: "me" },
      ...related.map<GraphNode>((r) => ({
        id: `u:${r.user.id}`,
        label: r.user.name,
        kind: "person",
      })),
    ];
    const links: GraphLink[] = related.map((r) => ({
      source: `u:${me.id}`,
      target: `u:${r.user.id}`,
      kind: "shared",
      weight: r.shared.length,
    }));
    return { nodes, links };
  }, [me, peers]);

  if (loading || !me) return null;

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 pb-20">
      <Header showBack />
      <main className="relative flex-1 p-4">
        <div className="absolute left-6 top-6 z-10 rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs shadow-sm">
          <p className="mb-2 font-bold tracking-widest text-slate-700">PEOPLE MAP</p>
          <p className="flex items-center gap-2">
            <span className="inline-block h-1 w-6 rounded bg-sky-400" />
            굵을수록 공유 키워드 多
          </p>
          <p className="mt-1 flex items-center gap-2">
            <span className="inline-block h-3 w-3 rounded-full bg-blue-950" /> 리더
          </p>
          <p className="mt-1 flex items-center gap-2">
            <span className="inline-block h-3 w-3 rounded-full bg-blue-600" /> 나
          </p>
        </div>
        <div className="h-[calc(100vh-180px)]">
          <ForceGraph nodes={nodes} links={links} width={1000} height={720} />
        </div>
      </main>
      <BottomNav />
    </div>
  );
}
