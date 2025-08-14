// src/hooks/useAttendanceRate.ts
import { useQuery } from '@tanstack/react-query';
import { getMeetingMeta } from '../api/meeting';
import { getAttendanceSummary } from '../api/attendance'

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
    meta.data?.totalIssuedShares
      ? Math.min(
          100,
          Number(((summary.data?.total ?? 0) / meta.data.totalIssuedShares * 100).toFixed(2))
        )
      : 0;

  return { meta: meta.data, summary: summary.data, rate, isLoading: meta.isLoading || summary.isLoading };
}
