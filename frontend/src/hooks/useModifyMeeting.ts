// src/hooks/useModifyMeeting.ts
import { useState } from 'react';
import axiosInstance from './axiosInstance';

export const useModifyMeeting = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const modifyMeeting = async (meetingId: number, meetingData: any) => {
        setLoading(true);
        setError(null);
        try {
            const res = await axiosInstance.put(`/v1/meeting/${meetingId}`, meetingData);
            return res.data;
        } catch (err: any) {
            setError(err.response?.data?.message || '총회 수정 실패');
            throw err;
        } finally {
            setLoading(false);
        }
    };

    return { modifyMeeting, loading, error };
};
