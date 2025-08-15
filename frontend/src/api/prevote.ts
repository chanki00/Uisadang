import axiosInstance from "../hooks/axiosInstance";

export async function fetchMeetingSnapshot(meetingId: number) {
  const { data } = await axiosInstance.get(`/v1/realtime/meeting/${meetingId}`);
  return data as {
    version: number;                // 스냅샷 버전(증가수)
    meeting: { id: number; title: string; totalStocks: number };
    agendas: Array<{ id: number; title: string; status: "대기중"|"진행중"|"완료"; voteType: string }>;
    quorum: { percent: number };
    // 필요 데이터 추가
  };
}