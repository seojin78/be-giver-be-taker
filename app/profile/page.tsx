"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { doc, updateDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useSession } from "@/lib/hooks";
import { KeywordEntry } from "@/lib/types";
import Header from "@/components/Header";

function KeywordEditor({
  title,
  subtitle,
  tone,
  items,
  onChange,
}: {
  title: string;
  subtitle: string;
  tone: "giver" | "taker";
  items: KeywordEntry[];
  onChange: (next: KeywordEntry[]) => void;
}) {
  const [keyword, setKeyword] = useState("");
  const [description, setDescription] = useState("");

  const add = () => {
    const k = keyword.trim();
    const d = description.trim();
    if (!k || !d) return;
    if (items.some((i) => i.keyword === k)) return;
    onChange([...items, { keyword: k, description: d }]);
    setKeyword("");
    setDescription("");
  };

  const box =
    tone === "giver"
      ? "border-slate-200 bg-slate-50"
      : "border-sky-200 bg-sky-50";

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5">
      <h2 className="font-bold text-slate-800">
        {title} <span className="text-xs font-normal text-slate-400">· {subtitle}</span>
      </h2>
      <div className="mt-3 space-y-2">
        {items.map((item) => (
          <div key={item.keyword} className={`rounded-xl border p-3 ${box}`}>
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold text-blue-900">#{item.keyword}</span>
              <button
                onClick={() => onChange(items.filter((i) => i.keyword !== item.keyword))}
                className="text-xs text-slate-400 hover:text-red-500"
              >
                삭제
              </button>
            </div>
            <p className="mt-1 text-xs text-slate-600">{item.description}</p>
          </div>
        ))}
        {items.length === 0 && (
          <p className="rounded-xl bg-slate-50 p-3 text-center text-xs text-slate-400">
            아래에서 키워드를 추가해 주세요. (최소 1개)
          </p>
        )}
      </div>
      <div className="mt-3 space-y-2">
        <input
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          placeholder="키워드 (예: 리더십)"
          className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
        />
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder={
            tone === "giver"
              ? "나눌 수 있는 경험을 한 문장으로 적어 주세요."
              : "궁금한 점을 한 문장으로 적어 주세요."
          }
          rows={2}
          className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
        />
        <button
          onClick={add}
          className="w-full rounded-xl border border-blue-200 py-2 text-sm font-semibold text-blue-700 hover:bg-blue-50"
        >
          + 키워드 추가
        </button>
      </div>
    </section>
  );
}

export default function ProfilePage() {
  const router = useRouter();
  const { loading, me } = useSession();
  const [department, setDepartment] = useState("");
  const [position, setPosition] = useState("");
  const [giver, setGiver] = useState<KeywordEntry[]>([]);
  const [taker, setTaker] = useState<KeywordEntry[]>([]);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!loading && !me) router.replace("/");
    if (me) {
      setDepartment(me.department ?? "");
      setPosition(me.position ?? "");
      setGiver(me.giverKeywords ?? []);
      setTaker(me.takerKeywords ?? []);
    }
  }, [loading, me, router]);

  const save = async () => {
    if (!me || giver.length === 0 || taker.length === 0) return;
    setBusy(true);
    try {
      await updateDoc(doc(db, "users", me.id), {
        department: department.trim(),
        position: position.trim(),
        giverKeywords: giver,
        takerKeywords: taker,
      });
      router.replace("/home");
    } finally {
      setBusy(false);
    }
  };

  if (loading || !me) return null;

  return (
    <div className="min-h-screen bg-slate-50">
      <Header showBack />
      <main className="mx-auto max-w-xl space-y-4 px-4 py-8 pb-24">
        <h1 className="text-2xl font-bold tracking-wide text-blue-950">MY PROFILE</h1>
        <p className="text-sm text-slate-500">
          {me.name}님의 Giver/Taker 키워드를 등록하면 네트워크 분석이 시작됩니다.
        </p>

        <section className="grid grid-cols-2 gap-3">
          <input
            value={department}
            onChange={(e) => setDepartment(e.target.value)}
            placeholder="담당조직 (예: 전동화개발팀)"
            className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
          />
          <input
            value={position}
            onChange={(e) => setPosition(e.target.value)}
            placeholder="직책 (예: 팀장)"
            className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
          />
        </section>

        <KeywordEditor
          title="GIVER"
          subtitle="도움을 드릴 수 있어요"
          tone="giver"
          items={giver}
          onChange={setGiver}
        />
        <KeywordEditor
          title="TAKER"
          subtitle="도움을 받고 싶어요"
          tone="taker"
          items={taker}
          onChange={setTaker}
        />

        <button
          onClick={save}
          disabled={busy || giver.length === 0 || taker.length === 0}
          className="btn-primary w-full"
        >
          {busy ? "저장 중..." : "저장하고 시작하기"}
        </button>
      </main>
    </div>
  );
}
