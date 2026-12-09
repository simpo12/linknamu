"use client";

import { useEffect, useState } from "react";

const SESSION_KEY = "linknamu:visited";

export default function VisitorCount() {
  const [count, setCount] = useState<number | null>(null);

  useEffect(() => {
    let cancelled = false;

    // 같은 브라우저 탭 세션에서는 새로고침해도 한 번만 집계한다.
    let alreadyCounted = false;
    try {
      alreadyCounted = sessionStorage.getItem(SESSION_KEY) === "1";
    } catch {
      // 저장소 접근이 막힌 환경에서는 매번 집계
    }

    fetch("/api/visits", { method: alreadyCounted ? "GET" : "POST" })
      .then((res) => res.json())
      .then((data: { count: number }) => {
        if (cancelled) return;
        setCount(data.count);
        if (!alreadyCounted) {
          try {
            sessionStorage.setItem(SESSION_KEY, "1");
          } catch {
            // 무시
          }
        }
      })
      .catch(() => {
        // 실패 시 숫자를 표시하지 않는다.
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <p
      className="mt-4 h-5 text-xs tracking-wide text-stone-500 dark:text-stone-400 transition-opacity duration-300"
      style={{ opacity: count === null ? 0 : 1 }}
    >
      방문자 {count?.toLocaleString("ko-KR") ?? 0}명
    </p>
  );
}
