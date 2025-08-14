import axiosInstance from '../hooks/axiosInstance';
import type { JujuDto } from '../types/Juju'; // { meetingId, jujuNum, stocks, ... }

export async function findByJujuNum(jujuNum: string) {
  // Swagger: POST /v1/juju/num, body = "jujuNum" (string)
  const { data } = await axiosInstance.post<JujuDto[]>('/v1/juju/num', jujuNum, {
    headers: { 'Content-Type': 'application/json' },
  });
  return data; // 주주명부 배열
}
