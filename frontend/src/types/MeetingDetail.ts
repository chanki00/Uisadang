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
    int: string;
    // int , total stocks 일훈님이 수정하심
    datetime: string;
}
