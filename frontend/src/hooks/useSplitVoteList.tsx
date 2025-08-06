import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { SplitVote } from '../types/SplitVote';


// 환경변수에서 BASE_URL 가져오기
const BASE_URL = import.meta.env.VITE_BACKEND_BASE_URL;

// API 호출 함수
const getSplitVoteList = async (): Promise<SplitVote[]> => {

    const response = await axios.get(`${BASE_URL}/v1/split-vote`, {
        params: {
            meetingId: 1,
            jujuNum: 'SH-001', // 추후 동적으로 처리 가능
        },
    });
    return response.data;
};

// React Query 훅
export const useSplitVoteList = () => {
    return useQuery<SplitVote[]>({
        queryKey: ['split-voteList'],
        queryFn: getSplitVoteList,
    });
};
