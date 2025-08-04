import { useState } from 'react';
import axios from 'axios';
import { CreateMeetingRequest } from '../types/MeetingRequest';

const BASE_URL = import.meta.env.VITE_BACKEND_BASE_URL;

export const useCreateMeeting = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const createMeeting = async (meetingData: CreateMeetingRequest) => {
        setLoading(true);
        setError(null);
        try {
            const response = await axios.post(`${BASE_URL}/v1/meeting`, meetingData);
            return response.data;
        } catch (err: any) {
            setError(err.response?.data?.message || '총회 생성 실패');
            throw err;
        } finally {
            setLoading(false);
        }
    };

    return { createMeeting, loading, error };
};