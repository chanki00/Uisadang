import { useQuery } from '@tanstack/react-query';
import axios from 'axios';

// API 호출 함수
const getSplitVoteList = async (): Promise<SplitVote[]> => {
    const response = await axios.get('/v1/splitvote');
    return response.data;
};

// React Query 훅
export const useSplitVoteList = () => {
    return useQuery<SplitVote[]>({
        queryKey: ['splitvoteList'],
        queryFn: getSplitVoteList,
    });
};
