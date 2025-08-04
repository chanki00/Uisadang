export interface MeetingDetail {
    id: number;
    title: string;
    companyName: string;
    description: string;
    isOffline: boolean;
    location: string;
    isPublic: boolean;
    status: string;
    totalStocks: number;
    videoUrl: string | null;
    hostId: string;
    datetime: string;
}
