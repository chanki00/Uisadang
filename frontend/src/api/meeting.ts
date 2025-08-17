// src/api/meeting.ts
// src/api/meeting.ts
import axiosInstance from "../hooks/axiosInstance";

export type MeetingMeta = {
  id: number;
  title?: string;
  status?: string;
  totalStocks: number;
  // 필요하면 응답의 다른 필드도 여기에 추가
};

export async function getMeetingMeta(meetingId: number): Promise<MeetingMeta> {
  const { data } = await axiosInstance.get(`/v1/meeting/id/${meetingId}`);
  return {
    id: Number(data?.id),
    title: data?.title,
    status: data?.status,
    totalStocks: Number(data?.totalStocks ?? 0),
  };
}

// export async function getMeetingMeta(meetingId: number) {
//   const { data } = await axiosInstance.get(`/v1/meeting/id/${meetingId}`);
//   return data as { id: number; totalStocks: number };
// }


