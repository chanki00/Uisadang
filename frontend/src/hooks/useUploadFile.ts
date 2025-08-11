// src/hooks/useUploadFile.ts
import { useMutation } from 'react-query';
import axiosInstance from './axiosInstance';

export type UploadResponse = { fileName: string; filePath: string };

export const useUploadFile = () => {
    return useMutation(async (file: File): Promise<UploadResponse> => {
        const fd = new FormData();
        fd.append('file', file);

        const res = await axiosInstance.post('/v1/file/upload', fd, {
            headers: { 'Content-Type': 'multipart/form-data' },
            withCredentials: true, // 쿠키 쓰면 유지
        });
        return res.data;
    });
};