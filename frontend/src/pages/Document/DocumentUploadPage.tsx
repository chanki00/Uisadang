// src/pages/Document/DocumentUploadPage.tsx
import React, {useState} from 'react';
import {useLocation, useNavigate, useParams} from 'react-router-dom';
import '../../styles/DocumentUploadPage.css';

import {useMeetingDetail} from '../../hooks/useMeetingDetail';
import {useAgendaList} from '../../hooks/useAgendaList';
import {postProposal, postPrequestion, postProxyFile, postSplitVote} from '../../api/documents';

import ProposalForm from './ProposalForm';
import ProxyForm from './ProxyForm';
import SplitVoteForm from './SplitVoteForm';
import QuestionForm from './QuestionForm';
import NotarizationForm from './NotarizationForm';
import MeetingPickerInline from '../../components/Document/MeetingPickerInline';
import {uploadFile} from "../../api/files";

type UploadType = 'proxy' | 'split_vote' | 'proposal' | 'question' | 'notarization';

/** 타입별 페이지 타이틀 */
const getTitleByType = (type: UploadType) =>
    ({
        proxy: '위임장 제출',
        split_vote: '불통일 의결권 행사서 제출',
        proposal: '주주제안서 제출',
        question: '사전질의서 제출',
        notarization: '공증위임장 제출',
    }[type] ?? '문서 제출');

/** 바깥 컴포넌트: meetingId 유무에 따라 피커 or 내부 폼 렌더 */
const DocumentUploadPage: React.FC = () => {
    const {type, id} = useParams();
    const navigate = useNavigate();
    const location = useLocation();

    const uploadType = ((type as UploadType) || 'proposal') as UploadType;
    const pageTitle = getTitleByType(uploadType);

    const rawId = id ?? '';
    const meetingIdNum = Number(rawId);
    const missingMeeting =
        !rawId || rawId === '0' || Number.isNaN(meetingIdNum) || meetingIdNum <= 0;

    if (missingMeeting) {
        return (
            <div className="document-wrap">
                <div className="document-header"><h2>{pageTitle}</h2></div>
                <div className="document-grid document-grid--stack">
                    <aside className="card hero">
                        <div className="info-title">총회 선택을 해주세요</div>
                        <div className="meeting-desc">
                            사이드바에서 문서를 직접 열면 총회 ID가 없을 수 있어요.
                            아래에서 제출할 총회를 선택하면 계속 진행할 수 있습니다.
                        </div>
                    </aside>
                    <main className="card form-card">
                        <MeetingPickerInline
                            onPick={(pickedId) =>
                                navigate(
                                    `/documents/upload/${uploadType}/${pickedId}${location.search || ''}`,
                                    {replace: true}
                                )
                            }
                        />
                    </main>
                </div>
            </div>
        );
    }

    return <DocumentUploadInner uploadType={uploadType} meetingId={meetingIdNum}/>;
};

export default DocumentUploadPage;

/** 내부 컴포넌트: 실제 폼 + 모든 훅(항상 동일한 순서로 호출) */
const DocumentUploadInner: React.FC<{ uploadType: UploadType; meetingId: number }> = ({
                                                                                          uploadType,
                                                                                          meetingId,
                                                                                      }) => {
    // 🔒 훅은 항상 동일 순서로 호출
    const {data: meeting, loading, error} = useMeetingDetail(meetingId);
    const {agendas} = useAgendaList(meetingId);

    const [file, setFile] = useState<File | null>(null);

    // proposal
    const [proposalTitle, setProposalTitle] = useState('');
    const [proposalSummary, setProposalSummary] = useState('');

    // question
    const [questionTitle, setQuestionTitle] = useState('');
    const [questionContent, setQuestionContent] = useState('');

    // split vote
    const [selectedAgendaIds, setSelectedAgendaIds] = useState<number[]>([]);
    const [stocks, setStocks] = useState<string>('');

    // proxy/notarization
    const [delegatedStocks, setDelegatedStocks] = useState<string>('');
    const [nationality, setNationality] = useState('');
    const [authenticated, setAuthenticated] = useState(false);

    // 공통
    const [jujuNum, setJujuNum] = useState('');
    const [submitting, setSubmitting] = useState(false);

    const formTitle = getTitleByType(uploadType);

    const tipText = (() => {
        switch (uploadType) {
            case 'proposal':
                return '파일 첨부는 선택 사항입니다. (먼저 /v1/file/upload 후 반환된 fileName/filePath를 포함하여 저장됩니다)';
            case 'question':
                return '파일 첨부는 선택 사항입니다.';
            case 'split_vote':
                return '여러 안건을 선택할 수 있습니다. (서버가 다건 미지원이면 항목별로 개별 요청합니다)';
            case 'proxy':
                return 'PASS 본인인증 후 제출 가능합니다.';
            case 'notarization':
                return '공증 위임장: 국적(nationality) 필수, proxyType은 자동으로 "공증"으로 저장됩니다.';
            default:
                return '';
        }
    })();

    const validate = () => {
        if (!jujuNum) return '주주번호(jujuNum)를 입력해주세요.';
        if (uploadType === 'proposal' && (!proposalTitle || !proposalSummary))
            return '제안서 제목과 요약을 입력해주세요.';
        if (uploadType === 'question' && (!questionTitle || !questionContent))
            return '질문 제목과 내용을 입력해주세요.';
        if (uploadType === 'split_vote') {
            if (selectedAgendaIds.length === 0) return '불통일 의결권을 행사할 안건을 선택해주세요.';
            if (!stocks || Number(stocks) <= 0) return '행사할 주식 수를 입력해주세요.';
            if (!file) return '불통일 의결권 파일을 첨부해주세요.';
        }
        if (uploadType === 'proxy' || uploadType === 'notarization') {
            if (!authenticated) return 'PASS 인증이 필요합니다.';
            if (!delegatedStocks || Number(delegatedStocks) <= 0) return '위임받은 주식 수를 입력해주세요.';
            if (uploadType === 'notarization' && !nationality)
                return '국적(nationality)을 입력해주세요.';
            if (!file) return '위임장 파일을 첨부해주세요.';
        }
        return null;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const v = validate();
        if (v) return alert(v);

        setSubmitting(true);
        try {
            // 1) 파일 업로드(필요 시)
            let uploaded: { fileName: string; filePath: string } | null = null;
            const fileRequired = uploadType !== 'proposal' && uploadType !== 'question';

            if (file) {
                const raw = await uploadFile(file);

                // ✅ 응답 키를 방어적으로 정규화
                const fileName =
                    (raw as any)?.fileName ??
                    (raw as any)?.filename ??
                    (raw as any)?.data?.fileName ??
                    (raw as any)?.data?.filename;

                const filePath =
                    (raw as any)?.filePath ??
                    (raw as any)?.filepath ??
                    (raw as any)?.data?.filePath ??
                    (raw as any)?.data?.filepath ??
                    (raw as any)?.url;

                if (!fileName || !filePath) {
                    console.error('UPLOAD RESPONSE (unexpected):', raw);
                    throw new Error('업로드 응답에 fileName/filePath가 없습니다.');
                }

                uploaded = {fileName, filePath};
            } else if (fileRequired) {
                throw new Error('파일이 필요합니다.');
            }

            // 2) 전송
            if (uploadType === 'proposal') {
                await postProposal({
                    meetingId,
                    jujuNum,
                    proposalTitle,
                    proposalSummary,
                    ...(uploaded ?? {}),
                });

            } else if (uploadType === 'question') {
                await postPrequestion({
                    meetingId,
                    jujuNum,
                    questionTitle,
                    questionContent,
                    ...(uploaded ?? {}),
                });

            } else if (uploadType === 'split_vote') {
                const now = new Date().toISOString();
                if (!uploaded) throw new Error('파일 업로드 결과가 없습니다.');

                const agendaIds = Array.from(
                    new Set(
                        selectedAgendaIds
                            .map((n) => Math.trunc(n))
                            .filter((n) => Number.isFinite(n) && n > 0)
                    )
                );
                if (agendaIds.length === 0) throw new Error('선택된 안건이 없습니다.');

                const stocksNum = Math.trunc(Number(stocks));
                if (!stocksNum || stocksNum <= 0) throw new Error('행사할 주식 수가 올바르지 않습니다.');

                const payload: Parameters<typeof postSplitVote>[0] = {
                    agendaIds,
                    meetingId,
                    jujuNum,
                    requestedAt: now,
                    stocks: stocksNum,
                    status: '대기',                 // ✅ 관리자 초기 필터와 맞춤
                    fileName: uploaded.fileName,
                    filePath: uploaded.filePath,
                };

                await postSplitVote(payload);

            } else if (uploadType === 'proxy' || uploadType === 'notarization') {
                if (!uploaded) throw new Error('파일 업로드 결과가 없습니다.');  // 위에서 업로드했는지 확인
                const delegated = Math.trunc(Number(delegatedStocks));
                if (!delegated || delegated <= 0) throw new Error('위임받은 주식 수가 올바르지 않습니다.');

                await postProxyFile({
                    meetingId,
                    jujuNum,
                    delegatedStocks: delegated,
                    proxyType: uploadType === 'notarization' ? '공증' : '일반',
                    status: '대기',
                    submittedAt: new Date().toISOString(),
                    nationality: uploadType === 'notarization' ? nationality : undefined,
                    ...uploaded, // ✅ 이미 업로드한 결과 사용
                });
            }


            alert('제출이 완료되었습니다.');
        } catch (err: any) {
            console.error(err);
            alert(err?.response?.data?.message ?? '제출 중 오류가 발생했습니다.');
        } finally {
            setSubmitting(false);
        }
    };

    const canSubmit =
        (uploadType === 'proposal' && proposalTitle && proposalSummary && jujuNum) ||
        (uploadType === 'question' && questionTitle && questionContent && jujuNum) ||
        (uploadType === 'split_vote' &&
            selectedAgendaIds.length > 0 &&
            Number(stocks) > 0 &&
            !!file &&
            jujuNum) ||
        (uploadType === 'proxy' &&
            authenticated &&
            Number(delegatedStocks) > 0 &&
            !!file &&
            jujuNum) ||
        (uploadType === 'notarization' &&
            authenticated &&  // ✅ 여기 추가
            nationality &&
            Number(delegatedStocks) > 0 &&
            !!file &&
            jujuNum);

    if (loading) return <div className="document-wrap">불러오는 중...</div>;
    if (error) return <div className="document-wrap">오류: {error}</div>;

    return (
        <div className="document-wrap">
            <div className="document-header"><h2>{formTitle}</h2></div>

            <div className="document-grid">
                {/* 좌측 정보 */}
                <div className="card info-card meeting-brief">
                    <h2 className="card-title2">
                        {meeting?.title || `${meeting?.companyName ?? ''} 총회`}
                    </h2>
                    <table className="info-table">
                        <tbody>
                        <tr>
                            <th scope="row">회사명</th>
                            <td>{meeting?.companyName || '-'}</td>
                        </tr>
                        <tr>
                            <th scope="row">일시</th>
                            <td>{meeting?.datetime || '-'}</td>
                        </tr>
                        <tr>
                            <th scope="row">장소</th>
                            <td>{meeting?.location || '-'}</td>
                        </tr>
                        <tr>
                            <th scope="row">안건</th>
                            <td>{agendas?.length ? agendas.map(a => a.title).join(', ') : '공지 예정'}</td>
                        </tr>
                        </tbody>
                    </table>
                </div>


                {/* 우측 폼 */}
                <main>
                    <form onSubmit={handleSubmit} className="card form-card">
                        {uploadType === 'proposal' && (
                            <ProposalForm
                                proposalTitle={proposalTitle}
                                proposalSummary={proposalSummary}
                                jujuNum={jujuNum}
                                onChangeTitle={setProposalTitle}
                                onChangeSummary={setProposalSummary}
                                onChangeJujuNum={setJujuNum}
                            />
                        )}

                        {uploadType === 'question' && (
                            <QuestionForm
                                questionTitle={questionTitle}
                                questionContent={questionContent}
                                jujuNum={jujuNum}
                                onChangeTitle={setQuestionTitle}
                                onChangeContent={setQuestionContent}
                                onChangeJujuNum={setJujuNum}
                            />
                        )}

                        {uploadType === 'split_vote' && (
                            <SplitVoteForm
                                agendas={agendas}
                                selectedAgendaIds={selectedAgendaIds}
                                toggleAgenda={(id) =>
                                    setSelectedAgendaIds((prev) =>
                                        prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
                                    )
                                }
                                stocks={stocks}
                                onChangeStocks={setStocks}
                                jujuNum={jujuNum}
                                onChangeJujuNum={setJujuNum}
                            />
                        )}

                        {uploadType === 'proxy' && (
                            <ProxyForm
                                authenticated={authenticated}
                                delegatedStocks={delegatedStocks}
                                jujuNum={jujuNum}
                                onAuthenticate={() => setAuthenticated(true)}
                                onChangeDelegatedStocks={setDelegatedStocks}
                                onChangeJujuNum={setJujuNum}
                            />
                        )}

                        {uploadType === 'notarization' && (
                            <NotarizationForm
                                authenticated={authenticated}
                                onAuthenticate={() => setAuthenticated(true)}
                                nationality={nationality}
                                jujuNum={jujuNum}
                                delegatedStocks={delegatedStocks}
                                onChangeNation={setNationality}
                                onChangeJujuNum={setJujuNum}
                                onChangeDelegatedStocks={setDelegatedStocks}
                            />
                        )}

                        {/* 파일 업로드 공통 */}
                        <div className="form-section">
                            <label className="form-label">파일 업로드</label>
                            <div
                                className="upload-box"
                                role="button"
                                tabIndex={0}
                                onClick={() => document.getElementById('document-upload-input')?.click()}
                                onKeyDown={(e) => (e.key === 'Enter') && document.getElementById('document-upload-input')?.click()}
                            >
                                <span className="upload-message">파일을 클릭하여 업로드</span>
                                <div className="upload-subtext">PDF, JPG, PNG</div>
                                <input
                                    id="document-upload-input"
                                    type="file"
                                    accept=".pdf,.jpg,.jpeg,.png"
                                    style={{display: 'none'}}
                                    onChange={(e) => {
                                        const f = e.target.files?.[0];
                                        if (f) setFile(f);
                                    }}
                                />
                            </div>
                            {file && (
                                <div className="uploaded-file-row">
                                    <span>업로드 파일: {file.name}</span>
                                    <button type="button" onClick={() => setFile(null)} className="remove-file-button">
                                        삭제
                                    </button>
                                </div>
                            )}
                        </div>

                        <div className="sticky-actions">
                            <button type="submit" className="submit-button" disabled={submitting || !canSubmit}>
                                {submitting ? '제출 중...' : '제출하기'}
                            </button>
                        </div>
                    </form>
                </main>
            </div>
        </div>
    );
};
