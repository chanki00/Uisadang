import { useState } from 'react';
import axiosInstance from './axiosInstance';

export type UploadResponse = { fileName: string; filePath: string };

export const useUploadFile = () => {
    const [uploading, setUploading] = useState(false);
    const [data, setData] = useState<UploadResponse | null>(null);
    const [error, setError] = useState<unknown>(null);

    const uploadFile = async (file: File): Promise<UploadResponse> => {
        setUploading(true);
        setError(null);
        try {
            const fd = new FormData();
            fd.append('file', file);

            const res = await axiosInstance.post<UploadResponse>('/v1/file/upload', fd, {
                headers: { 'Content-Type': 'multipart/form-data' },
                withCredentials: true,
            });
            setData(res.data);
            return res.data;
        } catch (e) {
            setError(e);
            throw e;
        } finally {
            setUploading(false);
        }
    };

    return { uploadFile, uploading, data, error };
};
