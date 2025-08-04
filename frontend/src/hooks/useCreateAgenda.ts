import { useState } from 'react';
import axios from 'axios';
import { CreateAgendaRequest } from '../types/AgendaRequest';

export const useCreateAgenda = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const createAgenda = async (agendaData: CreateAgendaRequest) => {
        setLoading(true);
        setError(null);
        try {
            const res = await axios.post(`${import.meta.env.VITE_BACKEND_BASE_URL}/v1/agenda`, agendaData);
            return res.data;
        } catch (err: any) {
            setError(err.response?.data?.message || '안건 생성 실패');
            throw err;
        } finally {
            setLoading(false);
        }
    };

    return { createAgenda, loading, error };
};
