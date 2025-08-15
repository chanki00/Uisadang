import { useEffect, useRef } from "react";

/** 투표 상태 도메인 */
export type VoteStatus = "대기중" | "진행중" | "완료";

/** 서버가 보내는 SSE 이벤트(유연하게 수용) */
export type MeetingSSEEvent = {
  type?: string;          // ex) "vote_opened" | "vote_closed"
  event?: string;         // 일부 서버는 event 필드 사용
  v?: number;             // (옵션) 버전/시퀀스
  status?: string;        // "진행중" | "완료" 등
  agendaId?: number;
  payload?: {
    meetingId?: number;
    agendaId?: number;
    status?: string;
    [k: string]: any;
  };
  [k: string]: any;
};

/** 훅 옵션 */
export type UseMeetingSSEOptions = {
  onEvent?: (evt: MeetingSSEEvent | string) => void;        // 수신 콜백(로깅/디버그)
  mapStatus?: (evt: MeetingSSEEvent) => VoteStatus | null;  // 상태 매핑 커스터마이즈
  baseUrl?: string;                                         // 백엔드 baseURL
  createIfMissing?: boolean;                                // (미사용: 안전을 위해 기본 false)
  debug?: boolean;                                          // 콘솔 로그 on/off
  label?: string;                                           // 로그 라벨
};

/**
 * 회의(총회) 단일 SSE 구독 훅
 * - 서버 스웨거 기준 경로: GET /v1/poll/stream/{meetingId}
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
    // createIfMissing = false,  // 필요 시 열 수 있음
    debug = false,
    label = "meeting",
  } = opts;

  // 콜백은 ref에 보관해서 effect 재실행을 막는다
  const onEventRef = useRef<UseMeetingSSEOptions["onEvent"]>(undefined);
  const mapStatusRef = useRef<UseMeetingSSEOptions["mapStatus"]>(undefined);
  useEffect(() => { onEventRef.current = onEvent; }, [onEvent]);
  useEffect(() => { mapStatusRef.current = mapStatus; }, [mapStatus]);

  useEffect(() => {
    if (!meetingId) return;

    const base = (baseUrl ?? "").replace(/\/$/, "");
    const url = `${base}/v1/poll/stream/${meetingId}`;
    const es = new EventSource(url, { withCredentials: true });

    const log = (...a: any[]) => { if (debug) console.log(`[SSE ${label}:${meetingId}]`, ...a); };

    const parseJson = (raw: string): MeetingSSEEvent | null => {
      try { return JSON.parse(raw) as MeetingSSEEvent; } catch { return null; }
    };

    const defaultMap = (ev: MeetingSSEEvent): VoteStatus | null => {
      const t = ev.type ?? ev.event;
      const st = ev.payload?.status ?? ev.status;
      if (t === "vote_opened" || t === "start" || t === "poll_start" || st === "진행중" || st === "시작") return "진행중";
      if (t === "vote_closed" || t === "end"   || t === "poll_end"   || st === "완료"   || st === "종료") return "완료";
      return null;
    };

    log("open...", { url });

    es.addEventListener("connected", () => {
      log("connected event");
      onEventRef.current?.({ type: "connected", payload: { meetingId } } as any);
    });

    es.onmessage = (e) => {
      log("raw message", e.data);
      const ev = parseJson(e.data);
      if (!ev) { onEventRef.current?.(e.data); return; }

      onEventRef.current?.(ev);

      const aidRaw =
        ev.payload?.agendaId ??
        ev.agendaId ??
        (ev as any)?.payload?.id ??
        (ev as any)?.id;

      const aid = typeof aidRaw === "string" ? Number(aidRaw) : (aidRaw as number | undefined);
      const mapper = mapStatusRef.current ?? defaultMap;
      const nextStatus = mapper(ev);

      if (!Number.isFinite(aid) || !nextStatus) return;

      setAgendaData(prev => {
        const idx = prev.findIndex(x => x.id === (aid as number));
        if (idx < 0) return prev; // 기본: 없는 항목은 추가하지 않음
        const next = prev.slice();
        next[idx] = { ...next[idx], status: nextStatus };
        return next;
      });
    };

    es.onerror = (e) => {
      log("error", { readyState: es.readyState, e });
      onEventRef.current?.({ type: "error", payload: { meetingId } } as any);
      // 브라우저가 자동 재연결
    };

    return () => {
      log("close");
      es.close();
    };
  // onEvent/mapStatus는 ref에 넣었으므로 의존성에서 제외
  }, [meetingId, baseUrl, debug, label, setAgendaData]);
}
