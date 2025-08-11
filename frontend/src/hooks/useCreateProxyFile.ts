import { useState } from 'react';
import axiosInstance from './axiosInstance';

export type ProxyCreateBody = {
    meetingId: number;
    jujuNum: string;
    delegatedStocks: number;
    proxyType: '일반' | '공증';
    status: '대기' | '승인' | '반려'; // 제출은 '대기'
    fileName: string;
    filePath: string;
};

export const useCreateProxyFile = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<unknown>(null);

    const createProxyFile = async (body: ProxyCreateBody) => {
        setLoading(true);
        setError(null);
        try {
            // 필요 없는 필드는 일절 포함하지 않음
            const payload: ProxyCreateBody = {
                meetingId: body.meetingId,
                jujuNum: body.jujuNum,
                delegatedStocks: Number(body.delegatedStocks),
                proxyType: body.proxyType,
                status: body.status ?? '대기', // 안전망
                fileName: body.fileName,
                filePath: body.filePath,
            };

            const { data } = await axiosInstance.post('/v1/proxy-file', payload, {
                withCredentials: true,
            });
            return data;
        } catch (e) {
            setError(e);
            throw e;
        } finally {
            setLoading(false);
        }
    };

    return { createProxyFile, loading, error };
};
