// src/api/vote.ts
import axiosInstance from '../hooks/axiosInstance';

export async function startVote(agendaId: number) {
  const { data } = await axiosInstance.post(`/v1/poll/start/${agendaId}`);
  return data as { ok: boolean };
}

export async function endVote(
  agendaId: number,
  quorum: number,
  attendstocks: number
) {
  const payload = {  quorum, attendstocks }; // JSON 본문
  const { data } = await axiosInstance.post(`/v1/poll/end/${agendaId}`, payload);
  return data as { ok: boolean };
}