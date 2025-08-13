export type PollStatus = 'idle' | 'running' | 'ended';

export type VoteChoice = '찬성' | '반대' | '기권';

export interface VoteRequest {
  agendaId: number;
  meetingId: number;
  memberId: number;
  votes: Record<string, VoteChoice>; // e.g. { main: '찬성' } or multi-question ballots
}

export interface PollStateResponse {
  agendaId: number;
  status: PollStatus;
  result: Record<string, number> | Record<string, { count: number; shares?: number }>; // flexible shape
}

export interface StartEventPayload {
  type: 'start';
  agendaId: number;
  at: number; // epoch ms
}

export interface UpdateEventPayload {
  type: 'update';
  agendaId: number;
  result: Record<string, any>;
  at: number;
}

export interface EndEventPayload {
  type: 'end';
  agendaId: number;
  at: number;
}

export type PollEventPayload = StartEventPayload | UpdateEventPayload | EndEventPayload;