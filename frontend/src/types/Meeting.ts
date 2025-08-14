// src/types/Meeting.ts
export interface Meeting {
    id: number;                     
    title: string;
    companyName: string;
    description: string;
    isOffline: boolean;
    location: string | null;
    isPublic: boolean;
    status: string;
    issuedShares: number | null;
    videoUrl: string | null;
    int: string;
    datetime: string;
}

