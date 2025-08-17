// src/hooks/useUnifiedMeetingSSE.ts
import { useEffect, useRef, useState } from "react";

type VoteStatus = "대기중" | "진행중" | "완료";

export type MeetingSSEEvent = {
    type?: string;
    event?: string;
    v?: number;
    status?: string;
    agendaId?: number | string;
    payload?: {
        meetingId?: number | string;
        agendaId?: number | string;
        status?: string; // "started" | "ended" | "시작" | "종료"
        result?: Record<string, number | string>;
        [k: string]: any;
    };
    result?: Record<string, number | string>;
    [k: string]: any;
};

export type AgendaData = {
    id: number;
    status: VoteStatus;
    result: Record<string, number>;
};

type SSEStatus = "idle" | "started" | "ended" | "connected";

/**
 * 회의(meetingId) 기준으로 모든 안건 SSE를 구독하고
 * - init(results)로 초기 스냅샷을 반영
 * - message 이벤트(start/update/end/커스텀 bootstrap)를 반영
 * 추가로, 페이지에서 REST(/state/{agendaId})로 가져온 초기 상태를
 * window.postMessage로 흘려보내면 동일 경로(updateAgenda)로 합쳐집니다.
 */
export function useUnifiedMeetingSSE(
    meetingId: number
): { agendaData: Record<number, AgendaData>; connectionStatus: SSEStatus } {
    const [agendaData, setAgendaData] = useState<Record<number, AgendaData>>({});
    const [connectionStatus, setConnectionStatus] = useState<SSEStatus>("idle");
    const versionRef = useRef<number>(0);
    const esRef = useRef<EventSource | null>(null);
    const toKoStatus = (s?: string): VoteStatus => {
        switch ((s ?? "").toLowerCase()) {
            case "idle":
            case "대기중":
                return "대기중";
            case "started":
            case "진행중":
                return "진행중";
            case "ended":
            case "완료":
                return "완료";
            default:
                return "대기중";
        }
    };
    useEffect(() => {
        if (!meetingId) return;

        const baseUrl = (import.meta.env.VITE_BACKEND_BASE_URL ?? "").replace(/\/$/, "");
        const url = `${baseUrl}/v1/poll/stream/${meetingId}`;
        const es = new EventSource(url, { withCredentials: true });
        esRef.current = es;

        const safeParseDeep = (raw: string): any | null => {
            try {
                const first = JSON.parse(raw);
                if (typeof first === "string") {
                    try {
                        return JSON.parse(first);
                    } catch {
                        return first;
                    }
                }
                return first;
            } catch {
                return null;
            }
        };

        const normalizeResult = (raw?: Record<string, number | string>): Record<string, number> => {
            if (!raw) return {};
            const out: Record<string, number> = {};
            for (const [k, v] of Object.entries(raw)) {
                const nv = Number(v as any);
                out[k] = Number.isFinite(nv) ? nv : 0;
            }
            return out;
        };

        const mapStatus = (evt: MeetingSSEEvent, current: VoteStatus): VoteStatus => {
            const t = (evt.type ?? evt.event ?? "").toLowerCase();
            const st = (evt.payload?.status ?? evt.status ?? "").toLowerCase();

            // console.log("[mapStatus] evt.type =", evt.type, "evt.status =", evt.status, "payload.status =", evt.payload?.status);

            if (t === "start" || t === "vote_opened" || t === "poll_start") return "진행중";
            if (t === "end" || t === "vote_closed" || t === "poll_end") return "완료";

            if (st === "started" || st === "시작") return "진행중";
            if (st === "ended" || st === "종료") return "완료";

            return current;
        };

        const updateAgenda = (evt: MeetingSSEEvent) => {
            // console.log("[updateAgenda] incoming evt =", evt);
            const idRaw = evt.payload?.agendaId ?? evt.agendaId;
            // console.log("[updateAgenda] idRaw =", idRaw);
            const agendaId = typeof idRaw === "string" ? Number(idRaw) : (idRaw as number | undefined);
            if (!Number.isFinite(agendaId)) {
                console.warn("[updateAgenda] invalid agendaId, skip");
                return;
            }
            setAgendaData((prev) => {
                const current = prev[agendaId!] ?? { id: agendaId!, status: "대기중", result: {} };
                const nextStatus = mapStatus(evt, current.status);
                // console.log("[updateAgenda] before:", current, " → after status:", nextStatus);
                // payload.result 우선, 없으면 루트 result 사용
                const hasPayloadResult = evt.payload && "result" in evt.payload;
                const rawResult = hasPayloadResult ? evt.payload?.result : evt.result ? evt.result : undefined;
                const nextResult = rawResult ? normalizeResult(rawResult) : current.result;

                return {
                    ...prev,
                    [agendaId!]: {
                        ...current,
                        status: nextStatus,
                        result: nextResult,
                    },
                };
            });
        };

        // 1) 네트워크 레벨
        es.addEventListener("open", () => setConnectionStatus("connected"));
        es.addEventListener("error", () => setConnectionStatus("ended"));

        // 2) 서버 핸드셰이크
        es.addEventListener("connected", () => setConnectionStatus("connected"));

        // 3) 초기 스냅샷(name: "init")
        // data: { meetingId, agendas: [{id, ...}], results: { [agendaId]: {.. 집계 ..} } }
        es.addEventListener("init", (e: MessageEvent) => {
            // console.log("[SSE:init] raw data =", e.data);
            const data = safeParseDeep(e.data);
            // console.log("[SSE:init] parsed =", data);
            if (!data) return;

            const agendas = (data as any).agendas as Array<{ id: number , status?: string}>;
            const results = (data as any).results as Record<string, Record<string, number | string>> | undefined;

            setAgendaData((prev) => {
                const next: Record<number, AgendaData> = { ...prev };
                for (const ag of agendas || []) {
                    const snap = results ? results[String(ag.id)] : undefined;
                    // init에도 상태 매핑
                    const evt: MeetingSSEEvent = { type: "init", status: ag.status, agendaId: ag.id };
                    const base = next[ag.id] ?? { id: ag.id, status: "대기중", result: {} };
                    const status = mapStatus(evt, base.status);

                    next[ag.id] = {
                        id: ag.id,
                        status: toKoStatus((ag as any).status) ?? "대기중", // 👈 status 반영
                        result: snap ? normalizeResult(snap) : base.result,
                    };
                }
                return next;
            });
        });

        // 4) 일반 메시지(name: "message") - start/update/end/기타
        es.addEventListener("message", (e: MessageEvent) => {
            const evt = safeParseDeep(e.data) as MeetingSSEEvent | null;
            if (!evt) return;

            // 버전 관리(옵션)
            if (typeof evt.v === "number") {
                if (evt.v <= versionRef.current) return;
                versionRef.current = evt.v;
            }

            updateAgenda(evt);
        });

        // 5) 로컬 부트스트랩 이벤트 수신(REST /state/{agendaId} 결과를 동일 경로로 주입)
        // VoteTestPage가 window.dispatchEvent(new MessageEvent("message", { data: ... }))로 보내면 여기서 수신
        const onBootstrap = (e: Event) => {
            const me = e as MessageEvent<string>;
            const evt = safeParseDeep(me.data) as MeetingSSEEvent | null;
            if (!evt) return;
            updateAgenda(evt);
        };
        window.addEventListener("message", onBootstrap as any);

        return () => {
            es.close();
            esRef.current = null;
            setConnectionStatus("ended");
            window.removeEventListener("message", onBootstrap as any);
        };
    }, [meetingId]);

    useEffect(() => {
        // console.log("[agendaData changed]", agendaData);
    }, [agendaData]);

    return { agendaData, connectionStatus };
}
