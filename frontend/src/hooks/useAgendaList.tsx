import { useEffect, useState } from 'react';
import axios from 'axios';
import { AgendaItem } from '../types/AgendaItem';

export const useAgendaList = (meetingId: number) => {
    const [agendas, setAgendas] = useState<AgendaItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const BASE_URL = import.meta.env.VITE_BACKEND_BASE_URL;

    useEffect(() => {
        axios.get(`${BASE_URL}/v1/agenda`, { params: { meetingId } })
            .then(res => setAgendas(res.data))
            .catch(() => setError('안건 목록을 불러오지 못했습니다.'))
            .finally(() => setLoading(false));
    }, [meetingId]);

    return { agendas, loading, error };
};
