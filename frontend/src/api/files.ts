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
    const {data} = await axiosInstance.post('/v1/file/upload', fd, {
        headers: {'Content-Type': 'multipart/form-data'},
        withCredentials: true,
    });
    return data;
}

/** S3에 저장된 파일을 GET /v1/file/download?fileName= 로 받아서 저장 */
/** S3 파일 다운로드 (Blob 직접 응답 or 프리사인드 URL 모두 지원) */
export async function downloadFile(s3Key: string, fallbackName?: string) {
    const res = await axiosInstance.get('/v1/file/download', {
        params: {fileName: s3Key},
        responseType: 'arraybuffer',
        transformResponse: [(data) => data], // 원문 그대로 받기
    });

    const contentType = (res.headers['content-type'] as string | undefined)?.toLowerCase() || '';

    // arraybuffer → 문자열 변환 (프리사인드 URL 혹은 JSON 확인용)
    let asText = '';
    try {
        asText = new TextDecoder().decode(res.data as ArrayBuffer);
    } catch {
        /* binary라면 그냥 패스 */
    }

    // ---- Case A: 서버가 프리사인드 URL을 응답한 경우 ----
    const isUrl = /^https?:\/\//i.test(asText.trim());
    if (isUrl || contentType.includes('text') || contentType.includes('json')) {
        let presignedUrl = asText.trim();

        // JSON 형식 {url:"..."} 대비
        if (!isUrl) {
            try {
                const j = JSON.parse(asText);
                if (typeof j === 'string') presignedUrl = j;
                else if (j?.url) presignedUrl = j.url;
            } catch {
                /* 무시 */
            }
        }

        if (!presignedUrl) throw new Error('다운로드 URL을 해석할 수 없습니다.');

        const fileRes = await import('axios').then(({default: axios}) =>
            axios.get(presignedUrl, {responseType: 'blob'})
        );

        let saveAs =
            fallbackName ??
            decodeURIComponent(new URL(presignedUrl).pathname.split('/').pop() || 'download');

        const cd2 = fileRes.headers['content-disposition'] as string | undefined;
        if (cd2) {
            const m = cd2.match(/filename\*?=(?:UTF-8'')?["']?([^"';]+)["']?/i);
            if (m?.[1]) saveAs = decodeURIComponent(m[1]);
        }

        const url = URL.createObjectURL(fileRes.data);
        const a = document.createElement('a');
        a.href = url;
        a.download = saveAs;
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
        return;
    }

    // ---- Case B: 서버가 파일 Blob을 직접 응답한 경우 ----
    const blob = new Blob([res.data], {type: contentType || 'application/octet-stream'});

    let saveAs = fallbackName ?? (s3Key.split('/').pop() || 'download');
    const cd = res.headers['content-disposition'] as string | undefined;
    if (cd) {
        const m = cd.match(/filename\*?=(?:UTF-8'')?["']?([^"';]+)["']?/i);
        if (m?.[1]) saveAs = decodeURIComponent(m[1]);
    }

    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = saveAs;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
}
