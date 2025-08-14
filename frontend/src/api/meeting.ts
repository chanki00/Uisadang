// src/api/meeting.ts
import axiosInstance from '../hooks/axiosInstance';

export async function getMeetingMeta(meetingId: number) {
  const { data } = await axiosInstance.get(`/v1/meetings/${meetingId}/meta`);
  return data as { meetingId: number; totalIssuedShares: number };
}



