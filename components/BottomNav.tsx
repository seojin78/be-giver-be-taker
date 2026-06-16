"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  { href: "/network", label: "MY NETWORK", icon: "🕸" },
  { href: "/network-map", label: "NETWORK MAP", icon: "❄" },
  { href: "/people-map", label: "PEOPLE MAP", icon: "👥" },
  { href: "/library", label: "LIBRARY", icon: "📖" },
  { href: "/teatime", label: "TEA TIME", icon: "☕" },
];

export default function BottomNav() {
  const pathname = usePathname();
  return (
    <nav className="fixed inset-x-0 bottom-0 z-20 flex justify-around border-t border-slate-200 bg-white py-2">
      {TABS.map((tab) => {
        const active = pathname === tab.href;
        return (
          <Link
            key={tab.href}
            href={tab.href}
            className={`flex flex-col items-center gap-0.5 px-2 py-1 text-[10px] tracking-wide ${
              active ? "font-bold text-blue-900" : "text-slate-400"
            }`}
          >
            <span className="text-base leading-none">{tab.icon}</span>
            {tab.label}
          </Link>
        );
      })}
    </nav>
  );
}
