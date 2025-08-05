export interface SplitVote {
    id: number;
    agenda_name: string;
    requested_at: string;
    status: '대기' | '승인' | '반려';
    rejection_reason: string | null;
}