import React, { useState } from 'react';
import { useParams } from 'react-router-dom';
import '../../styles/DocumentUploadPage.css';

const DocumentUploadPage: React.FC = () => {
    const { type, id } = useParams();
    const [file, setFile] = useState<File | null>(null);
    const [agenda, setAgenda] = useState<string[]>([]);
    const [authenticated, setAuthenticated] = useState(false);

    // 주주제안서 관련
    const [proposalTitle, setProposalTitle] = useState('');
    const [proposalContent, setProposalContent] = useState('');

    // 질의서 관련
    const [questionTitle, setQuestionTitle] = useState('');
    const [questionContent, setQuestionContent] = useState('');

    // 공증위임장 & 위임장 관련
    const [principalName, setPrincipalName] = useState('');
    const [nationality, setNationality] = useState('');
    const [proxyName, setProxyName] = useState('');
    const [shares, setShares] = useState('');
    const [weeks, setWeeks] = useState('');

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setFile(file);
    };

    const handleRemoveFile = () => {
        setFile(null);
    };

    const toggleAgendaSelection = (value: string) => {
        setAgenda(prev => prev.includes(value) ? prev.filter(item => item !== value) : [...prev, value]);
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

        if (type === 'split_vote') formData.append('agenda', agenda.join(','));
        if (type === 'proposal') {
            formData.append('proposalTitle', proposalTitle);
            formData.append('proposalContent', proposalContent);
        }
        if (type === 'question') {
            formData.append('questionTitle', questionTitle);
            formData.append('questionContent', questionContent);
        }
        if (type === 'notarization' || type === 'proxy') {
            formData.append('principalName', principalName);
            formData.append('nationality', nationality);
            formData.append('proxyName', proxyName);
            formData.append('shares', shares);
            formData.append('weeks', weeks);
        }

        fetch('/api/documents/upload', {
            method: 'POST',
            body: formData,
        })
            .then(res => res.ok ? alert('제출 완료!') : alert('제출 실패'))
            .catch(() => alert('서버 오류'));
    };

    const renderNotice = () => {
        switch (type) {
            case 'proxy':
                return '※ 위임장은 총회 참석이 어려운 주주가 대리인을 지정하여 위임할 수 있는 서류입니다. 제출 기한: 총회 전일 18시까지. PASS 인증 후 제출해주세요.';
            case 'split_vote':
                return '※ 불통일 의결권 행사서는 안건별로 찬반을 다르게 행사하는 경우에 작성합니다. 제출 기한: 총회 3일 전까지.';
            case 'proposal':
                return '※ 주주제안서는 의안을 제안하는 문서입니다. 기한: 정관상 제안 접수 마감일까지.';
            case 'question':
                return '※ 질의서는 총회 전 사전 질문을 제출할 수 있는 서류입니다. 제출 기한: 총회 3일 전까지.';
            case 'notarization':
                return '※ 공증위임장은 대리권의 법적 효력을 위해 공증된 위임장을 제출하는 경우입니다. 기한: 총회 전일 12시까지.';
            default:
                return '';
        }
    };

    return (
        <div className="document-upload-container">
            <div className="document-upload-card">
                <h2 style={{ textAlign: 'center', marginBottom: '24px' }}>
                    {type === 'proxy' && '위임장 제출'}
                    {type === 'split_vote' && '불통일 의결권 행사서 제출'}
                    {type === 'proposal' && '주주제안서 제출'}
                    {type === 'question' && '사전질의서 제출'}
                    {type === 'notarization' && '공증위임장 제출'}
                </h2>

                <div style={{ color: '#555', backgroundColor: '#f3f3f3', padding: '1rem', borderRadius: '5px', marginBottom: '1rem' }}>
                    {renderNotice()}
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="form-section">
                        <div><strong>총회 ID:</strong> {id}</div>
                    </div>

                    {type === 'proxy' && (
                        <>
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
                            <div className="form-section">
                                <label className="form-label">위임받은 주식 수</label>
                                <input className="form-input" value={weeks} onChange={(e) => setWeeks(e.target.value)} />
                            </div>
                        </>
                    )}

                    {type === 'split_vote' && (
                        <div className="form-section">
                            <label className="form-label">불통일 의결권 행사할 안건 선택</label>
                            <div>
                                {['안건1 - 재무제표 승인', '안건2 - 사내이사 선임', '안건3 - 감사 선임'].map((label, i) => {
                                    const value = `agenda${i + 1}`;
                                    return (
                                        <label key={value} style={{ display: 'block', marginBottom: '0.5rem' }}>
                                            <input
                                                type="checkbox"
                                                value={value}
                                                checked={agenda.includes(value)}
                                                onChange={() => toggleAgendaSelection(value)}
                                            /> {label}
                                        </label>
                                    );
                                })}
                            </div>
                        </div>
                    )}

                    {type === 'proposal' && (
                        <>
                            <div className="form-section">
                                <label className="form-label">제안 제목</label>
                                <input className="form-input" value={proposalTitle} onChange={(e) => setProposalTitle(e.target.value)} />
                            </div>
                            <div className="form-section">
                                <label className="form-label">제안 요지</label>
                                <textarea className="form-textarea" value={proposalContent} onChange={(e) => setProposalContent(e.target.value)} />
                            </div>
                        </>
                    )}

                    {type === 'question' && (
                        <>
                            <div className="form-section">
                                <label className="form-label">질문 제목</label>
                                <input className="form-input" value={questionTitle} onChange={(e) => setQuestionTitle(e.target.value)} />
                            </div>
                            <div className="form-section">
                                <label className="form-label">질문 내용</label>
                                <textarea className="form-textarea" value={questionContent} onChange={(e) => setQuestionContent(e.target.value)} />
                            </div>
                        </>
                    )}

                    {type === 'notarization' && (
                        <>
                            <div className="form-section">
                                <label className="form-label">위임자 성명</label>
                                <input className="form-input" value={principalName} onChange={(e) => setPrincipalName(e.target.value)} />
                            </div>
                            <div className="form-section">
                                <label className="form-label">국적</label>
                                <input className="form-input" value={nationality} onChange={(e) => setNationality(e.target.value)} />
                            </div>
                            <div className="form-section">
                                <label className="form-label">공증기관</label>
                                <input className="form-input" value={proxyName} onChange={(e) => setProxyName(e.target.value)} />
                            </div>
                            <div className="form-section">
                                <label className="form-label">위임받은 주식 수 </label>
                                <input className="form-input" value={weeks} onChange={(e) => setWeeks(e.target.value)} />
                            </div>
                        </>
                    )}

                    <div className="form-section">
                        <label className="form-label">파일 업로드</label>
                        <div
                            className="upload-box"
                            onClick={() => document.getElementById('document-upload-input')?.click()}
                        >
                            <span className="upload-message">파일을 클릭하여 업로드</span>
                            <div className="upload-subtext">PDF, JPG, PNG</div>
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