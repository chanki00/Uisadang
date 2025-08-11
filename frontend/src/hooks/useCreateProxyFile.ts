import { useState } from 'react';
import axiosInstance from './axiosInstance';

export type ProxyCreateBody = {
    meetingId: number;
    jujuNum: string;
    delegatedStocks: number;
    proxyType: '일반' | '공증';
    fileName: string;
    filePath: string;
    status?: '대기' | '승인' | '반려';
    submittedAt?: string;
};

export const useCreateProxyFile = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<unknown>(null);

    const createProxyFile = async (body: ProxyCreateBody) => {
        setLoading(true);
        setError(null);
        try {
            // 일반 위임장은 항상 '대기'로 고정 (안전망)
            const payload =
                body.proxyType === '일반'
                    ? {
                        ...body,
                        status: '대기',
                        submittedAt: body.submittedAt ?? new Date().toISOString(),
                    }
                    : body;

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
