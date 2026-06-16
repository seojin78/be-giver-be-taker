import { UserProfile } from "./types";

/**
 * SNA(Social Network Analysis) 엔진
 * ─────────────────────────────────
 * 사용자가 등록한 Giver/Taker 키워드를 매개로 "공통 키워드를 가진 두 사람은
 * 연결된다"는 투영 그래프(projection graph)를 만든 뒤, 세 가지 중심성을 계산한다.
 *
 *  - 연결 중심성(Degree)      : 직접 연결된 사람 수            → 허브(Hub) 유형
 *  - 근접 중심성(Closeness)   : 모두에게 도달하는 평균 거리의 역수 → 안테나(Antenna) 유형
 *  - 매개 중심성(Betweenness) : 최단 경로 위에 서는 빈도        → 브로커(Broker) 유형
 *
 * 세 값을 0~1로 정규화한 뒤 가장 높은 축을 그 사람의 네트워킹 유형으로 판정한다.
 */

export interface SnaResult {
  userId: string;
  degree: number;
  closeness: number;
  betweenness: number;
  /** "안테나" | "허브" | "브로커" */
  type: SnaTypeKey;
  /** 0~100 점수 (해당 유형 축의 정규화 값) */
  score: number;
  /** 도달 가능한 사람 수 */
  reachable: number;
  /** 평균 도달 거리(단계) */
  avgDistance: number;
}

export type SnaTypeKey = "안테나" | "허브" | "브로커";

export const SNA_TYPE_META: Record<
  SnaTypeKey,
  { axis: string; icon: string; summary: string; analogy: string }
> = {
  안테나: {
    axis: "근접 중심성 최고",
    icon: "📡",
    summary:
      "근접 중심성만의 고유한 속성은 독립적인 전파 속도로, 근접 중심성이 높을수록 남에게 의존하지 않고 모든 노드에 빠르게 연결될 수 있습니다.",
    analogy:
      "안테나 유형을 비유하자면 119 소방서나 물류센터와 같습니다. 네트워크 내에서 특정 길목을 막고 서 있는 건 아니지만, 어느 지점이든 가장 짧은 시간 안에 도착할 수 있는 최적의 입지에 있는 유형입니다. 즉, 다른 리더분들께 최단 거리로 도달할 수 있는 강점이 있습니다.",
  },
  허브: {
    axis: "연결 중심성 최고",
    icon: "🛜",
    summary:
      "연결 중심성은 직접 연결된 동료의 수를 뜻하며, 높을수록 네트워크에서 가장 많은 직접 연결 고리를 가진 인기 노드입니다.",
    analogy:
      "허브 유형은 공항의 허브 터미널과 같습니다. 가장 많은 노선이 직접 연결되어 있어, 정보와 사람이 자연스럽게 모여드는 중심점 역할을 합니다.",
  },
  브로커: {
    axis: "매개 중심성 최고",
    icon: "🌉",
    summary:
      "매개 중심성은 서로 떨어진 그룹 사이의 최단 경로 위에 얼마나 자주 위치하는지를 뜻하며, 높을수록 단절된 집단을 잇는 다리 역할을 합니다.",
    analogy:
      "브로커 유형은 한강의 다리와 같습니다. 평소에는 눈에 띄지 않지만, 서로 다른 두 지역(그룹)이 교류하려면 반드시 거쳐야 하는 연결 지점입니다.",
  },
};

/** 사용자의 모든 키워드(Giver+Taker)를 중복 제거하여 반환 */
export function keywordsOf(u: UserProfile): string[] {
  const set = new Set<string>();
  for (const k of u.giverKeywords ?? []) set.add(k.keyword);
  for (const k of u.takerKeywords ?? []) set.add(k.keyword);
  return Array.from(set);
}

/** 두 사용자의 공통 키워드 목록 */
export function sharedKeywords(a: UserProfile, b: UserProfile): string[] {
  const setA = new Set(keywordsOf(a));
  return keywordsOf(b).filter((k) => setA.has(k));
}

/** 인접 리스트(무방향, 공통 키워드 1개 이상이면 연결) 생성 */
function buildAdjacency(users: UserProfile[]): Map<string, Set<string>> {
  const adj = new Map<string, Set<string>>();
  for (const u of users) adj.set(u.id, new Set());
  for (let i = 0; i < users.length; i++) {
    for (let j = i + 1; j < users.length; j++) {
      if (sharedKeywords(users[i], users[j]).length > 0) {
        adj.get(users[i].id)!.add(users[j].id);
        adj.get(users[j].id)!.add(users[i].id);
      }
    }
  }
  return adj;
}

/** BFS — 출발점에서 모든 노드까지의 최단 거리 */
function bfsDistances(
  start: string,
  adj: Map<string, Set<string>>
): Map<string, number> {
  const dist = new Map<string, number>([[start, 0]]);
  const queue: string[] = [start];
  while (queue.length > 0) {
    const cur = queue.shift()!;
    for (const next of adj.get(cur) ?? []) {
      if (!dist.has(next)) {
        dist.set(next, dist.get(cur)! + 1);
        queue.push(next);
      }
    }
  }
  return dist;
}

/** Brandes 알고리즘 — 비가중 그래프 매개 중심성 */
function brandesBetweenness(
  ids: string[],
  adj: Map<string, Set<string>>
): Map<string, number> {
  const bc = new Map<string, number>(ids.map((id) => [id, 0]));
  for (const s of ids) {
    const stack: string[] = [];
    const pred = new Map<string, string[]>(ids.map((id) => [id, []]));
    const sigma = new Map<string, number>(ids.map((id) => [id, 0]));
    const dist = new Map<string, number>(ids.map((id) => [id, -1]));
    sigma.set(s, 1);
    dist.set(s, 0);
    const queue: string[] = [s];
    while (queue.length > 0) {
      const v = queue.shift()!;
      stack.push(v);
      for (const w of adj.get(v) ?? []) {
        if (dist.get(w)! < 0) {
          dist.set(w, dist.get(v)! + 1);
          queue.push(w);
        }
        if (dist.get(w) === dist.get(v)! + 1) {
          sigma.set(w, sigma.get(w)! + sigma.get(v)!);
          pred.get(w)!.push(v);
        }
      }
    }
    const delta = new Map<string, number>(ids.map((id) => [id, 0]));
    while (stack.length > 0) {
      const w = stack.pop()!;
      for (const v of pred.get(w)!) {
        delta.set(
          v,
          delta.get(v)! + (sigma.get(v)! / sigma.get(w)!) * (1 + delta.get(w)!)
        );
      }
      if (w !== s) bc.set(w, bc.get(w)! + delta.get(w)!);
    }
  }
  // 무방향 그래프이므로 2로 나눔
  for (const id of ids) bc.set(id, bc.get(id)! / 2);
  return bc;
}

/** 전체 사용자에 대해 SNA 결과 일괄 계산 */
export function computeSna(users: UserProfile[]): Map<string, SnaResult> {
  const ids = users.map((u) => u.id);
  const adj = buildAdjacency(users);
  const n = ids.length;

  const degree = new Map<string, number>();
  const closeness = new Map<string, number>();
  const reachableMap = new Map<string, number>();
  const avgDistMap = new Map<string, number>();

  for (const id of ids) {
    degree.set(id, adj.get(id)!.size);
    const dist = bfsDistances(id, adj);
    const others = Array.from(dist.entries()).filter(([k]) => k !== id);
    const reachable = others.length;
    const sum = others.reduce((acc, [, d]) => acc + d, 0);
    reachableMap.set(id, reachable);
    avgDistMap.set(id, reachable > 0 ? sum / reachable : 0);
    // Wasserman & Faust 보정 근접 중심성 (비연결 그래프 대응)
    closeness.set(
      id,
      sum > 0 && n > 1 ? ((reachable / (n - 1)) * reachable) / sum : 0
    );
  }

  const betweenness = brandesBetweenness(ids, adj);

  const normalize = (m: Map<string, number>) => {
    const max = Math.max(...Array.from(m.values()), 0);
    const out = new Map<string, number>();
    for (const [k, v] of m) out.set(k, max > 0 ? v / max : 0);
    return out;
  };
  const nd = normalize(degree);
  const nc = normalize(closeness);
  const nb = normalize(betweenness);

  const results = new Map<string, SnaResult>();
  for (const id of ids) {
    const axes: Array<[SnaTypeKey, number]> = [
      ["허브", nd.get(id)!],
      ["안테나", nc.get(id)!],
      ["브로커", nb.get(id)!],
    ];
    axes.sort((a, b) => b[1] - a[1]);
    const [type, value] = axes[0];
    results.set(id, {
      userId: id,
      degree: degree.get(id)!,
      closeness: closeness.get(id)!,
      betweenness: betweenness.get(id)!,
      type,
      score: Math.round(value * 100),
      reachable: reachableMap.get(id)!,
      avgDistance: Math.round(avgDistMap.get(id)! * 10) / 10,
    });
  }
  return results;
}

/** 공통 키워드 minShared개 이상인 추천 리더 목록 (공통 수 내림차순) */
export function recommendLeaders(
  me: UserProfile,
  users: UserProfile[],
  minShared = 2
): Array<{ user: UserProfile; shared: string[] }> {
  return users
    .filter((u) => u.id !== me.id)
    .map((u) => ({ user: u, shared: sharedKeywords(me, u) }))
    .filter((r) => r.shared.length >= minShared)
    .sort((a, b) => b.shared.length - a.shared.length);
}
