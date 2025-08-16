// src/api/additionalDocument.ts
import axiosInstance from '../hooks/axiosInstance';

export type AdditionalDocumentReq = {
    meetingId: number;
    memberId: number;      // AuthContext의 user.id 사용
    fileName: string;
    filePath: string;
};

export const postAdditionalDocument = async (payload: AdditionalDocumentReq) => {
    const { data } = await axiosInstance.post('/v1/additional-document', payload);
    return data;
};
