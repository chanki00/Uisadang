// ===============================
// src/hooks/sse/types.ts
// ===============================
export type VoteStatusKR = "대기중" | "진행중" | "완료";

export type BaseSSE = {
  type?: string;        // e.g. "vote_opened", "start", "update", "attendance", "end"
  event?: string;       // some servers use 'event'
  v?: number;           // monotonic version / sequence
  at?: number;          // optional timestamp (ms)
  status?: string;      // "진행중" | "완료" ...
  meetingId?: number;
  agendaId?: number;
  payload?: any;        // server-defined payload
  result?: Record<string, number | string | null>;
  attendStocks?: number;
  totalStocks?: number;
  [k: string]: any;
};

export const evtType = (e: BaseSSE) => e?.type || e?.event || "";
export const evtVer  = (e: BaseSSE) => (typeof e?.v === "number" ? e.v : undefined);

export const mapToKR: Record<string, VoteStatusKR> = {
  vote_opened: "진행중",
  start: "진행중",
  vote_closed: "완료",
  end: "완료",
};