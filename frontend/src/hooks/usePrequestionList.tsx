import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { Prequestiontype } from '../types/Prequestiontype';

const BASE_URL = import.meta.env.VITE_BACKEND_BASE_URL;

const getPrequestionList = async (meetingId: number): Promise<Prequestion[]> => {
    const response = await axios.get(`${BASE_URL}/v1/prequestion`, {
        params: { meetingId }, //
    });
    return response.data;
};
export const usePrequestionList = (meetingId: number) => {
    return useQuery({
        queryKey: ['prequestionList', meetingId],
        queryFn: () => getPrequestionList(meetingId),
    });
};