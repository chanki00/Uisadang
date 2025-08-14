import axiosInstance from "../hooks/axiosInstance";

// src/api/agendas.ts
export async function closeAgenda(agendaId: number) {
  const { data } = await axiosInstance.post(`/v1/agendas/${agendaId}/close`);
  return data as { agendaId: number; quorumSharesAtClose: number; closedAt: string };
}