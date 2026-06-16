"use client";

import { useRouter } from "next/navigation";
import { signOut } from "firebase/auth";
import { auth } from "@/lib/firebase";

export default function Header({ showBack = false }: { showBack?: boolean }) {
  const router = useRouter();

  const handleLogout = async () => {
    if (!confirm("로그아웃 하시겠습니까?")) return;
    await signOut(auth);
    router.replace("/");
  };

  return (
    <header className="sticky top-0 z-20 flex items-center justify-between border-b border-slate-100 bg-white/90 px-4 py-3 backdrop-blur">
      <div className="flex items-center gap-2">
        {showBack ? (
          <button
            onClick={() => router.push("/home")}
            aria-label="홈으로"
            className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100"
          >
            ←
          </button>
        ) : (
          <span className="text-sm font-bold tracking-widest text-slate-700">
            ❄ GIVEANDTAKE
          </span>
        )}
      </div>
      <button
        onClick={handleLogout}
        className="rounded-lg px-3 py-1.5 text-sm text-slate-500 hover:bg-slate-100"
      >
        로그아웃 ↦
      </button>
    </header>
  );
}
