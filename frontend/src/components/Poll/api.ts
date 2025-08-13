import axios from 'axios';
import type { PollStateResponse, VoteRequest } from './types';

export const BASE_URL = import.meta.env.VITE_BACKEND_BASE_URL || '';

export async function startPoll(agendaId: number) {
  const { data } = await axios.post(
    `${BASE_URL}/v1/poll/start`,
    { agendaId },
    { withCredentials: true }
  );
  return data as { success: boolean };
}

export async function fetchPollState(agendaId: number) {
  const { data } = await axios.get(`${BASE_URL}/v1/poll/state/${agendaId}`, {
    withCredentials: true,
  });
  return data as PollStateResponse;
}

export async function submitVote(body: VoteRequest) {
  try {
    const { data } = await axios.post(`${BASE_URL}/v1/poll/vote`, body, {
      withCredentials: true,
      validateStatus: () => true, // handle 409 in-code
    });
    if ((data as any).error) throw new Error((data as any).error);
    return data as { success: boolean; result: Record<string, any> };
  } catch (err) {
    throw err;
  }
}

export async function endPoll(agendaId: number, quorum?: number, attendStocks?: number) {
  const payload: Record<string, number> = { agendaId } as any;
  if (typeof quorum === 'number') payload.quorum = quorum;
  if (typeof attendStocks === 'number') payload.attendStocks = attendStocks;

  const { data } = await axios.post(`${BASE_URL}/v1/poll/end`, payload, {
    withCredentials: true,
  });
  return data as { success: boolean };
}