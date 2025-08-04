// src/types/Meeting.ts
export interface Meeting {
    meetingId: number;
    title: string;
    companyName: string;
    description: string;
    isOffline: boolean;
    location: string | null;
    isPublic: boolean;
    status: string;
    issuedShares: number | null;
    videoUrl: string | null;
    hostId: string;
    datetime: string;
}

