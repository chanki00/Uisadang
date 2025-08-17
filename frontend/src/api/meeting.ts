// src/api/meeting.ts
import axiosInstance from '../hooks/axiosInstance';

export async function getMeetingMeta(meetingId: number) {
  const { data } = await axiosInstance.get(`/v1/meeting/id/${meetingId}`);
  return data as { id: number; totalStocks: number };
}



