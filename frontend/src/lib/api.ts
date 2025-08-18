import axios from "axios";

export const api = axios.create({
    baseURL: import.meta.env.VITE_BACKEND_BASE_URL, // 예: '/api'
    withCredentials: true,
    timeout: 15000,
});

// 타입 정의
export type VotePayload = {
    meetingId: number;
    agendaId: number;
    memberId: number;
    votes: Record<string, number>;
};

export type StartPayload = {
    agendaId: number;
};

export type EndPayload = {
    agendaId: number;
    quorum?: number;
    attendStocks?: number;
};

export const pollApi = {
    start: (payload: StartPayload) =>
        api.post("/v1/poll/start", payload),

    end: (payload: EndPayload) =>
        api.post("/v1/poll/end", payload),

    vote: (payload: VotePayload) =>
        api.post("/v1/poll/vote", payload),

    state: (agendaId: number) =>
        api.get(`/v1/poll/state/${agendaId}`)
};
