// src/hooks/useCreateProxyFile.ts
import { useState } from 'react';
import axiosInstance from './axiosInstance';

export type ProxyCreateBody = {
    meetingId: number;
    jujuNum: string;
    delegatedStocks: number;
    proxyType: '일반' | '공증';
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
            const res = await axiosInstance.post('/v1/proxy-file', body, {
                withCredentials: true,
            });
            return res.data;
        } finally {
            setLoading(false);
        }
    };

    return { createProxyFile, loading, error };
};
