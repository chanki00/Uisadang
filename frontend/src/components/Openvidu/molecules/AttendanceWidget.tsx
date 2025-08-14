// src/features/attendance/AttendanceWidget.tsx
import { useAttendanceRate } from '../../../hooks/useAttendanceRate';

export default function AttendanceWidget({ meetingId }: { meetingId: number }) {
  const { meta, summary, rate } = useAttendanceRate(meetingId);

  return (
    <div className="rounded-xl p-4 bg-white shadow">
      <div className="font-semibold mb-1">실시간 출석률</div>
      <div className="text-sm text-gray-600 mb-2">
        사전투표: {summary?.preVoted.toLocaleString()} / 실시간: {summary?.realTime.toLocaleString()}
      </div>
      <div className="w-full h-3 bg-gray-200 rounded overflow-hidden">
        <div className="h-3 bg-blue-500" style={{ width: `${rate}%` }} />
      </div>
      <div className="mt-2 text-sm">
        합계 {(summary?.total ?? 0).toLocaleString()} / 분모 {meta?.totalIssuedShares.toLocaleString()} ({rate}%)
      </div>
    </div>
  );
}
