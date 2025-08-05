// // hooks/useSplitVoteHistory.ts
// import { useQuery } from 'react-query';
// import axios from 'axios';
//
//
// export const useSplitVoteHistory = () => {
//     return useQuery<SplitVote[]>('split-vote-history', async () => {
//         const res = await axios.get(`${BASE_URL}/v1/split-vote`); // API 경로 맞게 조정
//         return res.data;
//     });
// };