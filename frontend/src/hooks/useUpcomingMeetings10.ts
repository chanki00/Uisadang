import axios from 'axios';
import { useEffect, useState } from 'react';
import { Meeting } from '../types/Meeting';

export const useUpcomingMeetings10 = () => {
    const [meetings, setMeetings] = useState<Meeting[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const BASE_URL = import.meta.env.VITE_BACKEND_BASE_URL;

    useEffect(() => {
        const fetchMeetings = async () => {
            try {
                const res = await axios.get(`${BASE_URL}/v1/meeting/status/upcoming`); // 기본 10개

                const normalizedData: Meeting[] = res.data.map((m: any) => ({
                    ...m,
                    meetingId: m.meetingId ?? m.id,
                }));

                setMeetings(normalizedData);
            } catch (err) {
                setError('예정된 주주총회를 불러오지 못했습니다.');
            } finally {
                setLoading(false);
            }
        };

        fetchMeetings();
    }, [BASE_URL]);

    return { meetings, loading, error };
};
