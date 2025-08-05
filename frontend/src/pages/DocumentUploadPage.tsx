import React, { useState } from 'react';
import { useParams } from 'react-router-dom';
import '../styles/DocumentUploadPage.css';

const DocumentUploadPage: React.FC = () => {
    const { id } = useParams(); // 총회 ID
    const [type, setType] = useState('proxy'); // 기본: 위임장
    const [file, setFile] = useState<File | null>(null);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setFile(file);
    };

    const handleRemoveFile = () => {
        setFile(null);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!file) {
            alert('파일을 선택해주세요.');
            return;
        }
        const formData = new FormData();
        formData.append('documentType', type);
        formData.append('file', file);
        formData.append('meetingId', id!);
        fetch(`/api/documents/upload`, {
            method: 'POST',
            body: formData,
        })
            .then((res) => {
                if (res.ok) alert('제출되었습니다.');
                else alert('제출에 실패했습니다.');
            })
            .catch(() => alert('서버 오류'));
    };

    return (
        <div className="document-upload-container">
            <div className="document-upload-card">
                <h2 style={{ textAlign: 'center', marginBottom: '24px' }}>관련 서류 제출</h2>
                <div className="form-section">
                    <div className="form-label"><strong>총회 ID:</strong> {id}</div>
                </div>
                <form onSubmit={handleSubmit}>
                    <div className="form-section">
                        <label className="form-label">문서 종류</label>
                        <select className="form-select" value={type} onChange={(e) => setType(e.target.value)}>
                            <option value="proxy">위임장</option>
                            <option value="split_vote">불통일의결권 행사서</option>
                        </select>
                    </div>
                    <div className="form-section">
                        <label className="form-label">파일 업로드</label>
                        <div
                            className="upload-box"
                            onClick={() => document.getElementById('document-upload-input')?.click()}
                        >
                            <span className="upload-message">파일을 클릭하여 업로드</span>
                            <div className="upload-subtext">지원 형식: PDF, JPG, PNG</div>
                            <input
                                id="document-upload-input"
                                type="file"
                                accept=".pdf,.jpg,.png"
                                style={{ display: 'none' }}
                                onChange={handleFileChange}
                            />
                        </div>
                        {file && (
                            <div className="uploaded-file-row">
                                <span className="uploaded-filename">업로드된 파일: {file.name}</span>
                                <button type="button" className="remove-file-button" onClick={handleRemoveFile}>삭제</button>
                            </div>
                        )}
                    </div>
                    <button type="submit" className="submit-button">제출하기</button>
                </form>
            </div>
        </div>
    );
};

export default DocumentUploadPage;
