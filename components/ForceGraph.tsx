"use client";

import { useMemo, useState } from "react";
import {
  forceSimulation,
  forceLink,
  forceManyBody,
  forceCenter,
  forceCollide,
  SimulationNodeDatum,
} from "d3-force";

export interface GraphNode {
  id: string;
  label: string;
  /** me=나, person=리더, keyword=키워드 */
  kind: "me" | "person" | "keyword";
}

export interface GraphLink {
  source: string;
  target: string;
  /** giver=경험 제공 방향, taker=학습 방향, shared=공통 키워드(가중치) */
  kind: "giver" | "taker" | "shared";
  weight?: number;
}

interface SimNode extends SimulationNodeDatum, GraphNode {}

interface Props {
  nodes: GraphNode[];
  links: GraphLink[];
  width?: number;
  height?: number;
}

const NODE_COLOR: Record<GraphNode["kind"], string> = {
  me: "#2563eb",
  person: "#1e2a6e",
  keyword: "#93c5fd",
};

/**
 * d3-force 시뮬레이션을 동기적으로 수렴(tick 300회)시킨 뒤 정적 SVG로 렌더링한다.
 * 애니메이션 루프 없이 결정적 레이아웃을 얻으므로 SSR 하이드레이션 불일치와
 * 모바일 성능 문제를 동시에 회피한다. 확대/축소는 SVG transform으로 처리한다.
 */
export default function ForceGraph({
  nodes,
  links,
  width = 900,
  height = 640,
}: Props) {
  const [zoom, setZoom] = useState(1);

  const layout = useMemo(() => {
    const simNodes: SimNode[] = nodes.map((n) => ({ ...n }));
    const simLinks = links.map((l) => ({ ...l }));
    const sim = forceSimulation(simNodes)
      .force(
        "link",
        forceLink(simLinks)
          .id((d: any) => d.id)
          .distance(90)
      )
      .force("charge", forceManyBody().strength(-180))
      .force("center", forceCenter(width / 2, height / 2))
      .force("collide", forceCollide(28))
      .stop();
    for (let i = 0; i < 300; i++) sim.tick();
    return { simNodes, simLinks: simLinks as any[] };
  }, [nodes, links, width, height]);

  const nodeById = useMemo(() => {
    const m = new Map<string, SimNode>();
    for (const n of layout.simNodes) m.set(n.id, n);
    return m;
  }, [layout]);

  return (
    <div className="relative h-full w-full overflow-hidden rounded-2xl bg-white">
      {/* 줌 컨트롤 */}
      <div className="absolute left-4 top-4 z-10 flex flex-col gap-1 rounded-xl border border-slate-200 bg-white p-1 shadow-sm">
        <button
          onClick={() => setZoom((z) => Math.min(2.5, z + 0.2))}
          className="h-8 w-8 rounded-lg text-lg hover:bg-slate-100"
          aria-label="확대"
        >
          +
        </button>
        <button
          onClick={() => setZoom((z) => Math.max(0.4, z - 0.2))}
          className="h-8 w-8 rounded-lg text-lg hover:bg-slate-100"
          aria-label="축소"
        >
          −
        </button>
        <span className="px-1 text-center text-[10px] text-slate-400">
          {Math.round(zoom * 100)}%
        </span>
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-full w-full"
        role="img"
        aria-label="네트워크 그래프"
      >
        <defs>
          <marker
            id="arrow-giver"
            viewBox="0 0 10 10"
            refX="18"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 0 L 10 5 L 0 10 z" fill="#475569" />
          </marker>
          <marker
            id="arrow-taker"
            viewBox="0 0 10 10"
            refX="18"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 0 L 10 5 L 0 10 z" fill="#38bdf8" />
          </marker>
        </defs>

        <g
          transform={`translate(${(width * (1 - zoom)) / 2}, ${
            (height * (1 - zoom)) / 2
          }) scale(${zoom})`}
        >
          {layout.simLinks.map((l, i) => {
            const s = typeof l.source === "object" ? l.source : nodeById.get(l.source);
            const t = typeof l.target === "object" ? l.target : nodeById.get(l.target);
            if (!s || !t) return null;
            const stroke =
              l.kind === "giver"
                ? "#475569"
                : l.kind === "taker"
                  ? "#38bdf8"
                  : "#7dd3fc";
            const w = l.kind === "shared" ? Math.min(8, 1 + (l.weight ?? 1) * 2) : 1.2;
            return (
              <g key={i}>
                <line
                  x1={s.x}
                  y1={s.y}
                  x2={t.x}
                  y2={t.y}
                  stroke={stroke}
                  strokeWidth={w}
                  strokeOpacity={0.55}
                  markerEnd={
                    l.kind === "giver"
                      ? "url(#arrow-giver)"
                      : l.kind === "taker"
                        ? "url(#arrow-taker)"
                        : undefined
                  }
                />
                {l.kind === "shared" && (l.weight ?? 0) >= 2 && (
                  <text
                    x={((s.x ?? 0) + (t.x ?? 0)) / 2}
                    y={((s.y ?? 0) + (t.y ?? 0)) / 2}
                    fontSize="10"
                    fill="#0369a1"
                    textAnchor="middle"
                  >
                    {l.weight}
                  </text>
                )}
              </g>
            );
          })}

          {layout.simNodes.map((n) => (
            <g key={n.id} transform={`translate(${n.x}, ${n.y})`}>
              <circle
                r={n.kind === "me" ? 16 : n.kind === "person" ? 11 : 13}
                fill={NODE_COLOR[n.kind]}
                stroke={n.kind === "me" ? "#93c5fd" : "white"}
                strokeWidth={n.kind === "me" ? 4 : 1.5}
              />
              {n.kind !== "keyword" && (
                <text
                  textAnchor="middle"
                  dy="4"
                  fontSize="10"
                  fill="white"
                  fontWeight="bold"
                >
                  {n.label.charAt(0)}
                </text>
              )}
              <text
                textAnchor="middle"
                dy={n.kind === "me" ? 32 : 26}
                fontSize="11"
                fill={n.kind === "me" ? "#2563eb" : "#334155"}
                fontWeight={n.kind === "me" ? 700 : 400}
              >
                {n.label}
              </text>
            </g>
          ))}
        </g>
      </svg>
    </div>
  );
}
