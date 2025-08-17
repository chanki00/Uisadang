import { useEffect, useMemo, useRef, useState } from "react";

type SSEStatus = "idle" | "connected" | "ended";

export type QuorumEvent = {
    type?: string;
    event?: string;
    v?: number;
    meetingId?: number | string;
    agendaId?: number | string;
    payload?: any;
    [k: string]: any;
};

export type QuorumState = {
    quorum?: number;
    current?: number;
    ratio?: number;
    extra?: Record<string, any>;
};

function toNum(x: any): number | undefined {
    const n = Number(x);
    return Number.isFinite(n) ? n : undefined;
}

function normalize(obj: any): QuorumState {
    if (!obj || typeof obj !== "object") return {};
    const src = obj.payload && typeof obj.payload === "object" ? obj.payload : obj;

    // result.* 우선
    const quorum =
        toNum(src.result?.quorum) ??
        toNum(src.quorum) ??
        toNum(src.required) ??
        toNum(src.total) ??
        toNum(src.requiredQuorum);

    const current =
        toNum(src.result?.current) ??
        toNum(src.current) ??
        toNum(src.attend) ??
        toNum(src.accumulated) ??
        toNum(src.present);

    const ratioRaw =
        toNum(src.result?.ratio) ??
        toNum(src.ratio) ??
        (quorum && current ? Math.round((current / quorum) * 10000) / 100 : undefined);

    const extra: Record<string, any> = {};
    for (const [k, v] of Object.entries(src)) {
        if (
            k !== "quorum" &&
            k !== "required" &&
            k !== "total" &&
            k !== "requiredQuorum" &&
            k !== "current" &&
            k !== "attend" &&
            k !== "accumulated" &&
            k !== "present" &&
            k !== "ratio" &&
            k !== "result"
        ) {
            extra[k] = v;
        }
    }

    return { quorum, current, ratio: ratioRaw, extra };
}

function safeMerge(prev: QuorumState, next: QuorumState): QuorumState {
    const quorum = next.quorum ?? prev.quorum;
    const current = next.current ?? prev.current;
    const ratio =
        next.ratio ??
        (typeof quorum === "number" && typeof current === "number"
            ? Math.round((current / quorum) * 10000) / 100
            : prev.ratio);

    return {
        quorum,
        current,
        ratio,
        extra: { ...(prev.extra ?? {}), ...(next.extra ?? {}) },
    };
}

export function useQuorumSSEByMeeting(meetingId?: number) {
    const [status, setStatus] = useState<SSEStatus>("idle");
    const [state, setState] = useState<QuorumState>({});
    const versionRef = useRef(0);

    const url = useMemo(() => {
        if (!meetingId) return undefined;
        const base = (import.meta.env.VITE_BACKEND_BASE_URL ?? "").replace(/\/$/, "");
        // autoInit=true: 서버가 비어있으면 DB→Redis 초기화 후 init 스냅샷 제공
        return `${base}/v1/quorum/stream/meeting/${meetingId}`;
    }, [meetingId]);

    useEffect(() => {
        if (!url) return;
        const es = new EventSource(url, { withCredentials: true });

        const parse = (raw: string): QuorumEvent | null => {
            try {
                const first = JSON.parse(raw);
                if (typeof first === "string") {
                    try {
                        return JSON.parse(first);
                    } catch {
                        return first as any;
                    }
                }
                return first;
            } catch {
                return null;
            }
        };

        const handleEvt = (evt: QuorumEvent) => {
            if (typeof evt.v === "number") {
                if (evt.v <= versionRef.current) return;
                versionRef.current = evt.v;
            }
            const next = normalize(evt);
            setState((prev) => safeMerge(prev, next));
        };

        es.addEventListener("open", () => setStatus("connected"));
        es.addEventListener("error", () => setStatus("ended"));

        es.addEventListener("init", (e: MessageEvent) => {
            const evt = parse(e.data);
            if (!evt) return;
            handleEvt(evt);
        });

        es.addEventListener("quorum-update", (e: MessageEvent) => {
            const evt = parse(e.data);
            if (!evt) return;
            handleEvt(evt);
        });

        es.addEventListener("message", (e: MessageEvent) => {
            const evt = parse(e.data);
            if (!evt) return;
            handleEvt(evt);
        });

        return () => {
            es.close();
            setStatus("ended");
            versionRef.current = 0; // 새 구독 시 버전 리셋
        };
    }, [url]);

    return { status, state };
}

export function useQuorumSSEByAgenda(agendaId?: number) {
    const [status, setStatus] = useState<SSEStatus>("idle");
    const [state, setState] = useState<QuorumState>({});
    const versionRef = useRef(0);

    const url = useMemo(() => {
        if (!agendaId) return undefined;
        const base = (import.meta.env.VITE_BACKEND_BASE_URL ?? "").replace(/\/$/, "");
        return `${base}/v1/quorum/stream/agenda/${agendaId}`;
    }, [agendaId]);

    useEffect(() => {
        if (!url) return;
        const es = new EventSource(url, { withCredentials: true });

        const parse = (raw: string): QuorumEvent | null => {
            try {
                const first = JSON.parse(raw);
                if (typeof first === "string") {
                    try {
                        return JSON.parse(first);
                    } catch {
                        return first as any;
                    }
                }
                return first;
            } catch {
                return null;
            }
        };

        const handleEvt = (evt: QuorumEvent) => {
            if (typeof evt.v === "number") {
                if (evt.v <= versionRef.current) return;
                versionRef.current = evt.v;
            }
            const next = normalize(evt);
            setState((prev) => safeMerge(prev, next));
        };

        es.addEventListener("open", () => setStatus("connected"));
        es.addEventListener("error", () => setStatus("ended"));

        es.addEventListener("init", (e: MessageEvent) => {
            const evt = parse(e.data);
            if (!evt) return;
            handleEvt(evt);
        });

        es.addEventListener("quorum-update", (e: MessageEvent) => {
            const evt = parse(e.data);
            if (!evt) return;
            handleEvt(evt);
        });

        es.addEventListener("message", (e: MessageEvent) => {
            const evt = parse(e.data);
            if (!evt) return;
            handleEvt(evt);
        });

        return () => {
            es.close();
            setStatus("ended");
            versionRef.current = 0;
        };
    }, [url]);

    return { status, state };
}
