export interface SplitVote {
    id: number;
    agendaId: number;
    meetingId: number;
    jujuNum: string;
    requestedAt: string;
    stocks: number;
    status: string;
    rejectionReason: string;
    approvedAt: string;
    fileName: string;
    filePath: string;
}