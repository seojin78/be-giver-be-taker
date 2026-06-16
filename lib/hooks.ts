"use client";

import { useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  where,
} from "firebase/firestore";
import { auth, db } from "./firebase";
import { UserProfile } from "./types";

interface SessionState {
  loading: boolean;
  me: UserProfile | null;
  peers: UserProfile[]; // 같은 과정의 전체 리더(본인 포함)
  reload: () => void;
}

/**
 * 로그인 상태 + 내 프로필 + 같은 과정 동료 전체를 한 번에 로딩하는 훅.
 * SNA 계산, 라이브러리, 지도 화면이 모두 같은 데이터 셋을 사용하므로 공용화한다.
 */
export function useSession(): SessionState {
  const [loading, setLoading] = useState(true);
  const [me, setMe] = useState<UserProfile | null>(null);
  const [peers, setPeers] = useState<UserProfile[]>([]);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      try {
        if (!fbUser) {
          setMe(null);
          setPeers([]);
          return;
        }
        const meSnap = await getDoc(doc(db, "users", fbUser.uid));
        if (!meSnap.exists()) {
          setMe(null);
          return;
        }
        const myProfile = { id: meSnap.id, ...meSnap.data() } as UserProfile;
        setMe(myProfile);

        const peerSnap = await getDocs(
          query(
            collection(db, "users"),
            where("courseId", "==", myProfile.courseId)
          )
        );
        setPeers(
          peerSnap.docs.map((d) => ({ id: d.id, ...d.data() }) as UserProfile)
        );
      } finally {
        setLoading(false);
      }
    });
    return () => unsub();
  }, [tick]);

  return { loading, me, peers, reload: () => setTick((t) => t + 1) };
}

/** 이름에서 첫 글자(아바타용) */
export function initialOf(name: string): string {
  return name ? name.charAt(0) : "?";
}
