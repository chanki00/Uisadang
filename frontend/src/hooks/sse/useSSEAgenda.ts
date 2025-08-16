// src/hooks/useSSEAgenda.ts
import { useCallback, useEffect, useState } from "react";
import axiosInstance from "../axiosInstance";

export function useAgendaSSE(agendaId: number, refetchIntervalMs: number = 0) {
  const [status, setStatus] = useState<"대기중" | "진행중" | "완료">("대기중");
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<unknown>(null);

  const fetchOnce = useCallback(async () => {
    if (!agendaId) return;
    setLoading(true);
    try {
      const { data } = await axiosInstance.get(`/v1/poll/state/${agendaId}`);
      setData(data);
      const raw = (data?.status ?? data?.payload?.status ?? "").toString();
      if (["진행중", "started", "vote_opened"].includes(raw)) setStatus("진행중");
      else if (["완료", "ended", "vote_closed"].includes(raw)) setStatus("완료");
      else setStatus("대기중");
    } catch (e) {
      setError(e);
    } finally {
      setLoading(false);
    }
  }, [agendaId]);

  useEffect(() => { fetchOnce(); }, [fetchOnce]);

  useEffect(() => {
    if (!refetchIntervalMs) return;
    const t = setInterval(fetchOnce, refetchIntervalMs);
    return () => clearInterval(t);
  }, [fetchOnce, refetchIntervalMs]);

  return { status, data, loading, error, refetch: fetchOnce } as const;
}
