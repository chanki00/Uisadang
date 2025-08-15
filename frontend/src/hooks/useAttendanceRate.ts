// src/hooks/useAttendanceRate.ts
import { useQuery } from '@tanstack/react-query';
import { getMeetingMeta } from '../api/meeting';
import { getAttendanceSummary } from '../api/attendance';
import { getPollState, PollState } from "../api/vote";

export function useAttendanceRate(meetingId: number) {
  const meta = useQuery({
    queryKey: ['meeting-meta', meetingId],
    queryFn: () => getMeetingMeta(meetingId),
    staleTime: 60_000,
  });

  const summary = useQuery({
    queryKey: ['attendance-summary', meetingId],
    queryFn: () => getAttendanceSummary(meetingId),
    refetchInterval: 3000, // SSE 붙이면 제거
  });

  const rate =
    meta.data?.totalStocks
      ? Math.min(
          100,
          Number(((summary.data?.total ?? 0) / meta.data.totalStocks * 100).toFixed(2))
        )
      : 0;

  return { meta: meta.data, summary: summary.data, rate, isLoading: meta.isLoading || summary.isLoading };
}

export const pollStateKey = (agendaId: number) => ["pollState", agendaId] as const;

export function usePollState(agendaId?: number) {
  return useQuery<PollState>({
    queryKey: pollStateKey(agendaId as number),
    queryFn: () => getPollState(agendaId as number),
    enabled: !!agendaId,                // agendaId 있을 때만 호출
  });
}