import axios from 'axios';
import { useEffect, useState } from 'react';
import { Meeting } from '../types/Meeting';

export const useUpcomingMeetings = () => {
    const [meetings, setMeetings] = useState<Meeting[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const BASE_URL = import.meta.env.VITE_BACKEND_BASE_URL;

    useEffect(() => {
        const fetchMeetings = async () => {
            try {
                const res = await axios.get(`${BASE_URL}/v1/meeting/upcoming`);

                // ✅ id → meetingId로 변환
                const normalizedData: Meeting[] = res.data.map((m: any) => ({
                    ...m,
                    meetingId: m.id, // 핵심 포인트!
                }));

                setMeetings(normalizedData);
            } catch (err: any) {
                setError('예정된 주주총회를 불러오지 못했습니다.');
            } finally {
                setLoading(false);
            }
        };

        fetchMeetings();
    }, []);

    return { meetings, loading, error };
};
