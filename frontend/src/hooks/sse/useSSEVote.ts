// src/hooks/useSSEVote.ts
import { useEffect, useMemo, useState } from "react";
import axiosInstance from "../axiosInstance";
import { useMeetingSSE, type MeetingSSEEvent } from "./useMeetingSSE";

type Status = "idle" | "started" | "ended";
type Result = Record<string, number>;

const toNum = (v: any) => (Number.isFinite(Number(v)) ? Number(v) : 0);
const normalizeResult = (obj: any): Result =>
  Object.fromEntries(Object.entries(obj || {}).map(([k, v]) => [k, toNum(v)]));

const getType = (e: MeetingSSEEvent) => e?.type || e?.event || "";
const getAgendaId = (e: MeetingSSEEvent) =>
  (e?.agendaId ?? e?.payload?.agendaId) as number | undefined;

export function useSSEVote(meetingId: number, agendaId: number) {
  const [status, setStatus] = useState<Status>("idle");
  const [result, setResult] = useState<Result>({});
  const [attendStocks, setAttendStocks] = useState(0);
  const [totalStocks, setTotalStocks] = useState(0);

  // 1) 초기 스냅샷
  useEffect(() => {
    if (!agendaId) return;
    (async () => {
      try {
        const { data } = await axiosInstance.get(`/v1/poll/state/${agendaId}`);
        const sRaw = (data?.status ?? data?.payload?.status ?? "idle").toString();
        if (["진행중", "started", "vote_opened"].includes(sRaw)) setStatus("started");
        else if (["완료", "ended", "vote_closed"].includes(sRaw)) setStatus("ended");
        else setStatus("idle");

        setResult(normalizeResult(data?.result ?? data?.payload?.result));
        const a = toNum(data?.attendStocks ?? data?.payload?.attendStocks);
        const t = toNum(data?.totalStocks  ?? data?.payload?.totalStocks);
        if (a) setAttendStocks(a);
        if (t) setTotalStocks(t);
      } catch (e) {
        // 스냅샷 실패는 스트림에서 따라잡히므로 로깅만
        console.warn("[useSSEVote] snapshot failed", e);
      }
    })();
  }, [agendaId]);

  // 2) 회의 스트림에서 해당 agendaId 이벤트만 반영
  useMeetingSSE({
    meetingId,
    onEvent: (evt) => {
      if (!agendaId) return;
      if (getAgendaId(evt) !== Number(agendaId)) return;

      const t = getType(evt);
      if (t === "start" || t === "vote_opened") setStatus("started");
      if (t === "end" || t === "vote_closed") setStatus("ended");

      if (t === "update") {
        const res = normalizeResult(evt.result ?? evt.payload?.result);
        setResult(res);
      }
      if (t === "attendance") {
        const a = toNum(evt.attendStocks ?? evt.payload?.attendStocks);
        const tot = toNum(evt.totalStocks ?? evt.payload?.totalStocks);
        if (a) setAttendStocks(a);
        if (tot) setTotalStocks(tot);
      }
    },
  });

  const voteTotal = useMemo(
    () => Object.values(result).reduce((s, v) => s + toNum(v), 0),
    [result]
  );

  const decisionRate = useMemo(() => {
    const agree = toNum(result["찬성"] ?? result["agree"]);
    const denom = voteTotal || 1;
    return Math.min(1, agree / denom);
  }, [result, voteTotal]);

  const attendanceRate = useMemo(
    () => (totalStocks ? attendStocks / totalStocks : 0),
    [attendStocks, totalStocks]
  );

  const canVote = status === "started";

  return {
    status,
    result,
    canVote,
    attendStocks,
    totalStocks,
    attendanceRate,
    voteTotal,
    decisionRate,
  } as const;
}
