import axios from 'axios';
import { useEffect, useState } from 'react';
import { Meeting } from '../types/Meeting';

export const useUpcomingMeetings = () => {
    const [meetings, setMeetings] = useState<Meeting[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchMeetings = async () => {
            try {
                const res = await axios.get<Meeting[]>('https://i13b109.p.ssafy.io/api/v1/meetings/upcoming');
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
