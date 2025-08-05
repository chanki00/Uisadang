import React, { useState } from 'react';
import { useParams } from 'react-router-dom';
import '../../styles/DocumentUploadPage.css';

const DocumentUploadPage: React.FC = () => {
    const { type, id } = useParams();
    const [file, setFile] = useState<File | null>(null);
    const [agenda, setAgenda] = useState('');
    const [authenticated, setAuthenticated] = useState(false);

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
        formData.append('documentType', type!);
        formData.append('file', file);
        formData.append('meetingId', id!);
        if (type === 'split_vote') formData.append('agenda', agenda);

        fetch('/api/documents/upload', {
            method: 'POST',
            body: formData,
        })
            .then(res => res.ok ? alert('제출 완료!') : alert('제출 실패'))
            .catch(() => alert('서버 오류'));
    };

    return (
        <div className="document-upload-container">
            <div className="document-upload-card">
                <h2 style={{ textAlign: 'center', marginBottom: '24px' }}>
                    {type === 'proxy' && '위임장 제출'}
                    {type === 'split_vote' && '불통일 의결권 행사서 제출'}
                    {type === 'proposal' && '의안 제출서'}
                    {type === 'question' && '질의서 제출'}
                    {type === 'notarization' && '공증위임장 제출'}
                </h2>

                <form onSubmit={handleSubmit}>
                    <div className="form-section">
                        <div><strong>총회 ID:</strong> {id}</div>
                    </div>

                    {type === 'proxy' && (
                        <div className="form-section">
                            <button
                                type="button"
                                className="submit-button"
                                onClick={() => {
                                    alert('PASS 인증 완료 (모의)');
                                    setAuthenticated(true);
                                }}
                            >
                                PASS 인증하기
                            </button>
                        </div>
                    )}

                    {type === 'split_vote' && (
                        <div className="form-section">
                            <label className="form-label">안건 선택</label>
                            <select value={agenda} onChange={(e) => setAgenda(e.target.value)} className="form-select">
                                <option value="">안건을 선택하세요</option>
                                <option value="안건1">재무제표 승인</option>
                                <option value="안건2">사내이사 선임</option>
                            </select>
                        </div>
                    )}

                    <div className="form-section">
                        <label className="form-label">파일 업로드</label>
                        <div
                            className="upload-box"
                            onClick={() => document.getElementById('document-upload-input')?.click()}
                        >
                            <span className="upload-message">파일을 클릭하여 업로드</span>
                            <div className="upload-subtext">PDF</div>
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
                                <span>업로드 파일: {file.name}</span>
                                <button type="button" onClick={handleRemoveFile} className="remove-file-button">삭제</button>
                            </div>
                        )}
                    </div>

                    {(type !== 'proxy' || authenticated) && (
                        <button type="submit" className="submit-button">제출하기</button>
                    )}
                </form>
            </div>
        </div>
    );
};

export default DocumentUploadPage;
