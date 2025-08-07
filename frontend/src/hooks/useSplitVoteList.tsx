import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { SplitVote } from '../types/SplitVote';


const BASE_URL = import.meta.env.VITE_BACKEND_BASE_URL;

// ✅ 파라미터 받도록 함수 정의
const getSplitVoteList = async (
    meetingId: number,
    jujuNum: string
): Promise<SplitVote[]> => {
    const response = await axios.get(`${BASE_URL}/v1/split-vote-file`, {
        params: {
            meetingId,
            jujuNum,
        },
    });
    return response.data;
};

// ✅ 커스텀 훅에서 파라미터 받아서 넘기기
export const useSplitVoteList = (meetingId: number, jujuNum: string) => {
    return useQuery<SplitVote[], Error, SplitVote[], [string, number, string]>({
        queryKey: ['split-vote-file', meetingId, jujuNum],
        queryFn: ({ queryKey }) => {
            const [, meetingId, jujuNum] = queryKey;
            return getSplitVoteList(meetingId, jujuNum);
        },
        enabled: !!meetingId && !!jujuNum, // 조건부 요청
    });
};
