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


export type PollState = {
  status: "running" | "ended" | string;
  agendaId: number;
  counts: { agree: number; disagree: number; abstain: number };
  total: number;
};

// 백엔드 원본 예시:
// { status: "ended", result: { "찬성": "0", "반대": "0", "기권": "0" }, agendaId: 34 }
type PollStateRaw = {
  status: string;
  result?: Record<string, string | number>;
  agendaId: number;
};

const toNumber = (v: unknown) => (Number.isFinite(Number(v)) ? Number(v) : 0);

const toPollState = (raw: PollStateRaw): PollState => {
  const agree = toNumber(raw.result?.["찬성"]);
  const disagree = toNumber(raw.result?.["반대"]);
  const abstain = toNumber(raw.result?.["기권"]);
  return {
    status: (raw.status as any) ?? "",
    agendaId: Number(raw.agendaId),
    counts: { agree, disagree, abstain },
    total: agree + disagree + abstain,
  };
};

export async function getPollState(agendaId: number): Promise<PollState> {
  const { data } = await axiosInstance.get(`/v1/poll/state/${agendaId}`);
  return toPollState(data as PollStateRaw);
}
