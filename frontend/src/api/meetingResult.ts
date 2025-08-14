// src/api/meetingResult.ts
import axiosInstance from "../hooks/axiosInstance";

/**
 * NOTE:
 * - 서버 baseURL: https://i13b109.p.ssafy.io/api
 * - axiosInstance에 baseURL('/api')가 이미 설정되어 있다면, 아래 path만 쓰면 됨.
 * - 아래 경로/타입은 네가 준 OpenAPI 3.0.1 JSON에 정확히 맞춤.
 */

export const API = {
  meetingById: (id: number) => `/v1/meeting/id/${id}`, // GET: 총회 단건 조회
  jujuList: (meetingId: number) => `/v1/meeting/juju/all/${meetingId}`, // GET: 총회 주주 전체 목록
  myJuju: (meetingId: number) => `/v1/meeting/juju/${meetingId}`, // GET: 로그인 회원의 총회 주주
  jujuCreate: `/v1/meeting/juju`, // POST: 총회 주주 생성
  jujuVoice: `/v1/meeting/juju/voice`, // POST: 총회 주주 발언권 수정
  jujuDelete: (memberId: number, meetingId: number) =>
    `/v1/meeting/juju/member/${memberId}/meeting/${meetingId}`, // DELETE: 총회 주주 삭제
  speakingRequests: (meetingId: number) => `/v1/speaking-request/${meetingId}`, // GET: 특정 회의의 모든 발언 요청 (요청 시간순)
};

// ====== Types from OpenAPI ======
export type MeetingStatusKo = "예정" | "진행중" | "완료";

export interface MeetingDto {
  id: number;
  title: string;
  companyName: string;
  description?: string;
  isOffline?: boolean;
  location?: string;
  isPublic?: boolean;
  status: MeetingStatusKo;
  totalStocks?: number;
  videoUrl?: string;
  hostId?: number;
  datetime: string; // ISO datetime
}

export interface MeetingJujuDto {
  memberId: number;
  meetingId: number;
  jujuNum: string;
  stocks: number; // 보유주식수
  voting: number; // 의결권 주식수(스펙 상 int64)
  voice: boolean; // 발언권 여부
  name: string; // 회원명
}

// 발언 요청(로그) DTO
export interface SpeakingRequestDto {
  speakingRequestId: number;
  meetingId: number;
  memberId: number;
  memberName: string;
  status: string; // 예: "requested" | "approved" | "finished" (스웨거엔 string으로 표기)
  requestedAt: string; // ISO
  approvedAt: string | null;
  finishedAt: string | null;
}

export interface MeetingJujuCreateRequest {
  meetingId: number;
  memberId: number;
  jujuNum: string;
}

export interface MeetingJujuUpdateRequest {
  meetingId: number;
  memberId: number;
  jujuNum: string;
  voice: boolean;
}

// ====== API functions ======
export async function getMeeting(meetingId: number) {
  const { data } = await axiosInstance.get<MeetingDto>(
    API.meetingById(meetingId)
  );
  return data;
}

export async function getMeetingJujuList(meetingId: number) {
  const { data } = await axiosInstance.get<MeetingJujuDto[]>(
    API.jujuList(meetingId)
  );
  return data;
}

export async function getMyMeetingJuju(meetingId: number) {
  const { data } = await axiosInstance.get<MeetingJujuDto>(
    API.myJuju(meetingId)
  );
  return data;
}

export async function createMeetingJuju(payload: MeetingJujuCreateRequest) {
  const { data } = await axiosInstance.post<MeetingJujuDto>(
    API.jujuCreate,
    payload
  );
  return data;
}

export async function updateMeetingJujuVoice(
  payload: MeetingJujuUpdateRequest
) {
  const { data } = await axiosInstance.post<MeetingJujuDto>(
    API.jujuVoice,
    payload
  );
  return data;
}

export async function deleteMeetingJuju(memberId: number, meetingId: number) {
  await axiosInstance.delete(API.jujuDelete(memberId, meetingId));
}

export async function getSpeakingRequests(meetingId: number) {
  const { data } = await axiosInstance.get<SpeakingRequestDto[]>(
    API.speakingRequests(meetingId)
  );
  return data;
}
