// src/hooks/useMeetingSSE.ts
import { useEffect, useRef, useState } from "react";

export type VoteStatus = "대기중" | "진행중" | "완료";
export type MeetingSSEEvent = {
  type?: string;
  event?: string;
  v?: number;
  at?: number;
  meetingId?: number;
  agendaId?: number;
  status?: string;
  result?: Record<string, any>;
  attendStocks?: number;
  totalStocks?: number;
  payload?: any;
  [k: string]: any;
};

const getType = (e: MeetingSSEEvent) => e?.type || e?.event || "";
const getVer  = (e: MeetingSSEEvent) => (typeof e?.v === "number" ? e.v : undefined);

export function useMeetingSSE({
  meetingId,
  onEvent,
  debug = false,
  withCredentials = true, // 쿠키 세션 쓰면 true
}: {
  meetingId: number;
  onEvent?: (evt: MeetingSSEEvent) => void;
  debug?: boolean;
  withCredentials?: boolean;
}) {
  const [connected, setConnected] = useState(false);
  const [error, setError] = useState<unknown>(null);
  const verRef = useRef<number>(-Infinity);
  const onEventRef = useRef(onEvent);
  onEventRef.current = onEvent;

  useEffect(() => {
    if (!meetingId) return;

    const base = import.meta.env.VITE_BACKEND_BASE_URL?.replace(/\/$/, "") || "";
    const url  = `${base}/v1/poll/stream/${meetingId}`;

    // access_token 쿼리로 붙이고 싶다면 여기서 추가
    const token = localStorage.getItem("accessToken");
    const finalUrl = token ? (() => {
      const u = new URL(url, window.location.origin);
      u.searchParams.set("access_token", token);
      return u.toString();
    })() : url;

    const es: EventSource = new EventSource(finalUrl, { withCredentials });

    const log = (...a: any[]) => { if (debug) console.log("[MeetingSSE]", ...a); };

    es.onopen = () => { setConnected(true); log("open", finalUrl); };
    es.onerror = (e) => { setConnected(false); setError(e); log("error", e); };

    es.onmessage = (msg) => {
      try {
        const data = JSON.parse(msg.data) as MeetingSSEEvent;
        // v 기반 중복 제거(옵션)
        const v = getVer(data);
        if (typeof v === "number" && v <= verRef.current) return;
        if (typeof v === "number") verRef.current = v;
        onEventRef.current?.(data);
      } catch {
        // 텍스트 이벤트도 무시하지 않고 통지하고 싶으면 아래 한 줄 주석 해제
        // onEventRef.current?.({ type: "text", payload: msg.data } as any);
        if (debug) log("raw", msg.data);
      }
    };

    return () => { log("close"); es.close(); setConnected(false); };
  }, [meetingId, debug, withCredentials]);

  return { connected, error };
}
