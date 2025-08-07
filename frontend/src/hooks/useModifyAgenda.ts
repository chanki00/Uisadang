import { useState } from 'react';
import axiosInstance from './axiosInstance';

export interface ModifyAgendaRequest {
    id: number;
    meetingId: number;
    title: string;
    description: string;
    type: string;
    totalStocks: number;
}

export const useModifyAgenda = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const modifyAgenda = async (agendaData: ModifyAgendaRequest) => {
        setLoading(true);
        setError(null);
        try {
            const res = await axiosInstance.put(`/v1/agenda/${agendaData.id}`, agendaData);
            return res.data;
        } catch (err: any) {
            setError(err.response?.data?.message || '안건 수정 실패');
            throw err;
        } finally {
            setLoading(false);
        }
    };

    return { modifyAgenda, loading, error };
};
