// src/api/juju.ts
import axiosInstance from '../hooks/axiosInstance';

type JujuDto = {
  id: number;
  jujuListFileId: number;
  meetingId: number;
  jujuNum: string;
  jujuName: string;
  stocks: number;
  stockType: string;
};

export async function findByJujuNum(meetingId: number | string, jujuNum: string) {
  const { data } = await axiosInstance.post<JujuDto>(`/v1/juju/num/${meetingId}`, {
    jujuNum,
  });
  return data;
}
