import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { Prequestion } from '../types/Prequestion';

const BASE_URL = import.meta.env.VITE_BACKEND_BASE_URL;

const getPrequestion = async (id: number): Promise<Prequestion> => {
    const response = await axios.get(`${BASE_URL}/v1/prequestion/${id}`);
    return response.data;
};

export const usePrequestionList = (id: number) => {
    return useQuery({
        queryKey: ['prequestion', id],
        queryFn: () => getPrequestion(id),
        enabled: !!id, // id가 존재할 때만 실행
    });
};