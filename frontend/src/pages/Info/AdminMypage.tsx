import React, {useEffect, useMemo, useState} from 'react';
import '../../styles/MyPage.css';
import dayjs from 'dayjs';
import axiosInstance from '../../hooks/axiosInstance';
import Modal from '../../components/Modal';
import {useNavigate} from 'react-router-dom';
import {useAuth} from "../../contexts/AuthContext";

/** 파스텔 원형 아바타 색 */
const toneFromString = (s?: string) => {
    const str = (s ?? 'seed') + 'salt';
    let hash = 0;
    for (let i = 0; i < str.length; i++) hash = str.charCodeAt(i) + ((hash << 5) - hash);
    const hue = Math.abs(hash) % 360;
    return `hsl(${hue} 65% 40%)`;
};
const initialOf = (name?: string) => (name?.trim()?.[0] ?? '총').toUpperCase();

/** 총회 셀: 동그라미 + 제목 */
const MeetingCell: React.FC<{ title?: string; companyName?: string; hideAvatar?: boolean }> = ({
                                                                                                   title,
                                                                                                   companyName,
                                                                                                   hideAvatar = false
                                                                                               }) => {
    const text = title || '-';
    const base = companyName || title || '-';
    return (
        <div className="cell-meeting">
            {!hideAvatar && (
                <span className="avatar-sm" style={{ background: toneFromString(base) }}>
                    {initialOf(base)}
                </span>
            )}
            <span className="cell-title">{text}</span>
        </div>
    );
};

const tableStyle: React.CSSProperties = {
    width: '100%',
    borderCollapse: 'collapse',
    marginTop: 8,
};
const thStyle: React.CSSProperties = {
    textAlign: 'left',
    background: '#f9fafb',
    border: '1px solid #e5e7eb',
    padding: '8px 10px',
    width: '160px',
    whiteSpace: 'nowrap',
};
const tdStyle: React.CSSProperties = {
    border: '1px solid #e5e7eb',
    padding: '8px 10px',
    wordBreak: 'break-all',
};

const AdminMypage: React.FC = () => {
    const {user, logout} = useAuth();
    // 상단 총회 목록
    const [meetings, setMeetings] = useState<any[]>([]);
    const [currentPage, setCurrentPage] = useState(1);
    const ITEMS_PER_PAGE = 5;
    const totalPages = Math.max(1, Math.ceil(meetings.length / ITEMS_PER_PAGE));
    const startIdx = (currentPage - 1) * ITEMS_PER_PAGE;
    const endIdx = Math.min(startIdx + ITEMS_PER_PAGE, meetings.length);
    const pageWindow = useMemo(() => {
        return Array.from({length: totalPages}, (_, i) => i + 1).filter(n => {
            if (totalPages <= 7) return true;
            const min = Math.max(1, currentPage - 3);
            const max = Math.min(totalPages, currentPage + 3);
            return n >= min && n <= max;
        });
    }, [currentPage, totalPages]);

    // 선택된 총회
    const [selectedMeetingId, setSelectedMeetingId] = useState<number | null>(null);
    const selectedMeeting = useMemo(
        () => meetings.find(m => m.id === selectedMeetingId) || null,
        [meetings, selectedMeetingId]
    );

    // 매핑/문서 데이터
    const [agendaMap, setAgendaMap] = useState<Record<number, string>>({});
    const [splitVoteData, setSplitVoteData] = useState<any[]>([]);
    const [proxyData, setProxyData] = useState<any[]>([]);
    const [proposalData, setProposalData] = useState<any[]>([]);
    const [prequestionData, setPrequestionData] = useState<any[]>([]);

    // 주주명부 탭용
    const [jujuFiles, setJujuFiles] = useState<any[]>([]);
    const [jujuLoading, setJujuLoading] = useState(false);
    const [jujuError, setJujuError] = useState<string | null>(null);

    // 모달
    const [modalOpen, setModalOpen] = useState(false);
    const [modalTitle, setModalTitle] = useState('');
    const [modalContent, setModalContent] = useState<React.ReactNode>(null);

    // 탭
    const [selectedType, setSelectedType] =
        useState<'위임-일반' | '위임-공증' | '불통일' | '주주' | '사전' | '주주명부'>('위임-일반');

    const navigate = useNavigate();

    // ===== 공통 =====
    const buildDownloadUrl = (stored?: string) =>
        stored ? `${import.meta.env.VITE_BACKEND_BASE_URL}/v1/file/download?fileName=${encodeURIComponent(stored)}` : '';

    const handleOpenModal = (title: string, content: React.ReactNode) => {
        setModalTitle(title);
        setModalContent(content);
        setModalOpen(true);
    };

    // ===== 데이터 로드 (로그인 정보 불필요) =====
    useEffect(() => {
        const fetchAll = async () => {
            try {
                const [meetingRes, agendaRes] = await Promise.all([
                    axiosInstance.get('/v1/meeting/host'),
                    axiosInstance.get('/v1/agenda/all'),
                ]);

                const ms = [...(meetingRes.data ?? [])].sort((a, b) =>
                    new Date(b.datetime || b.createdAt || 0).getTime() -
                    new Date(a.datetime || a.createdAt || 0).getTime()
                );
                setMeetings(ms);

                const amap: Record<number, string> = {};
                (agendaRes.data ?? []).forEach((a: any) => (amap[a.id] = a.title));
                setAgendaMap(amap);
            } catch (e) {
                console.error(e);
                setMeetings([]);
                setAgendaMap({});
            }
        };
        fetchAll();
    }, []);

    // 선택된 총회가 바뀌면 서류/주주명부 로딩
    useEffect(() => {
        if (!selectedMeetingId) {
            setSplitVoteData([]);
            setProxyData([]);
            setProposalData([]);
            setPrequestionData([]);
            setJujuFiles([]);
            setJujuLoading(false);
            setJujuError(null);
            return;
        }

        const fetchDocs = async () => {
            try {
                const [splitRes, proxyRes, propRes, preqRes] = await Promise.all([
                    axiosInstance.get(`/v1/split-vote-file/meeting/${selectedMeetingId}`),
                    axiosInstance.get(`/v1/proxy-file/meeting/${selectedMeetingId}`),
                    axiosInstance.get(`/v1/proposal/meeting/${selectedMeetingId}`),
                    axiosInstance.get(`/v1/prequestion/meeting/${selectedMeetingId}`),
                ]);
                setSplitVoteData(splitRes.data ?? []);
                setProxyData(proxyRes.data ?? []);
                setProposalData(propRes.data ?? []);
                setPrequestionData(preqRes.data ?? []);
            } catch (e) {
                console.error('docs load error', e);
                setSplitVoteData([]);
                setProxyData([]);
                setProposalData([]);
                setPrequestionData([]);
            }
        };

        const fetchJuju = async () => {
            setJujuLoading(true);
            setJujuError(null);
            try {
                const {data} = await axiosInstance.get(`/v1/juju-list-file/meeting/${selectedMeetingId}`);
                setJujuFiles(Array.isArray(data) ? data : []);
            } catch (e) {
                console.error(e);
                setJujuFiles([]);
                setJujuError('주주명부 파일을 불러오지 못했습니다.');
            } finally {
                setJujuLoading(false);
            }
        };

        fetchDocs();
        fetchJuju();
    }, [selectedMeetingId]);

    // 추가 서류 목록 조회 + 일괄 삭제
    // ✅ 총회별 추가 서류 목록 조회 + 일괄 삭제 (경로 수정 + 404 무시)
    const deleteAdditionalDocsByMeeting = async (meetingId: number) => {
        try {
            const { data } = await axiosInstance.get(
                `/v1/additional-document/by-meeting/${meetingId}`
            );

            // 응답이 배열이든 {items: []}든 대응
            const list: any[] = Array.isArray(data) ? data : (data?.items ?? []);
            for (const d of list) {
                const id = d?.id ?? d?.documentId;
                if (!id) continue;
                try {
                    await axiosInstance.delete(`/v1/additional-document/${id}`); // 204 기대
                } catch (e: any) {
                    console.error(`additional-doc ${id} delete error:`,
                        e?.response?.data?.message || e?.message);
                }
            }
        } catch (e: any) {
            // 목록 자체가 없으면 404가 올 수 있음 → 그냥 지나가고 회의 삭제 진행
            if (e?.response?.status === 404) {
                console.warn('no additional-docs for meeting', meetingId);
                return;
            }
            const msg = e?.response?.data?.message || e?.message || '추가 서류 삭제 중 오류';
            console.error('additional docs delete error:', msg);
            throw new Error(msg);
        }
    };



    // ===== 삭제(총회 + 안건) =====
    const deleteMeetingWithAgendas = async (meetingId: number) => {
        try {
            // 1) 추가 서류 먼저 제거 (최근 생성 회의가 이 부분에 걸려 409가 났던 것)
            await deleteAdditionalDocsByMeeting(meetingId);

            // 2) 안건 제거
            const { data: agendas } = await axiosInstance.get('/v1/agenda/all');
            const toDel = (agendas || []).filter((a: any) => a.meetingId === meetingId);
            for (const a of toDel) await axiosInstance.delete(`/v1/agenda/${a.id}`);

            // 3) 회의 삭제
            await axiosInstance.delete(`/v1/meeting/${meetingId}`);

            setMeetings(prev => prev.filter(m => m.id !== meetingId));
            if (selectedMeetingId === meetingId) setSelectedMeetingId(null);
            alert('총회와 해당 안건/추가 서류가 모두 삭제되었습니다.');
        } catch (e: any) {
            console.error(e);
            const msg = e?.response?.data?.message || e?.message || '총회 삭제 중 오류가 발생했습니다.';
            alert(msg); // 서버가 주는 상세 사유 노출
        }
    };


    // ===== 상태 변경 API(불통일/위임) =====
    const patchSplitVoteStatus = async (id: number, status: '승인' | '반려', rejectionReason?: string) => {
        const body: any = {status};
        if (status === '반려') body.rejectionReason = rejectionReason ?? '';
        const res = await axiosInstance.patch(`/v1/split-vote-file/${id}/status`, body);
        setSplitVoteData(prev => prev.map((item) => (item.id === id ? {...item, ...res.data} : item)));
        return res.data;
    };

    const patchProxyStatus = async (proxyId: number, status: '승인' | '반려', rejectionReason?: string) => {
        const body: any = {status};
        if (status === '반려') body.rejectionReason = rejectionReason ?? '';
        const res = await axiosInstance.patch(`/v1/proxy-file/${proxyId}/status`, body);
        setProxyData(prev => prev.map((p) => (p.proxyId === proxyId ? {...p, ...res.data} : p)));
        return res.data;
    };

    // ===== 상태 변경 API(주주 제안서 / 사전 질의서) =====
    const patchProposalStatus = async (
        proposalId: number,
        status: '승인' | '반려',
        rejectReason?: string
    ) => {
        const body: any = {status};
        if (status === '반려') body.rejectReason = rejectReason ?? '';
        const res = await axiosInstance.patch(`/v1/proposal/${proposalId}/status`, body);
        setProposalData(prev => prev.map(p => (p.id === proposalId ? {...p, ...res.data} : p)));
        return res.data;
    };

    const patchPrequestionStatus = async (
        prequestionId: number,
        status: '승인' | '반려',
        rejectReason?: string
    ) => {
        const body: any = {status};
        if (status === '반려') body.rejectReason = rejectReason ?? '';
        const res = await axiosInstance.patch(`/v1/prequestion/${prequestionId}/status`, body);
        setPrequestionData(prev => prev.map(q => (q.id === prequestionId ? {...q, ...res.data} : q)));
        return res.data;
    };

    // ===== 탭의 “대기” 표시 여부 =====
    const generalProxies = proxyData.filter(d => d.proxyType === '일반');
    const notarizedProxies = proxyData.filter(d => d.proxyType === '공증');
    const hasPendingGeneral = selectedMeetingId ? generalProxies.some(d => d.status === '대기') : false;
    const hasPendingNotarized = selectedMeetingId ? notarizedProxies.some(d => d.status === '대기') : false;
    const hasPendingSplit = selectedMeetingId ? splitVoteData.some(d => d.status === '대기') : false;
    const hasPendingProposal = selectedMeetingId ? proposalData.some((d: any) => d.status === '대기') : false;
    const hasPendingPrequestion = selectedMeetingId ? prequestionData.some((d: any) => d.status === '대기') : false;

    const typeTabs = [
        {key: '위임-일반', label: '일반 위임장', pending: hasPendingGeneral},
        {key: '위임-공증', label: '공증 위임장', pending: hasPendingNotarized},
        {key: '불통일', label: '불통일 의결권 행사서', pending: hasPendingSplit},
        {key: '주주', label: '주주 제안서', pending: hasPendingProposal},
        {key: '사전', label: '사전 질의서', pending: hasPendingPrequestion},
        {key: '주주명부', label: '주주명부', pending: false},
    ] as const;

    // ===== 공통 승인/반려 UI (모달 내부에서 사용) =====
    const ApproveReject: React.FC<{
        pending: boolean;
        onApprove: () => Promise<any> | void;
        onReject: (reason: string) => Promise<any> | void;
        defaultReason?: string;
    }> = ({ pending, onApprove, onReject, defaultReason = '' }) => {
        const [reason, setReason] = useState(defaultReason);
        const [loading, setLoading] = useState(false);

        useEffect(() => setReason(defaultReason ?? ''), [defaultReason]);
        if (!pending) return null;

        const doApprove = async () => {
            if (loading) return;
            setLoading(true);
            try {
                await onApprove();
                setModalOpen(false);
            } finally {
                setLoading(false);
            }
        };

        const doReject = async () => {
            if (loading) return;
            if (!reason.trim()) {
                alert('반려 사유를 입력하세요.');
                return;
            }
            setLoading(true);
            try {
                await onReject(reason.trim());
                setModalOpen(false);
            } finally {
                setLoading(false);
            }
        };

        return (
            <div className="approve-panel">
                <label className="approve-label"><strong>반려 사유</strong></label>
                <textarea
                    className="approve-textarea"
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    rows={3}
                    placeholder="반려 시 사유를 입력하세요"
                />
                <div className="approve-actions">
                    <button className="button result-btn edit-active" onClick={doApprove} disabled={loading}>
                        {loading ? '처리중...' : '승인'}
                    </button>
                    <button className="button result-btn delete-active" onClick={doReject} disabled={loading}>
                        {loading ? '처리중...' : '반려'}
                    </button>
                </div>
            </div>
        );

    };

    return (
        <div className="mypage-container">
            {/* 공용 모달 */}
            {modalOpen && (
                <Modal title={modalTitle} onClose={() => setModalOpen(false)}>
                    {modalContent}
                </Modal>
            )}

            <h2>관리자 페이지</h2>
            <p>생성된 총회와 주주들이 제출한 서류를 관리해보세요</p>

            <section className="card user-card">
                <div className="user-card-left">
                    <div className="avatar" style={{background: toneFromString(user?.name)}}>{initialOf(user?.name)}</div>
                    <div>
                        <div className="user-name">{user?.name ?? '이름 없음'}</div>
                        <div className="user-sub">가입일 : {user?.createdAt ? user.createdAt.slice(0, 10) : '-'}</div>
                    </div>
                </div>
                <div className="user-card-right">
                    <div className="user-actions">
                        <button className="btn primary" onClick={logout}>로그아웃</button>
                    </div>
                </div>
            </section>

            {/* ===== 내가 생성한 총회 ===== */}
            <section className="card">
                <h3 className="section-title">내가 생성한 총회</h3>

                {meetings.length === 0 ? (
                    <p>생성된 총회가 없습니다.</p>
                ) : (
                    <>
                        <table className="application-table participation-table">
                            <thead>
                            <tr>
                                <th className="col-title">총회명</th>
                                <th className="col-date">생성일자</th>
                                <th className="col-date">상태</th>
                                <th className="col-actions"> </th>
                            </tr>
                            </thead>
                            <tbody>
                            {meetings.slice(startIdx, endIdx).map((m) => {
                                const status: string = m.status || '-';
                                const isEnded = status === '완료' || String(status).toLowerCase() === 'ended';
                                const isScheduled = status === '예정';
                                const isOngoing = status === '진행중';

                                return (
                                    <tr
                                        key={m.id}
                                        className="row-click"
                                        onClick={() => {
                                            setSelectedMeetingId(m.id);
                                            const el = document.getElementById('doc-section');
                                            if (el) el.scrollIntoView({behavior: 'smooth', block: 'start'});
                                        }}
                                        style={{background: selectedMeetingId === m.id ? '#f6f7fb' : undefined}}
                                    >
                                        <td className="cell-meeting">
                                            <MeetingCell title={m.title} companyName={m.companyName}/>
                                        </td>
                                        <td className="cell-date">
                                            {m.datetime ? dayjs(m.datetime).format('YYYY-MM-DD') : '-'}
                                        </td>
                                        <td className="cell-date" style={{textTransform: 'none'}}>{status}</td>
                                        <td className="cell-actions">
                                            <div className="buttonedit" onClick={(e) => e.stopPropagation()}>
                                                {/* 규칙: 예정=수정/삭제만 활성, 진행중=모두 비활성, 완료=결과만 활성 */}
                                                <button
                                                    className={`button result-btn ${isEnded ? 'active' : ''}`}
                                                    disabled={!isEnded}
                                                    onClick={() => isEnded && navigate(`/meetingresult/${m.id}`)}
                                                    title={isEnded ? '' : '완료 상태에서만 결과를 볼 수 있습니다.'}
                                                >
                                                    결과
                                                </button>
                                                <button
                                                    className={`button result-btn ${isScheduled ? 'edit-active' : ''}`}
                                                    disabled={!isScheduled}
                                                    onClick={() => isScheduled && navigate(`/modifymeeting/${m.id}`)}
                                                >
                                                    수정
                                                </button>
                                                <button
                                                    className={`button result-btn ${isScheduled ? 'delete-active' : ''}`}
                                                    disabled={!isScheduled}
                                                    onClick={() => {
                                                        if (isScheduled && window.confirm('정말 이 총회와 안건들을 모두 삭제하시겠습니까?')) {
                                                            deleteMeetingWithAgendas(m.id);
                                                        }
                                                    }}
                                                >
                                                    삭제
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                            </tbody>
                        </table>

                        {/* 페이지네이션 */}
                        <nav className="pagenav" aria-label="총회 목록 페이지네이션">
                            <div className="pagenav__meta">
                                총 {meetings.length}건 · {meetings.length === 0 ? 0 : startIdx + 1}–{endIdx}
                            </div>
                            <div className="pagenav__controls">
                                <button
                                    type="button"
                                    className="page-btn"
                                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                                    disabled={currentPage === 1}
                                    aria-label="이전 페이지"
                                >
                                    ‹
                                </button>
                                {pageWindow.map((n) => (
                                    <button
                                        key={n}
                                        type="button"
                                        className="page-btn"
                                        onClick={() => setCurrentPage(n)}
                                        aria-current={n === currentPage ? 'page' : undefined}
                                    >
                                        {n}
                                    </button>
                                ))}
                                <button
                                    type="button"
                                    className="page-btn"
                                    onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                                    disabled={currentPage === totalPages}
                                    aria-label="다음 페이지"
                                >
                                    ›
                                </button>
                            </div>
                        </nav>
                    </>
                )}
            </section>

            {/* ===== 서류 관리 ===== */}
            <section id="doc-section" className="application-history card">
                <h3 className="section-title">서류 관리</h3>

                <div style={{marginBottom: 10, color: '#6b7280'}}>
                    선택된 총회: <b>{selectedMeeting ? selectedMeeting.title : '없음 (위 목록에서 총회를 선택하세요)'}</b>
                </div>

                <div className="application-type-tabs">
                    {typeTabs.map(({key, label, pending}) => (
                        <span
                            key={key}
                            className={`type-tab ${selectedType === key ? 'active' : ''}`}
                            onClick={() => setSelectedType(key as any)}
                        >
              {label}
                            {pending && <span className="dot"/>}
            </span>
                    ))}
                </div>

                {/* 1) 일반 위임장 */}
                {selectedType === '위임-일반' && (
                    <table className="application-table">
                        <thead>
                        <tr>
                            <th>총회명</th>
                            <th>주주번호</th>
                            <th>제출일</th>
                            <th>상태</th>
                        </tr>
                        </thead>
                        <tbody>
                        {!selectedMeetingId ? (
                            <tr>
                                <td colSpan={4}>총회를 먼저 선택해주세요.</td>
                            </tr>
                        ) : generalProxies.length === 0 ? (
                            <tr>
                                <td colSpan={4}>제출 내역 없음</td>
                            </tr>
                        ) : (
                            generalProxies.map((doc) => {
                                const pending = doc.status === '대기';
                                return (
                                    <tr
                                        key={doc.proxyId}
                                        style={{cursor: 'pointer'}}
                                        onClick={() =>
                                            handleOpenModal(
                                                '전자 위임장 상세',
                                                <div>
                                                    <table className="detail-table">
                                                        <tbody>
                                                        <tr>
                                                            <th>총회명</th>
                                                            <td>
                                                                <MeetingCell
                                                                    title={selectedMeeting?.title}
                                                                    companyName={selectedMeeting?.companyName}
                                                                    hideAvatar
                                                                />
                                                            </td>
                                                        </tr>

                                                        <tr>
                                                            <th>주주번호</th>
                                                            <td>{doc.jujuNum || '-'}</td>
                                                        </tr>
                                                        <tr>
                                                            <th>제출일</th>
                                                            <td>{dayjs(doc.submittedAt).format('YYYY-MM-DD')}</td>
                                                        </tr>
                                                        <tr>
                                                            <th>상태</th>
                                                            <td><span className={`badge-status ${doc.status}`}>{doc.status}</span></td>
                                                        </tr>
                                                        <tr>
                                                            <th>위임 주식 수</th>
                                                            <td>{doc.delegatedShares ?? doc.delegatedShareCount ?? '-'}</td>
                                                        </tr>
                                                        <tr>
                                                            <th>파일</th>
                                                            <td>
                                                                {doc.filePath ? <a href={buildDownloadUrl(doc.filePath)} target="_blank" rel="noreferrer">다운로드</a> : '없음'}
                                                            </td>
                                                        </tr>
                                                        </tbody>
                                                    </table>

                                                    <ApproveReject
                                                        pending={doc.status === '대기'}
                                                        onApprove={() => patchProxyStatus(doc.proxyId, '승인')}
                                                        onReject={(r) => patchProxyStatus(doc.proxyId, '반려', r)}
                                                        defaultReason={doc.rejectionReason || ''}
                                                    />
                                                </div>
                                            )
                                        }
                                    >
                                        <td><MeetingCell title={selectedMeeting?.title}
                                                         companyName={selectedMeeting?.companyName}/></td>
                                        <td>{doc.jujuNum}</td>
                                        <td>{dayjs(doc.submittedAt).format('YYYY-MM-DD')}</td>
                                        <td><span className={`badge-status ${doc.status}`}>{doc.status}</span></td>
                                    </tr>
                                );
                            })
                        )}
                        </tbody>
                    </table>
                )}

                {/* 2) 공증 위임장 */}
                {selectedType === '위임-공증' && (
                    <table className="application-table">
                        <thead>
                        <tr>
                            <th>총회명</th>
                            <th>주주번호</th>
                            <th>공증사무소</th>
                            <th>제출일</th>
                            <th>상태</th>
                        </tr>
                        </thead>
                        <tbody>
                        {!selectedMeetingId ? (
                            <tr>
                                <td colSpan={5}>총회를 먼저 선택해주세요.</td>
                            </tr>
                        ) : notarizedProxies.length === 0 ? (
                            <tr>
                                <td colSpan={5}>제출 내역 없음</td>
                            </tr>
                        ) : (
                            notarizedProxies.map((doc) => {
                                const pending = doc.status === '대기';
                                return (
                                    <tr
                                        key={doc.proxyId}
                                        style={{cursor: 'pointer'}}
                                        onClick={() =>
                                            handleOpenModal(
                                                '공증 위임장 상세',
                                                <div>
                                                    <table className="detail-table">
                                                        <tbody>
                                                        <tr>
                                                            <th>총회명</th>
                                                            <td>
                                                                <MeetingCell
                                                                    title={selectedMeeting?.title}
                                                                    companyName={selectedMeeting?.companyName}
                                                                    hideAvatar
                                                                />
                                                            </td>
                                                        </tr>

                                                        <tr>
                                                            <th>공증사무소</th>
                                                            <td>{doc.notaryOffice || '-'}</td>
                                                        </tr>
                                                        <tr>
                                                            <th>주주번호</th>
                                                            <td>{doc.jujuNum || '-'}</td>
                                                        </tr>
                                                        <tr>
                                                            <th>제출일</th>
                                                            <td>{dayjs(doc.submittedAt).format('YYYY-MM-DD')}</td>
                                                        </tr>
                                                        <tr>
                                                            <th>상태</th>
                                                            <td><span className={`badge-status ${doc.status}`}>{doc.status}</span></td>
                                                        </tr>
                                                        <tr>
                                                            <th>위임 주식 수</th>
                                                            <td>{doc.delegatedShares ?? doc.delegatedShareCount ?? '-'}</td>
                                                        </tr>
                                                        <tr>
                                                            <th>파일</th>
                                                            <td>
                                                                {doc.filePath ? <a href={buildDownloadUrl(doc.filePath)} target="_blank" rel="noreferrer">다운로드</a> : '없음'}
                                                            </td>
                                                        </tr>
                                                        </tbody>
                                                    </table>

                                                    <ApproveReject
                                                        pending={doc.status === '대기'}
                                                        onApprove={() => patchProxyStatus(doc.proxyId, '승인')}
                                                        onReject={(r) => patchProxyStatus(doc.proxyId, '반려', r)}
                                                        defaultReason={doc.rejectionReason || ''}
                                                    />
                                                </div>
                                            )
                                        }
                                    >
                                        <td><MeetingCell title={selectedMeeting?.title}
                                                         companyName={selectedMeeting?.companyName}/></td>
                                        <td>{doc.jujuNum}</td>
                                        <td>{doc.notaryOffice || '-'}</td>
                                        <td>{dayjs(doc.submittedAt).format('YYYY-MM-DD')}</td>
                                        <td><span className={`badge-status ${doc.status}`}>{doc.status}</span></td>
                                    </tr>
                                );
                            })
                        )}
                        </tbody>
                    </table>
                )}

                {/* 3) 불통일 의결권 행사서 */}
                {selectedType === '불통일' && (
                    <table className="application-table">
                        <thead>
                        <tr>
                            <th>총회명</th>
                            <th>안건명</th>
                            <th>주주번호</th>
                            <th>제출일</th>
                            <th>상태</th>
                        </tr>
                        </thead>
                        <tbody>
                        {!selectedMeetingId ? (
                            <tr>
                                <td colSpan={5}>총회를 먼저 선택해주세요.</td>
                            </tr>
                        ) : splitVoteData.length === 0 ? (
                            <tr>
                                <td colSpan={5}>제출 내역 없음</td>
                            </tr>
                        ) : (
                            splitVoteData.map((doc) => {
                                const pending = doc.status === '대기';
                                return (
                                    <tr
                                        key={doc.id}
                                        style={{cursor: 'pointer'}}
                                        onClick={() =>
                                            handleOpenModal(
                                                '불통일 의결권 상세',
                                                <div>
                                                    <table className="detail-table">
                                                        <tbody>
                                                        <tr>
                                                            <th>총회명</th>
                                                            <td>
                                                                <MeetingCell
                                                                    title={selectedMeeting?.title}
                                                                    companyName={selectedMeeting?.companyName}
                                                                    hideAvatar
                                                                />
                                                            </td>
                                                        </tr>

                                                        <tr>
                                                            <th>안건명</th>
                                                            <td>{agendaMap[doc.agendaId] || '-'}</td>
                                                        </tr>
                                                        <tr>
                                                            <th>주주번호</th>
                                                            <td>{doc.jujuNum || '-'}</td>
                                                        </tr>
                                                        <tr>
                                                            <th>신청일</th>
                                                            <td>{dayjs(doc.requestedAt).format('YYYY-MM-DD')}</td>
                                                        </tr>
                                                        <tr>
                                                            <th>보유 주식 수</th>
                                                            <td>{doc.holdingShares ?? doc.totalShares ?? '-'}</td>
                                                        </tr>
                                                        <tr>
                                                            <th>상태</th>
                                                            <td><span className={`badge-status ${doc.status}`}>{doc.status}</span></td>
                                                        </tr>
                                                        </tbody>
                                                    </table>

                                                    <ApproveReject
                                                        pending={doc.status === '대기'}
                                                        onApprove={() => patchSplitVoteStatus(doc.id, '승인')}
                                                        onReject={(r) => patchSplitVoteStatus(doc.id, '반려', r)}
                                                        defaultReason={doc.rejectionReason || ''}
                                                    />
                                                </div>
                                            )

                                        }
                                    >
                                        <td><MeetingCell title={selectedMeeting?.title}
                                                         companyName={selectedMeeting?.companyName}/></td>
                                        <td>{agendaMap[doc.agendaId] || '-'}</td>
                                        <td>{doc.jujuNum}</td>
                                        <td>{dayjs(doc.requestedAt).format('YYYY-MM-DD')}</td>
                                        <td><span className={`badge-status ${doc.status}`}>{doc.status}</span></td>
                                    </tr>
                                );
                            })
                        )}
                        </tbody>
                    </table>
                )}

                {/* 4) 주주 제안서 */}
                {selectedType === '주주' && (
                    <table className="application-table">
                        <thead>
                        <tr>
                            <th>총회명</th>
                            <th>제목</th>
                            <th>제출일</th>
                            <th>상태</th>
                        </tr>
                        </thead>
                        <tbody>
                        {!selectedMeetingId ? (
                            <tr>
                                <td colSpan={4}>총회를 먼저 선택해주세요.</td>
                            </tr>
                        ) : proposalData.length === 0 ? (
                            <tr>
                                <td colSpan={4}>제출 내역 없음</td>
                            </tr>
                        ) : (
                            proposalData.map((doc) => {
                                const pending = doc.status === '대기';
                                return (
                                    <tr
                                        key={doc.id}
                                        style={{cursor: 'pointer'}}
                                        onClick={() =>
                                            handleOpenModal(
                                                '주주 제안서 상세',
                                                <div>
                                                    <table className="detail-table">
                                                        <tbody>
                                                        <tr>
                                                            <th>총회명</th>
                                                            <td>
                                                                <MeetingCell
                                                                    title={selectedMeeting?.title}
                                                                    companyName={selectedMeeting?.companyName}
                                                                    hideAvatar
                                                                />
                                                            </td>
                                                        </tr>

                                                        <tr>
                                                            <th>주주번호</th>
                                                            <td>{doc.jujuNum || '-'}</td>
                                                        </tr>
                                                        <tr>
                                                            <th>제안 제목</th>
                                                            <td>{doc.proposalTitle}</td>
                                                        </tr>
                                                        <tr>
                                                            <th>제안 요약</th>
                                                            <td>{doc.proposalSummary ?? doc.summary ?? '-'}</td>
                                                        </tr>
                                                        <tr>
                                                            <th>제출일</th>
                                                            <td>{dayjs(doc.createdAt).format('YYYY-MM-DD')}</td>
                                                        </tr>
                                                        <tr>
                                                            <th>상태</th>
                                                            <td><span className={`badge-status ${doc.status}`}>{doc.status}</span></td>
                                                        </tr>
                                                        <tr>
                                                            <th>파일</th>
                                                            <td>
                                                                {doc.filePath ? <a href={buildDownloadUrl(doc.filePath)} target="_blank" rel="noreferrer">다운로드</a> : '없음'}
                                                            </td>
                                                        </tr>
                                                        {doc.status === '반려' && (
                                                            <tr>
                                                                <th>반려 사유</th>
                                                                <td>{(doc as any).rejectReason || '-'}</td>
                                                            </tr>
                                                        )}
                                                        </tbody>
                                                    </table>

                                                    <ApproveReject
                                                        pending={doc.status === '대기'}
                                                        onApprove={() => patchProposalStatus(doc.id, '승인')}
                                                        onReject={(r) => patchProposalStatus(doc.id, '반려', r)}
                                                        defaultReason={(doc as any).rejectReason || ''}
                                                    />
                                                </div>
                                            )

                                        }
                                    >
                                        <td><MeetingCell title={selectedMeeting?.title}
                                                         companyName={selectedMeeting?.companyName}/></td>
                                        <td>{doc.proposalTitle}</td>
                                        <td>{dayjs(doc.createdAt).format('YYYY-MM-DD')}</td>
                                        <td><span className={`badge-status ${doc.status}`}>{doc.status}</span></td>
                                    </tr>
                                );
                            })
                        )}
                        </tbody>
                    </table>
                )}

                {/* 5) 사전 질의서 */}
                {selectedType === '사전' && (
                    <table className="application-table">
                        <thead>
                        <tr>
                            <th>총회명</th>
                            <th>제목</th>
                            <th>제출일</th>
                            <th>상태</th>
                        </tr>
                        </thead>
                        <tbody>
                        {!selectedMeetingId ? (
                            <tr>
                                <td colSpan={4}>총회를 먼저 선택해주세요.</td>
                            </tr>
                        ) : prequestionData.length === 0 ? (
                            <tr>
                                <td colSpan={4}>제출 내역 없음</td>
                            </tr>
                        ) : (
                            prequestionData.map((doc) => {
                                const status = doc.status ?? '대기';
                                const pending = status === '대기';
                                return (
                                    <tr
                                        key={doc.id}
                                        style={{cursor: 'pointer'}}
                                        onClick={() =>
                                            handleOpenModal(
                                                '사전 질의서 상세',
                                                <div>
                                                    <table className="detail-table">
                                                        <tbody>
                                                        <tr>
                                                            <th>총회명</th>
                                                            <td>
                                                                <MeetingCell
                                                                    title={selectedMeeting?.title}
                                                                    companyName={selectedMeeting?.companyName}
                                                                    hideAvatar
                                                                />
                                                            </td>
                                                        </tr>
                                                        <tr>
                                                            <th>주주번호</th>
                                                            <td>{doc.jujuNum || '-'}</td>
                                                        </tr>
                                                        <tr>
                                                            <th>질문 제목</th>
                                                            <td>{doc.questionTitle}</td>
                                                        </tr>
                                                        <tr>
                                                            <th>질문 내용</th>
                                                            <td>{doc.questionContent ?? doc.content ?? '-'}</td>
                                                        </tr>
                                                        <tr>
                                                            <th>제출일</th>
                                                            <td>{dayjs(doc.createdAt).format('YYYY-MM-DD')}</td>
                                                        </tr>
                                                        <tr>
                                                            <th>상태</th>
                                                            <td><span className={`badge-status ${doc.status ?? '대기'}`}>{doc.status ?? '대기'}</span></td>
                                                        </tr>
                                                        <tr>
                                                            <th>파일</th>
                                                            <td>
                                                                {doc.filePath ? <a href={buildDownloadUrl(doc.filePath)} target="_blank" rel="noreferrer">다운로드</a> : '없음'}
                                                            </td>
                                                        </tr>
                                                        {(doc.status ?? '대기') === '반려' && (
                                                            <tr>
                                                                <th>반려 사유</th>
                                                                <td>{(doc as any).rejectReason || '-'}</td>
                                                            </tr>
                                                        )}
                                                        </tbody>
                                                    </table>

                                                    <ApproveReject
                                                        pending={(doc.status ?? '대기') === '대기'}
                                                        onApprove={() => patchPrequestionStatus(doc.id, '승인')}
                                                        onReject={(r) => patchPrequestionStatus(doc.id, '반려', r)}
                                                        defaultReason={(doc as any).rejectReason || ''}
                                                    />
                                                </div>
                                            )

                                        }
                                    >
                                        <td><MeetingCell title={selectedMeeting?.title}
                                                         companyName={selectedMeeting?.companyName}/></td>
                                        <td>{doc.questionTitle}</td>
                                        <td>{dayjs(doc.createdAt).format('YYYY-MM-DD')}</td>
                                        <td><span className={`badge-status ${status}`}>{status}</span></td>
                                    </tr>
                                );
                            })
                        )}
                        </tbody>
                    </table>
                )}


                {/* 주주명부 탭 */}
                {selectedType === '주주명부' && (
                    <table className="application-table">
                        <thead>
                        <tr>
                            <th>파일명</th>
                            <th>다운로드</th>
                        </tr>
                        </thead>
                        <tbody>
                        {!selectedMeetingId ? (
                            <tr>
                                <td colSpan={2}>총회를 먼저 선택해주세요.</td>
                            </tr>
                        ) : jujuLoading ? (
                            <tr>
                                <td colSpan={2}>불러오는 중...</td>
                            </tr>
                        ) : jujuError ? (
                            <tr>
                                <td colSpan={2} style={{color: 'crimson'}}>{jujuError}</td>
                            </tr>
                        ) : jujuFiles.length === 0 ? (
                            <tr>
                                <td colSpan={2}>제출된 주주명부 파일이 없습니다.</td>
                            </tr>
                        ) : (
                            jujuFiles.map((f: any) => {
                                const fileName =
                                    f.originalFilename || f.fileName ||
                                    (f.filePath ? String(f.filePath).split('/').pop() : '-');
                                const rowKey = f.id ?? fileName;
                                return (
                                    <tr key={rowKey}>
                                        <td>{fileName}</td>
                                        <td>
                                            {f.filePath ? (
                                                <a href={buildDownloadUrl(f.filePath)} target="_blank"
                                                   rel="noopener noreferrer">
                                                    다운로드
                                                </a>
                                            ) : '-'}
                                        </td>
                                    </tr>
                                );
                            })
                        )}
                        </tbody>
                    </table>
                )}
            </section>
        </div>
    );
};

export default AdminMypage;
