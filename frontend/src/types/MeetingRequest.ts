export interface CreateMeetingRequest {
    title: string;
    companyName: string;
    description: string;
    isOffline: boolean;
    location: string;
    isPublic: boolean;
    status: string;
    totalStocks: number;
    videoUrl: string;
    hostId: number;
    datetime: string;
}