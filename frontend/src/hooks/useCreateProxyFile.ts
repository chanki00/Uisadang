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

    // 선택(공증일 때만 의미 있음)
    nationality?: string;
    notaryOffice?: string;

    // 서버 제약 회피용(대기는 필수로 보냄)
    status?: '대기' | '승인' | '반려';
    rejectionReason?: string;
    submittedAt?: string;
    approvedAt?: string | null; // 대기에서는 안 보냄
};

export const useCreateProxyFile = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<unknown>(null);

    const createProxyFile = async (body: ProxyCreateBody) => {
        setLoading(true);
        setError(null);
        try {
            // ✅ 백엔드 스키마 맞춰 안전한 payload 구성
            const isGeneral = body.proxyType === '일반';
            const payload: any = {
                meetingId: body.meetingId,
                jujuNum: body.jujuNum,
                delegatedStocks: body.delegatedStocks,
                proxyType: body.proxyType,        // '일반' | '공증'
                fileName: body.fileName,
                filePath: body.filePath,
                status: '대기',                   // 일반은 항상 대기
                submittedAt: body.submittedAt ?? new Date().toISOString(),
                rejectionReason: body.rejectionReason ?? '',
            };

            // 공증일 때만 공증 필드 추가
            if (!isGeneral) {
                payload.nationality = body.nationality ?? '';
                payload.notaryOffice = body.notaryOffice ?? '';
                if (body.approvedAt != null) payload.approvedAt = body.approvedAt;
            }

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
