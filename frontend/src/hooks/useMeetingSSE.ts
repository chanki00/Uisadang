import { useEffect, useRef } from "react";

export type VoteStatus = "대기중" | "진행중" | "완료";

export type MeetingSSEEvent = {
  type?: string;
  v?: number;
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
  createIfMissing?: boolean;
  /** ✅ 디버그 모드 (콘솔 로깅 강화) */
  debug?: boolean;
  /** 여러 곳에서 쓸 때 구분용 라벨 */
  label?: string;
};

/** 회의 단일 SSE 구독 훅 (제네릭) */
export function useMeetingSSE<T extends { id: number; status?: VoteStatus }>(
  meetingId: number,
  setAgendaData: React.Dispatch<React.SetStateAction<T[]>>,
  opts: UseMeetingSSEOptions = {}
) {
  const {
    onEvent,
    mapStatus,
    baseUrl = (import.meta.env.VITE_BACKEND_BASE_URL as string) ?? "",
    createIfMissing = false,
    debug = false,
    label = "meeting",
  } = opts;

  const versionRef = useRef<number>(0);

  useEffect(() => {
    if (!meetingId) return;

    const base = baseUrl.replace(/\/$/, "");
    const url = `${base}/v1/poll/stream/${meetingId}`;
    const es = new EventSource(url, { withCredentials: true });

    const log = (...args: any[]) => {
      if (debug) {
        // eslint-disable-next-line no-console
        console.log(`[SSE ${label}:${meetingId}]`, ...args);
      }
    };

    log("open...", { url });

    const isDup = (v?: number) => {
      if (typeof v !== "number") return false;
      if (v <= versionRef.current) {
        log("drop duplicate/older event", { v, last: versionRef.current });
        return true;
      }
      versionRef.current = v;
      return false;
    };

    es.addEventListener("connected", () => {
      log("connected event");
      onEvent?.({ type: "connected", payload: { meetingId } });
    });

    es.onmessage = (e) => {
      log("raw message", e.data);
      let evt: MeetingSSEEvent | string = e.data;
      try {
        evt = JSON.parse(e.data) as MeetingSSEEvent;
      } catch {
        onEvent?.(e.data);
        return;
      }

      if (isDup((evt as MeetingSSEEvent).v)) return;

      const aid = Number(
        (evt as MeetingSSEEvent)?.payload?.agendaId ??
          (evt as MeetingSSEEvent)?.agendaId ??
          (evt as any)?.payload?.id ??
          (evt as any)?.id
      );
      const t = (evt as any).type ?? (evt as any).event;
      const st = (evt as any)?.payload?.status ?? (evt as any)?.status;
      log("parsed", { t, st, agendaId: aid });

      onEvent?.(evt);

      if (!Number.isFinite(aid)) return;

      const defaultMap = (ev: MeetingSSEEvent): VoteStatus | null => {
        const tt = (ev.type ?? (ev as any).event) as string | undefined;
        const ss = (ev.payload?.status ?? ev.status) as string | undefined;
        if (tt === "vote_opened" || tt === "start" || tt === "poll_start" || ss === "진행중" || ss === "시작") {
          return "진행중";
        }
        if (tt === "vote_closed" || tt === "end" || tt === "poll_end" || ss === "완료" || ss === "종료") {
          return "완료";
        }
        return null;
      };

      const nextStatus = (mapStatus ?? defaultMap)(evt as MeetingSSEEvent);
      if (!nextStatus) {
        log("no status change for event");
        return;
      }

      log("apply status", { agendaId: aid, nextStatus });

      setAgendaData((prev) => {
        const idx = prev.findIndex((x) => x.id === aid);
        if (idx >= 0) {
          const next = prev.slice();
          next[idx] = { ...next[idx], status: nextStatus };
          return next;
        }
        if (!createIfMissing) return prev;
        const created = { id: aid, status: nextStatus } as T;
        return [...prev, created];
      });
    };

    es.onerror = (e) => {
      log("error", { readyState: es.readyState, e });
      onEvent?.({ type: "error", payload: { meetingId } });
      // 브라우저가 자동 재연결
    };

    return () => {
      log("close");
      es.close();
    };
  }, [meetingId, baseUrl, onEvent, mapStatus, setAgendaData, createIfMissing, debug, label]);
}
