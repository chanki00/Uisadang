// src/hooks/useSSEVote.ts (SSE 구독 + 초기 상태 동기화)
import { useEffect, useMemo, useRef, useState } from "react";
import { pollApi } from "../lib/api";

type Status = "idle" | "started" | "ended";
type Result = Record<string, number>;

type EventMessage =
    | { type: "start"; agendaId: number; at: number }
    | { type: "update"; agendaId: number; at: number; result: Record<string, number> }
    | { type: "end"; agendaId: number; at: number };

export function useSSEVote(agendaId: number) {
    const [status, setStatus] = useState<Status>("idle");
    const [result, setResult] = useState<Result>({});
    const [connected, setConnected] = useState(false);
    const esRef = useRef<EventSource | null>(null);

    useEffect(() => {
        let cancelled = false;

        const fetchState = async () => {
            const { data } = await pollApi.state(agendaId);
            if (cancelled) return;
            const st = (data?.status as Status) ?? "idle";
            setStatus(st);
            const normalized: Result = Object.fromEntries(
                Object.entries(data?.result || {}).map(([k, v]) => [k, Number(v as any) || 0])
            );
            setResult(normalized);
        };

        const connectSSE = () => {
            const url = `http://localhost:8080/v1/poll/stream/${agendaId}`;
            const es = new EventSource(url, { withCredentials: false });
            esRef.current = es;

            es.addEventListener("open", () => setConnected(true));
            es.addEventListener("error", () => setConnected(false));

            es.addEventListener("connected", () => {
                setConnected(true);
            });

            es.addEventListener("message", (evt) => {
                try {
                    const data = JSON.parse(evt.data) as EventMessage;
                    if (!data || (data as any).agendaId !== agendaId) return;

                    if (data.type === "start") {
                        setStatus("started");
                    } else if (data.type === "update") {
                        const normalized: Result = Object.fromEntries(
                            Object.entries((data as any).result || {}).map(([k, v]) => [k, Number(v as any) || 0])
                        );
                        setResult(normalized);
                    } else if (data.type === "end") {
                        setStatus("ended");
                    }
                } catch (e) {
                    // ignore parse errors
                }
            });
        };

        fetchState();
        connectSSE();

        return () => {
            cancelled = true;
            esRef.current?.close();
            esRef.current = null;
        };
    }, [agendaId]);

    const canVote = useMemo(() => status === "started", [status]);

    return { status, result, connected, canVote };
}
