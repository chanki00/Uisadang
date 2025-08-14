import { useEffect, useRef } from "react";

export type VoteStatus = "대기중" | "진행중" | "완료";

export type MeetingSSEEvent = {
  type?: string;
  v?: number; // 단조 증가 버전(optional)
  status?: string;
  agendaId?: number;
  payload?: {
    meetingId?: number;
    agendaId?: number;
    status?: string;
    [k: string]: any;
  };
  [k: string]: any;
};

export type UseMeetingSSEOptions = {
  onEvent?: (evt: MeetingSSEEvent | string) => void;
  mapStatus?: (evt: MeetingSSEEvent) => VoteStatus | null;
  baseUrl?: string;
  /** 없는 agendaId 이벤트는 기본적으로 무시(추가 X) */
  createIfMissing?: boolean;
};

/**
 * 회의 단일 SSE 구독 훅 (제네릭)
 * T: 프로젝트의 안건 아이템 타입(예: { id,title,description,voteType,status })
 */
export function useMeetingSSE<T extends { id: number; status?: VoteStatus }>(
  meetingId: number,
  setAgendaData: React.Dispatch<React.SetStateAction<T[]>>,
  opts: UseMeetingSSEOptions = {}
) {
  const {
    onEvent,
    mapStatus,
    baseUrl = (import.meta.env.VITE_BACKEND_BASE_URL as string) ?? "",
    createIfMissing = false, // ✅ 기본: 없는 항목은 추가하지 않음
  } = opts;

  const versionRef = useRef<number>(0);

  useEffect(() => {
    if (!meetingId) return;

    const base = baseUrl.replace(/\/$/, "");
    const es = new EventSource(`${base}/v1/stream/meeting/${meetingId}`, {
      withCredentials: true,
    });

    const isDup = (v?: number) => {
      if (typeof v !== "number") return false;
      if (v <= versionRef.current) return true;
      versionRef.current = v;
      return false;
    };

    es.addEventListener("connected", () => {
      onEvent?.({ type: "connected", payload: { meetingId } });
    });

    es.onmessage = (e) => {
      let evt: MeetingSSEEvent | string = e.data;
      try {
        evt = JSON.parse(e.data) as MeetingSSEEvent;
      } catch {
        onEvent?.(e.data);
        return;
      }

      if (isDup((evt as MeetingSSEEvent).v)) return;
      onEvent?.(evt);

      const aid = Number(
        (evt as MeetingSSEEvent)?.payload?.agendaId ??
          (evt as MeetingSSEEvent)?.agendaId ??
          (evt as any)?.payload?.id ??
          (evt as any)?.id
      );
      if (!Number.isFinite(aid)) return;

      const defaultMap = (ev: MeetingSSEEvent): VoteStatus | null => {
        const t = (ev.type ?? (ev as any).event) as string | undefined;
        const st = (ev.payload?.status ?? ev.status) as string | undefined;
        if (t === "vote_opened" || t === "start" || t === "poll_start" || st === "진행중" || st === "시작") {
          return "진행중";
        }
        if (t === "vote_closed" || t === "end" || t === "poll_end" || st === "완료" || st === "종료") {
          return "완료";
        }
        return null;
      };

      const nextStatus = (mapStatus ?? defaultMap)(evt as MeetingSSEEvent);
      if (!nextStatus) return;

      setAgendaData((prev) => {
        const idx = prev.findIndex((x) => x.id === aid);
        if (idx >= 0) {
          // 기존 항목만 안전하게 갱신(다른 필드 보존)
          const next = prev.slice();
          next[idx] = { ...next[idx], status: nextStatus };
          return next;
        }
        // 기본은 추가하지 않음(타입 불일치 예방)
        if (!createIfMissing) return prev;

        // 정말 필요하면 최소 필드로 추가(타입 단언)
        const created = { id: aid, status: nextStatus } as T;
        return [...prev, created];
      });
    };

    es.onerror = () => {
      onEvent?.({ type: "error", payload: { meetingId } });
      // 브라우저가 자동 재연결
    };

    return () => es.close();
  }, [meetingId, baseUrl, onEvent, mapStatus, setAgendaData, createIfMissing]);
}
