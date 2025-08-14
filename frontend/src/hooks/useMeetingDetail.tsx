import { useEffect, useState } from 'react';
import axios from 'axios';
import { MeetingDetail } from '../types/MeetingDetail';


export const useMeetingDetail = (id: number) => {
    const [data, setData] = useState<MeetingDetail | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const BASE_URL = import.meta.env.VITE_BACKEND_BASE_URL;

    useEffect(() => {
        axios.get(`${BASE_URL}/v1/meeting/id/${id}`)
            .then(res => setData(res.data))
            .catch(() => setError('총회 정보를 불러오지 못했습니다.'))
            .finally(() => setLoading(false));
    }, [id]);

    return { data, loading, error };
};