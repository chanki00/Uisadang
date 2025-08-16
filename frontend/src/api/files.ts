// src/api/files.ts
import axiosInstance from '../hooks/axiosInstance';

export interface UploadResponse {
  fileName: string;
  filePath: string;
}

/** multipart/form-data 로 파일 업로드하고 {fileName, filePath}를 반환 */
export async function uploadFile(file: File): Promise<UploadResponse> {
  const fd = new FormData();
  fd.append('file', file); // ← 필드명은 반드시 'file'
  const { data } = await axiosInstance.post('/v1/file/upload', fd, {
    headers: { 'Content-Type': 'multipart/form-data' },
    withCredentials: true,
  });
  return data;
}
