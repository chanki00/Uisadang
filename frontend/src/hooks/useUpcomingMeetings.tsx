import { useEffect, useState } from 'react';
import api from '../services/api';
import { Meeting } from '../types/Meeting';

export const useUpcomingMeetings = () => {
    const [meetings, setMeetings] = useState<Meeting[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchMeetings = async () => {
            try {
                const res = await api.get<Meeting[]>('/v1/meetings/upcoming'); // ✅ 여기 주의!
                setMeetings(res.data);
            } catch (err) {
                console.error('예정된 주주총회 정보 불러오기 실패:', err);
                setError('주주총회 정보를 불러올 수 없습니다.');
            } finally {
                setLoading(false);
            }
        };

        fetchMeetings();
    }, []);

    return { meetings, loading, error };
};
