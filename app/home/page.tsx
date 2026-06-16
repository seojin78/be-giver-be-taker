"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "@/lib/hooks";
import Header from "@/components/Header";

/** 홈 — 두 개의 진입 메뉴 (키워드 네트워크 / 학습 인사이트 키워드) */
export default function HomePage() {
  const router = useRouter();
  const { loading, me } = useSession();

  useEffect(() => {
    if (!loading && !me) router.replace("/");
  }, [loading, me, router]);

  if (loading || !me) return null;

  return (
    <div className="constellation flex min-h-screen flex-col text-white">
      <div className="bg-transparent">
        <Header />
      </div>
      <main className="flex flex-1 flex-col items-center justify-center gap-8 px-4">
        <div className="flex flex-col items-center gap-3">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-500/30 text-3xl">
            ❄
          </div>
          <h1 className="text-5xl font-bold">
            be Giver <span className="text-sky-300">be Taker</span>
          </h1>
          <span className="rounded-full bg-white/10 px-4 py-1.5 text-sm">
            Welcome, {me.name} 리더님
          </span>
        </div>

        <div className="flex w-full max-w-md flex-col gap-3">
          <Link
            href="/network"
            className="card-glass flex items-center gap-4 p-5 transition hover:bg-white/10"
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-500/40 text-xl">
              ❄
            </span>
            <span className="flex-1">
              <span className="block font-bold">키워드 네트워크</span>
              <span className="block text-xs text-slate-300">
                관심사로 연결되는 HMG 리더 네트워크
              </span>
            </span>
            <span className="text-slate-400">›</span>
          </Link>

          <Link
            href="/insight"
            className="card-glass flex items-center gap-4 p-5 transition hover:bg-white/10"
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-400/30 text-xl">
              💡
            </span>
            <span className="flex-1">
              <span className="block font-bold">학습 인사이트 키워드</span>
              <span className="block text-xs text-slate-300">
                리더들의 학습 인사이트 기록 및 공유
              </span>
            </span>
            <span className="text-slate-400">›</span>
          </Link>
        </div>

        <p className="text-[10px] tracking-[0.3em] text-slate-400">
          ─ HYUNDAI MOTOR GROUP ─
        </p>
      </main>
    </div>
  );
}
