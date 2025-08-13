// src/api/documents.ts
import axiosInstance from '../hooks/axiosInstance';

export const postProposal = (body: {
  meetingId: number; jujuNum: string;
  proposalTitle: string; proposalSummary: string;
  fileName?: string; filePath?: string;
}) => axiosInstance.post('/v1/proposal', body, { withCredentials: true });

export const postPrequestion = (body: {
  meetingId: number; jujuNum: string;
  questionTitle: string; questionContent: string;
  fileName?: string; filePath?: string;
}) => axiosInstance.post('/v1/prequestion', body, { withCredentials: true });

export const postSplitVote = (body: {
  agendaIds: number[];
  meetingId: number;
  jujuNum: string;
  requestedAt: string;
  stocks: number;
  status: '대기' | '승인' | '반려';
  rejectionReason?: string;
  approvedAt?: string;
  fileName?: string;
  filePath?: string;
}) => axiosInstance.post('/v1/split-vote-file', body, { withCredentials: true });

export const postProxyFile = (body: {
  meetingId: number; jujuNum: string;
  delegatedStocks: number;
  proxyType: '일반' | '공증';
  status: '대기' | '승인' | '반려';
  submittedAt: string;
  nationality?: string;
  fileName?: string; filePath?: string;
}) => axiosInstance.post('/v1/proxy-file', body, { withCredentials: true });
