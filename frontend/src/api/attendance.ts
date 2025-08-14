import axiosInstance from '../hooks/axiosInstance';

// src/api/attendance.ts
export async function getAttendanceSummary(meetingId: number) {
  const { data } = await axiosInstance.get(`/v1/attendance/summary`, { params: { meetingId }});
  return data as { preVoted: number; realTime: number; total: number };
}