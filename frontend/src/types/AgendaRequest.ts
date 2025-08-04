export interface CreateAgendaRequest {
    meetingId: number;
    title: string;
    description: string;
    type: string;
    issuedStocks: number;
}