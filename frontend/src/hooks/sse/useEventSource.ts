// ===============================
// src/hooks/sse/useEventSource.ts
// (공통: 연결/중복제거/로그)
// ===============================
import { useEffect, useRef, useState } from "react";
import type { BaseSSE } from "./types";

// ❗ 토큰을 SSE 쿼리스트링에 붙이고 싶을 때 사용
function withAccessToken(url: string) {
  const token = (typeof localStorage !== "undefined" && localStorage.getItem("accessToken")) || "";
  if (!token) return url;
  const u = new URL(url, window.location.origin);
  u.searchParams.set("access_token", token);
  return u.toString();
}

export function useEventSource(
  url: string,
  onMessage: (evt: BaseSSE) => void,
  options?: {
    dedupeByVersion?: boolean; // 기본 true: evt.v가 과거면 무시
    label?: string;            // 디버그 라벨
    debug?: boolean;           // 콘솔 로깅 여부
    attachToken?: boolean;     // 쿼리에 access_token 부착
    withCredentials?: boolean; // 쿠키 인증 사용시 true
  },
) {
  const { dedupeByVersion = true, label = "SSE", debug = false, attachToken = true, withCredentials = false } = options || {};
  const [connected, setConnected] = useState(false);
  const [error, setError] = useState<unknown>(null);
  const [rawLog, setRawLog] = useState<string[]>([]);
  const verRef = useRef<number>(-Infinity);

  useEffect(() => {
    if (!url) return;

    const finalUrl = attachToken ? withAccessToken(url) : url;
    const es: EventSource = new EventSource(finalUrl, { withCredentials });

    const log = (...a: any[]) => { if (debug) console.log(`[${label}]`, ...a); };

    es.onopen = () => {
      setConnected(true);
      log("open", finalUrl);
    };

    es.onerror = (e) => {
      setError(e);
      setConnected(false);
      log("error", e);
      // native EventSource는 자동 재연결
    };

    es.onmessage = (e) => {
      try {
        const data = JSON.parse(e.data) as BaseSSE;
        if (dedupeByVersion && typeof data.v === "number") {
          if (data.v <= verRef.current) return; // drop stale
          verRef.current = data.v;
        }
        onMessage(data);
        if (debug) setRawLog((l) => [`[json] ${e.data}`, ...l].slice(0, 200));
      } catch {
        if (debug) setRawLog((l) => [`[raw] ${e.data}`, ...l].slice(0, 200));
      }
    };

    return () => {
      log("close");
      es.close();
      setConnected(false);
    };
  }, [url]);

  return { connected, error, rawLog };
}