import React, { useState } from 'react';
import { useParams } from 'react-router-dom';
import '../../styles/DocumentUploadPage.css';

import { useMeetingDetail } from '../../hooks/useMeetingDetail';

import ProposalForm from './ProposalForm';
import ProxyForm from './ProxyForm';
import SplitVoteForm from './SplitVoteForm';
import QuestionForm from './QuestionForm';
import NotarizationForm from './NotarizationForm';

const DocumentUploadPage: React.FC = () => {
    const { type, id } = useParams();
    const meetingId = Number(id);
    const { data: meeting, loading, error } = useMeetingDetail(meetingId);

    const [file, setFile] = useState<File | null>(null);
    const [agenda, setAgenda] = useState<string[]>([]);
    const [authenticated, setAuthenticated] = useState(false);

    const [proposalTitle, setProposalTitle] = useState('');
    const [proposalContent, setProposalContent] = useState('');

    const [questionTitle, setQuestionTitle] = useState('');
    const [questionContent, setQuestionContent] = useState('');

    const [principalName, setPrincipalName] = useState('');
    const [nationality, setNationality] = useState('');
    const [proxyName, setProxyName] = useState('');
    const [shares, setShares] = useState('');
    const [jujuNum, setJujuNum] = useState('');
    const [delegatedStocks, setDelegatedStocks] = useState('');

    const formTitle = {
        proxy: '위임장 제출',
        split_vote: '불통일 의결권 행사서 제출',
        proposal: '주주제안서 제출',
        question: '사전질의서 제출',
        notarization: '공증위임장 제출',
    }[type!] || '문서 제출';

    const uploadFile = async (): Promise<{ filePath: string; fileName: string } | null> => {
        if (!file || !type) return null;

        const formData = new FormData();
        formData.append('file', file);
        formData.append('type', type); // e.g., proxy, proposal, ...

        try {
            const res = await fetch('/uploads', {
                method: 'POST',
                body: formData,
            });
            if (!res.ok) throw new Error('파일 업로드 실패');
            return await res.json();
        } catch (err) {
            alert('파일 업로드 중 오류가 발생했습니다.');
            return null;
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!file) return alert('파일을 선택해주세요.');
        if (type === 'proxy' && !authenticated) return alert('PASS 인증이 필요합니다.');

        const uploadResult = await uploadFile();
        if (!uploadResult) return;

        const { filePath, fileName } = uploadResult;
        const basePayload = {
            meetingId,
            jujuNum,
            filePath,
            fileName,
            submittedAt: new Date().toISOString(),
            status: '대기',
        };

        let endpoint = '';
        let payload: any = {};

        switch (type) {
            case 'proxy':
                endpoint = '/v1/proxyfile';
                payload = {
                    ...basePayload,
                    delegatedStocks: Number(delegatedStocks),
                    ownedStocks: 0,
                };
                break;
            case 'proposal':
                endpoint = '/v1/proposal';
                payload = {
                    ...basePayload,
                    proposalTitle,
                    proposalContent,
                };
                break;
            case 'question':
                endpoint = '/v1/question';
                payload = {
                    ...basePayload,
                    questionTitle,
                    questionContent,
                };
                break;
            case 'split_vote':
                endpoint = '/v1/split-vote';
                payload = {
                    ...basePayload,
                    agenda: agenda.join(','),
                };
                break;
            case 'notarization':
                endpoint = '/v1/notarization';
                payload = {
                    ...basePayload,
                    principalName,
                    nationality,
                    proxyName,
                    delegatedStocks: Number(delegatedStocks),
                };
                break;
            default:
                return alert('올바르지 않은 문서 유형입니다.');
        }

        const res = await fetch(endpoint, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(payload),
        });

        if (res.ok) alert('제출 완료!');
        else alert('제출 실패');
    };

    const renderNotice = () => {
        switch (type) {
            case 'proxy':
                return '※ 위임장은 총회 참석이 어려운 주주가 대리인을 지정하여 위임할 수 있는 서류입니다.';
            case 'split_vote':
                return '※ 안건별로 찬반이 다른 경우 작성하는 서류입니다.';
            case 'proposal':
                return '※ 주주가 안건을 제안할 때 작성하는 서류입니다.';
            case 'question':
                return '※ 총회 전 질문사항을 제출할 때 사용합니다.';
            case 'notarization':
                return '※ 법적 효력을 위한 공증 위임장입니다.';
            default:
                return '';
        }
    };

    return (
        <div className="document-upload-container">
            <div className="document-upload-card">
                <h2 style={{ textAlign: 'center', marginBottom: '1rem' }}>
                    {loading
                        ? '총회 정보 불러오는 중...'
                        : error
                        ? error
                        : `${meeting?.title} - ${formTitle}`}
                </h2>

                <div className="form-section">
                    <div>
                        <strong>회사명:</strong> {meeting?.companyName || '(회사명 없음)'}
                    </div>
                    <div>
                        <strong>일시:</strong> {meeting?.datetime || '(정보 없음)'}
                    </div>
                    <div>
                        <strong>장소:</strong> {meeting?.location || '(온라인으로만 진행됨)'}
                    </div>
                    <div>
                        <strong>내용:</strong> {meeting?.description || '(내용 없음)'}
                    </div>
                </div>

                <div
                    style={{
                        backgroundColor: '#f3f3f3',
                        padding: '1rem',
                        borderRadius: '5px',
                        marginBottom: '1rem',
                    }}
                >
                    {renderNotice()}
                </div>

                <form onSubmit={handleSubmit}>
                    {type === 'proposal' && (
                        <ProposalForm
                            proposalTitle={proposalTitle}
                            proposalContent={proposalContent}
                            jujuNum={jujuNum}
                            onChangeTitle={setProposalTitle}
                            onChangeContent={setProposalContent}
                            onChangeJujuNum={setJujuNum}
                        />
                    )}

                    {type === 'split_vote' && (
                        <SplitVoteForm
                            agenda={agenda}
                            jujuNum={jujuNum}
                            toggleAgendaSelection={(v) =>
                                setAgenda((prev) =>
                                    prev.includes(v) ? prev.filter((a) => a !== v) : [...prev, v]
                                )
                            }
                            onChangeJujuNum={setJujuNum}
                        />
                    )}

                    {type === 'question' && (
                        <QuestionForm
                            questionTitle={questionTitle}
                            questionContent={questionContent}
                            jujuNum={jujuNum}
                            onChangeTitle={setQuestionTitle}
                            onChangeContent={setQuestionContent}
                            onChangeJujuNum={setJujuNum}
                        />
                    )}

                    {type === 'proxy' && (
                        <ProxyForm
                            authenticated={authenticated}
                            jujuNum={jujuNum}
                            delegatedStocks={delegatedStocks}
                            onAuthenticate={() => {
                                alert('PASS 인증 완료 (모의)');
                                setAuthenticated(true);
                            }}
                            onChangeJujuNum={setJujuNum}
                            onChangeDelegatedStocks={setDelegatedStocks}
                        />
                    )}

                    {type === 'notarization' && (
                        <NotarizationForm
                            principalName={principalName}
                            nationality={nationality}
                            proxyName={proxyName}
                            jujuNum={jujuNum}
                            delegatedStocks={delegatedStocks}
                            onChangePrincipal={setPrincipalName}
                            onChangeNation={setNationality}
                            onChangeProxy={setProxyName}
                            onChangeJujuNum={setJujuNum}
                            onChangeDelegatedStocks={setDelegatedStocks}
                        />
                    )}

                    {/* 공통: 파일 업로드 */}
                    <div className="form-section">
                        <label className="form-label">파일 업로드</label>
                        <div
                            className="upload-box"
                            onClick={() =>
                                document.getElementById('document-upload-input')?.click()
                            }
                        >
                            <span className="upload-message">파일을 클릭하여 업로드</span>
                            <div className="upload-subtext">PDF, JPG, PNG</div>
                            <input
                                id="document-upload-input"
                                type="file"
                                accept=".pdf,.jpg,.png"
                                style={{ display: 'none' }}
                                onChange={(e) => {
                                    const f = e.target.files?.[0];
                                    if (f) setFile(f);
                                }}
                            />
                        </div>
                        {file && (
                            <div className="uploaded-file-row">
                                <span>업로드 파일: {file.name}</span>
                                <button
                                    type="button"
                                    onClick={() => setFile(null)}
                                    className="remove-file-button"
                                >
                                    삭제
                                </button>
                            </div>
                        )}
                    </div>

                    {(type !== 'proxy' || authenticated) && (
                        <button type="submit" className="submit-button">
                            제출하기
                        </button>
                    )}
                </form>
            </div>
        </div>
    );
};

export default DocumentUploadPage;
