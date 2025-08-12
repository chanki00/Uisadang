// src/api/meetingResult.ts
import axiosInstance from '../hooks/axiosInstance';

/**
 * NOTE:
 * - 서버 baseURL: https://i13b109.p.ssafy.io/api
 * - axiosInstance에 baseURL('/api')가 이미 설정되어 있다면, 아래 path만 쓰면 됨.
 * - 아래 경로/타입은 네가 준 OpenAPI 3.0.1 JSON에 정확히 맞춤.
 */

export const API = {
  meetingById: (id: number) => `/v1/meeting/id/${id}`,
  jujuList:    (meetingId: number) => `/v1/meeting/juju/all/${meetingId}`,
  myJuju:      (meetingId: number) => `/v1/meeting/juju/${meetingId}`,
  jujuCreate:  `/v1/meeting/juju`,
  jujuVoice:   `/v1/meeting/juju/voice`,
  jujuDelete:  (memberId: number, meetingId: number) =>
                `/v1/meeting/juju/member/${memberId}/meeting/${meetingId}`,

  // 👇 추가: 발언 요청(로그) 조회
  speakingRequests: (meetingId: number) => `/v1/speaking-request/${meetingId}`, // GET: 특정 회의의 모든 발언 요청 (요청 시간순)
};
// 발언 요청(로그) DTO
export interface SpeakingRequestDto {
  speakingRequestId: number;
  meetingId: number;
  memberId: number;
  memberName: string;
  status: string;           // 예: "requested" | "approved" | "finished" (스웨거엔 string으로 표기)
  requestedAt: string;      // ISO
  approvedAt: string | null;
  finishedAt: string | null;
}
export async function getSpeakingRequests(meetingId: number) {
  const { data } = await axiosInstance.get<SpeakingRequestDto[]>(
    API.speakingRequests(meetingId)
  );
  return data;
}
