// src/hooks/useMySplitVoteList.ts
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import {MySplitVote} from '../types/MySplitVote'

const BASE_URL = import.meta.env.VITE_BACKEND_BASE_URL;

const fetchMySplitVotes = async (): Promise<MySplitVote[]> => {
    const token = localStorage.getItem('accessToken');
    const response = await axios.get(`${BASE_URL}/v1/split-vote-file/me`, {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });

    return response.data;
};

export const useMySplitVoteList = () => {
    const token = localStorage.getItem('accessToken');

    return useQuery({
        queryKey: ['mySplitVoteList'],
        queryFn: () => fetchMySplitVotes(token!),
        enabled: !!token, // 토큰 없으면 요청 안 함
    });
};