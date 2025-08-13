import React, {useEffect, useState} from 'react';
import '../../styles/MyPage.css';
import {useAuth} from '../../contexts/AuthContext';
import dayjs from 'dayjs';
import axiosInstance from '../../hooks/axiosInstance';
import Modal from '../../components/Modal';
import {useNavigate} from 'react-router-dom';

const AdminMypage: React.FC = () => {
    const [selectedType, setSelectedType] =
        useState<'위임-일반' | '위임-공증' | '불통일' | '주주' | '사전' | '주주명부'>('위임-일반');
    const {user, logout} = useAuth();

    const [myMeetings, setMyMeetings] = useState<any[]>([]);
    const [currentPage, setCurrentPage] = useState(1);
    const ITEMS_PER_PAGE = 5;
    const totalPages = Math.max(1, Math.ceil(myMeetings.length / ITEMS_PER_PAGE));
    const navigate = useNavigate();

    const [meetingMap, setMeetingMap] = useState<Record<number, string>>({});
    const [agendaMap, setAgendaMap] = useState<Record<number, string>>({});
    const [splitVoteData, setSplitVoteData] = useState<any[]>([]);
    const [shareholderNameByMemberId, setShareholderNameByMemberId] = useState<Record<number, string>>({});

    const [selectedMeetingId, setSelectedMeetingId] = useState<number | null>(null);
    const [proxyData, setProxyData] = useState<any[]>([]);
    const [proposalData, setProposalData] = useState<any[]>([]);
    const [prequestionData, setPrequestionData] = useState<any[]>([]);

    const [modalContent, setModalContent] = useState<React.ReactNode>(null);
    const [modalOpen, setModalOpen] = useState(false);
    const [modalTitle, setModalTitle] = useState('');

    const [meetingDetailOpen, setMeetingDetailOpen] = useState(false);
    const [selectedMeeting, setSelectedMeeting] = useState<any | null>(null);

    // 주주명부 파일 상태
    const [jujuFiles, setJujuFiles] = useState<any[]>([]);
    const [jujuLoading, setJujuLoading] = useState(false);
    const [jujuError, setJujuError] = useState<string | null>(null);
    const [deletingId, setDeletingId] = useState<string | number | null>(null);

    const notarizedProxies = proxyData.filter((doc) => doc.proxyType === '공증');
    const generalProxies = proxyData.filter((doc) => doc.proxyType === '일반');

    // ===== 모달 컨트롤 =====
    const handleOpenModal = (title: string, content: React.ReactNode) => {
        setModalTitle(title);
        setModalContent(content);
        setModalOpen(true);
    };

    // ===== 다운로드 URL 생성 =====
    const buildDownloadUrl = (stored?: string) =>
        stored
            ? `${import.meta.env.VITE_BACKEND_BASE_URL}/v1/file/download/${encodeURIComponent(stored)}`
            : '';

    // ===== 회원ID → 주주명 매핑 =====
    const getShareholderName = (memberId?: number, fallbackJujuNum?: string) =>
        memberId != null && shareholderNameByMemberId[memberId]
            ? shareholderNameByMemberId[memberId]
            : (fallbackJujuNum || '-');

    // ===== 총회 삭제 (안건 포함) =====
    const deleteMeetingWithAgendas = async (meetingId: number) => {
        try {
            const agendaRes = await axiosInstance.get('/v1/agenda/all');
            const agendas = agendaRes.data;
            const agendasToDelete = agendas.filter((a: any) => a.meetingId === meetingId);
            for (const agenda of agendasToDelete) {
                await axiosInstance.delete(`/v1/agenda/${agenda.id}`);
            }
            await axiosInstance.delete(`/v1/meeting/${meetingId}`);
            alert('총회와 해당 안건들이 모두 삭제되었습니다.');
            setMyMeetings((prev) => prev.filter((m) => m.id !== meetingId));
            setSelectedMeetingId((prev) => (prev === meetingId ? null : prev));
        } catch (error) {
            console.error('총회 삭제 실패:', error);
            alert('총회 삭제 중 오류가 발생했습니다.');
        }
    };

    // ===== 총회 상세(모달)에서의 주주명부 로딩 (기존 동작 유지) =====
    const openMeetingDetail = async (meeting: any) => {
        setSelectedMeeting(meeting);
        setMeetingDetailOpen(true);
        setJujuLoading(true);
        setJujuError(null);
        try {
            const {data} = await axiosInstance.get(`/v1/juju-list-file/meeting/${meeting.id}`);
            setJujuFiles(Array.isArray(data) ? data : []);
        } catch (e: any) {
            console.error(e);
            setJujuError('주주명부 파일을 불러오지 못했습니다.');
            setJujuFiles([]);
        } finally {
            setJujuLoading(false);
        }
    };

    // ===== 주주명부 파일 삭제(DB→S3) =====
    const deleteJujuFile = async (file: any) => {
        const id = file?.id;
        const stored = file?.filePath;
        if (!id || !stored) return;

        if (!window.confirm('이 항목을 삭제합니다. DB와 S3에서 모두 제거됩니다. 진행할까요?')) return;

        try {
            setDeletingId(id);

            // DB 레코드 삭제 (없어도 계속 진행)
            await axiosInstance
                .delete(`/v1/juju-list-file/${id}`)
                .catch((err) => {
                    if (err?.response?.status !== 404) throw err;
                });

            // 로컬 상태에서 우선 제거
            setJujuFiles((prev) => prev.filter((x: any) => x.id !== id));

            // S3 파일 삭제 (없어도 계속 진행)
            await axiosInstance
                .delete(`/v1/file/delete/${encodeURIComponent(stored)}`)
                .catch((err) => {
                    if (err?.response?.status !== 404) throw err;
                });

            // 목록 새로고침 (선택된 총회 기준)
            if (selectedMeetingId) {
                try {
                    const {data} = await axiosInstance.get(`/v1/juju-list-file/meeting/${selectedMeetingId}`);
                    setJujuFiles(Array.isArray(data) ? data : []);
                } catch {
                    setJujuFiles([]);
                }
            }
        } catch (e) {
            console.error(e);
            alert('삭제 중 오류가 발생했습니다.');
        } finally {
            setDeletingId(null);
        }
    };

    // ===== 데이터 로딩 =====
    useEffect(() => {
        const fetchMyMeetings = async () => {
            try {
                const res = await axiosInstance.get('/v1/meeting/all');
                const mine = res.data.filter((m: any) => m.hostId === user?.id);
                setMyMeetings(mine);
            } catch {
                setMyMeetings([]);
            }
        };
        if (user?.id) fetchMyMeetings();
    }, [user]);

    useEffect(() => {
        const fetchMaps = async () => {
            try {
                const [meetingRes, agendaRes] = await Promise.all([
                    axiosInstance.get('/v1/meeting/all'),
                    axiosInstance.get('/v1/agenda/all'),
                ]);
                const filteredMeetings = meetingRes.data.filter((m: any) => m.hostId === user?.id);
                const meetingData = filteredMeetings.reduce((map: any, m: any) => {
                    map[m.id] = m.title;
                    return map;
                }, {});
                const agendaData = agendaRes.data.reduce((map: any, a: any) => {
                    map[a.id] = a.title;
                    return map;
                }, {});
                setMeetingMap(meetingData);
                setAgendaMap(agendaData);
            } catch (e) {
                console.error('매핑 데이터 조회 실패:', e);
            }
        };
        if (user?.id) fetchMaps();
    }, [user]);

    // 선택된 총회가 바뀌면 문서들/주주명 매핑/주주명부 파일 로드
    useEffect(() => {
        if (!selectedMeetingId) {
            setSplitVoteData([]);
            setProxyData([]);
            setProposalData([]);
            setPrequestionData([]);
            setShareholderNameByMemberId({});
            setJujuFiles([]);
            setJujuError(null);
            setJujuLoading(false);
            return;
        }

        const fetchDocuments = async () => {
            try {
                const [splitVoteRes, proxyRes, proposalRes, prequestionRes] = await Promise.all([
                    axiosInstance.get(`/v1/split-vote-file/meeting/${selectedMeetingId}`),
                    axiosInstance.get(`/v1/proxy-file/meeting/${selectedMeetingId}`),
                    axiosInstance.get(`/v1/proposal/meeting/${selectedMeetingId}`),
                    axiosInstance.get(`/v1/prequestion/meeting/${selectedMeetingId}`),
                ]);
                setSplitVoteData(splitVoteRes.data);
                setProxyData(proxyRes.data);
                setProposalData(proposalRes.data);
                setPrequestionData(prequestionRes.data);
            } catch (e) {
                console.error('서류 조회 실패:', e);
                setSplitVoteData([]);
                setProxyData([]);
                setProposalData([]);
                setPrequestionData([]);
            }
        };

        const fetchShareholders = async () => {
            try {
                const res = await axiosInstance.get(`/v1/meeting/juju/all/${selectedMeetingId}`);
                const idMap: Record<number, string> = {};
                (res.data || []).forEach((it: any) => {
                    if (typeof it.memberId === 'number') idMap[it.memberId] = it.name || '';
                });
                setShareholderNameByMemberId(idMap);
            } catch (e) {
                console.error('주주 목록 조회 실패:', e);
                setShareholderNameByMemberId({});
            }
        };

        const fetchJujuFiles = async () => {
            setJujuLoading(true);
            setJujuError(null);
            try {
                const {data} = await axiosInstance.get(`/v1/juju-list-file/meeting/${selectedMeetingId}`);
                setJujuFiles(Array.isArray(data) ? data : []);
            } catch (e) {
                console.error('주주명부 파일 조회 실패:', e);
                setJujuFiles([]);
                setJujuError('주주명부 파일을 불러오지 못했습니다.');
            } finally {
                setJujuLoading(false);
            }
        };

        fetchDocuments();
        fetchShareholders();
        fetchJujuFiles();
    }, [selectedMeetingId]);

    // 수정/삭제 핸들러 (return 위쪽에 추가)
    const handleModify = (meetingId: number) => {
        if (!meetingId) return;
        navigate(`/modifymeeting/${meetingId}`);
    };

    const handleDelete = async (meetingId: number) => {
        if (!meetingId) return;
        if (window.confirm('정말 이 총회와 안건들을 모두 삭제하시겠습니까?')) {
            await deleteMeetingWithAgendas(meetingId);
        }
    };


    // ===== 상태 변경 API(불통일/위임) =====
    const patchSplitVoteStatus = async (
        id: number,
        status: '승인' | '반려',
        rejectionReason?: string
    ) => {
        const body: any = {status};
        if (status === '반려') body.rejectionReason = rejectionReason ?? '';
        const res = await axiosInstance.patch(`/v1/split-vote-file/${id}/status`, body);
        setSplitVoteData((prev) => prev.map((item) => (item.id === id ? {...item, ...res.data} : item)));
        return res.data;
    };

    const patchProxyStatus = async (
        proxyId: number,
        status: '승인' | '반려',
        rejectionReason?: string
    ) => {
        const body: any = {status};
        if (status === '반려') body.rejectionReason = rejectionReason ?? '';
        const res = await axiosInstance.patch(`/v1/proxy-file/${proxyId}/status`, body);
        setProxyData((prev) => prev.map((p) => (p.proxyId === proxyId ? {...p, ...res.data} : p)));
        return res.data;
    };

    // ===== 상세 모달 내부 컴포넌트 =====
    const SplitVoteDetail: React.FC<{ doc: any }> = ({doc}) => {
        const [reason, setReason] = useState(doc.rejectionReason || '');
        const [loading, setLoading] = useState(false)
        const isFinal = doc.status === '승인' || doc.status === '반려';

        const approve = async () => {
            if (loading || isFinal) return;
            setLoading(true);
            try {
                await patchSplitVoteStatus(doc.id, '승인');
                setModalOpen(false);
            } catch (e) {
                console.error(e);
                alert('승인 처리 중 오류가 발생했습니다.');
            } finally {
                setLoading(false);
            }
        };

        const reject = async () => {
            if (loading || isFinal) return;
            if (!reason.trim()) return alert('반려 사유를 입력하세요.');
            setLoading(true);
            try {
                await patchSplitVoteStatus(doc.id, '반려', reason.trim());
                setModalOpen(false);
            } catch (e) {
                console.error(e);
                alert('반려 처리 중 오류가 발생했습니다.');
            } finally {
                setLoading(false);
            }
        };

        return (
            <div>
                <p><strong>주주번호:</strong> {doc.jujuNum || '-'}</p>
                <p><strong>안건명:</strong> {agendaMap[doc.agendaId] || '-'}</p>
                <p><strong>신청일시:</strong> {dayjs(doc.requestedAt).format('YYYY-MM-DD HH:mm')}</p>
                <p><strong>상태:</strong> {doc.status}</p>
                <p><strong>보유 주식 수:</strong> {doc.stocks?.toLocaleString() || 0}주</p>

                {!isFinal ? (
                    <>
                        <div style={{marginTop: 12}}>
                            <label><strong>반려 사유</strong></label>
                            <textarea
                                value={reason}
                                onChange={(e) => setReason(e.target.value)}
                                rows={3}
                                style={{width: '100%', marginTop: 6}}
                                placeholder="반려 시 사유를 입력하세요"
                            />
                        </div>
                        <div style={{display: 'flex', gap: 8, marginTop: 12}}>
                            <button className="button edit-button" onClick={approve} disabled={loading}>
                                {loading ? '처리중...' : '승인'}
                            </button>
                            <button className="button delete-button" onClick={reject} disabled={loading}>
                                {loading ? '처리중...' : '반려'}
                            </button>
                        </div>
                    </>
                ) : (
                    doc.status === '반려' && (
                        <p style={{marginTop: 12}}>
                            <strong>반려 사유:</strong> {doc.rejectionReason || '-'}
                        </p>
                    )
                )}
            </div>
        );
    };

    const ProxyDetail: React.FC<{ doc: any }> = ({doc}) => {
        const [reason, setReason] = useState(doc.rejectionReason || '');

        const [loading, setLoading] = useState(false);
        const isFinal = doc.status === '승인' || doc.status === '반려';

        const approve = async () => {
            if (loading || isFinal) return;
            setLoading(true);
            try {
                await patchProxyStatus(doc.proxyId, '승인');
                setModalOpen(false);
            } catch (e) {
                console.error(e);
                alert('승인 처리 중 오류가 발생했습니다.');
            } finally {
                setLoading(false);
            }
        };

        const reject = async () => {
            if (loading || isFinal) return;
            if (!reason.trim()) return alert('반려 사유를 입력하세요.');
            setLoading(true);
            try {
                await patchProxyStatus(doc.proxyId, '반려', reason.trim());
                setModalOpen(false);
            } catch (e) {
                console.error(e);
                alert('반려 처리 중 오류가 발생했습니다.');
            } finally {
                setLoading(false);
            }
        };

        return (
            <div>
                <p><strong>총회명:</strong> {meetingMap[doc.meetingId]}</p>
                <p><strong>주주명:</strong> {getShareholderName(doc.memberId, doc.jujuNum)}</p>
                <p><strong>주주번호:</strong> {doc.jujuNum}</p>
                {'notaryOffice' in doc && (
                    <p><strong>공증사무소:</strong> {doc.notaryOffice || '-'}</p>
                )}
                <p><strong>제출일:</strong> {dayjs(doc.submittedAt).format('YYYY-MM-DD')}</p>
                <p><strong>상태:</strong> {doc.status}</p>
                <p><strong>위임 주식 수:</strong> {doc.delegatedStocks?.toLocaleString() || 0}주</p>

                {doc.approvedAt && (
                    <p><strong>승인일:</strong> {dayjs(doc.approvedAt).format('YYYY-MM-DD')}</p>
                )}
                {doc.rejectionReason && doc.status === '반려' && (
                    <p><strong>반려 사유:</strong> {doc.rejectionReason}</p>
                )}
                <p><strong>파일:</strong> {doc.filePath ? (
                    <a href={buildDownloadUrl(doc.filePath)} target="_blank" rel="noopener noreferrer">다운로드</a>
                ) : '없음'}</p>

                {!isFinal && (
                    <>
                        <div style={{marginTop: 12}}>
                            <label><strong>반려 사유</strong></label>
                            <textarea
                                value={reason}
                                onChange={(e) => setReason(e.target.value)}
                                rows={3}
                                style={{width: '100%', marginTop: 6}}
                                placeholder="반려 시 사유를 입력하세요"
                            />
                        </div>
                        <div style={{display: 'flex', gap: 8, marginTop: 12}}>
                            <button className="button edit-button" onClick={approve} disabled={loading}>
                                {loading ? '처리중...' : '승인'}
                            </button>
                            <button className="button delete-button" onClick={reject} disabled={loading}>
                                {loading ? '처리중...' : '반려'}
                            </button>
                        </div>
                    </>
                )}
            </div>
        );
    };

    /* ========= 대기 표시 계산 ========= */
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
        // 신규 탭: 주주명부 (대기 개념 없음)
        {key: '주주명부', label: '주주명부', pending: false},
    ] as const;

    return (
        <div className="mypage-container">
            {/* ====== 모달들 ====== */}
            {modalOpen && (
                <Modal title={modalTitle} onClose={() => setModalOpen(false)}>
                    {modalContent}
                </Modal>
            )}

            {meetingDetailOpen && selectedMeeting && (
                <Modal
                    title={`총회 상세 · ${selectedMeeting.title}`}
                    onClose={() => setMeetingDetailOpen(false)}
                >
                    <div style={{marginBottom: 16}}>
                        <p><strong>회사명:</strong> {selectedMeeting.companyName}</p>
                        <p><strong>일시:</strong> {dayjs(selectedMeeting.datetime).format('YYYY-MM-DD HH:mm')}</p>
                        <p><strong>상태:</strong> {selectedMeeting.status ?? '-'}</p>
                        <p><strong>설명:</strong> {selectedMeeting.description ?? '-'}</p>
                        <p><strong>공개여부:</strong> {selectedMeeting.isPublic ? '공개' : '비공개'}</p>
                        <p><strong>오프라인 여부:</strong> {selectedMeeting.isOffline ? '오프라인' : '온라인'}</p>
                        <p><strong>장소:</strong> {selectedMeeting.location ?? '-'}</p>
                    </div>

                    <h4 style={{marginTop: 8}}>제출된 주주명부 파일</h4>
                    {jujuLoading ? (
                        <p>불러오는 중...</p>
                    ) : jujuError ? (
                        <p style={{color: 'crimson'}}>{jujuError}</p>
                    ) : jujuFiles.length === 0 ? (
                        <p>제출된 주주명부 파일이 없습니다.</p>
                    ) : (
                        <table className="application-table">
                            <thead>
                            <tr>
                                <th>파일명</th>
                                <th>다운로드</th>
                                <th>삭제</th>
                            </tr>
                            </thead>
                            <tbody>
                            {jujuFiles.map((f: any) => {
                                const fileName =
                                    f.originalFilename ||
                                    f.fileName ||
                                    (f.filePath ? String(f.filePath).split('/').pop() : '-');
                                const rowKey = f.id ?? fileName;
                                return (
                                    <tr key={rowKey}>
                                        <td>{fileName}</td>
                                        <td>
                                            {f.filePath ? (
                                                <a
                                                    href={`${import.meta.env.VITE_BACKEND_BASE_URL}/v1/file/download/${encodeURIComponent(
                                                        f.filePath
                                                    )}`}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                >
                                                    다운로드
                                                </a>
                                            ) : (
                                                '-'
                                            )}
                                        </td>
                                        <td>
                                            <button
                                                className="button delete-button"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    deleteJujuFile(f);
                                                }}
                                                disabled={deletingId === f.id}
                                            >
                                                {deletingId === f.id ? '삭제중...' : '삭제'}
                                            </button>
                                        </td>
                                    </tr>
                                );
                            })}
                            </tbody>
                        </table>
                    )}
                </Modal>
            )}

            {/* ===== 상단 프로필/기본 정보 ===== */}
            <div>
                <h2>관리자 페이지</h2>
            </div>

            {/* ===== 내가 생성한 총회 목록 ===== */}
            <section className="my-meetings">
                <h3 className="no-top-margin">내가 생성한 총회</h3>
                {myMeetings.length === 0 ? (
                    <p>생성한 총회가 없습니다.</p>
                ) : (
                    <>
                        <table className="meeting-table">
                            <colgroup>
                                <col style={{width: '46%'}}/>
                                <col style={{width: '20%'}}/>
                                <col style={{width: '14%'}}/>
                                <col style={{width: '20%'}}/>
                            </colgroup>
                            <thead>
                            <tr>
                                <th>총회 명</th>
                                <th>생성일자</th>
                                <th>상태</th>
                                <th></th>
                            </tr>
                            </thead>
                            <tbody>
                            {myMeetings
                                .slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE)
                                .map((meeting) => {
                                    const createdAt = meeting.datetime;

                                    const rawStatus = meeting.status ?? '';
                                    const statusLc = String(rawStatus).toLowerCase();
                                    const isEnded = statusLc === 'ended' || rawStatus === '완료';

                                    // ✅ 예정 상태에서만 수정/삭제 허용
                                    const isEditable = rawStatus === '예정';

                                    const isSelected = selectedMeetingId === meeting.id;

                                    return (
                                        <tr
                                            key={meeting.id}
                                            onClick={() => {
                                                setSelectedMeetingId(meeting.id);
                                                const el = document.getElementById('doc-section');
                                                if (el) el.scrollIntoView({behavior: 'smooth', block: 'start'});
                                            }}
                                            style={{cursor: 'pointer', background: isSelected ? '#f6f7fb' : undefined}}
                                        >
                                            <td>{meeting.title}</td>
                                            <td>{createdAt ? dayjs(createdAt).format('YYYY-MM-DD') : '-'}</td>
                                            <td style={{textTransform: 'none'}}>{rawStatus || '-'}</td>

                                            <td>
                                                <div className="buttonedit" onClick={(e) => e.stopPropagation()}>
                                                    {/* 결과 버튼: 완료일 때만 활성화 (기존 로직 유지) */}
                                                    <button
                                                        className={`button result-btn ${isEnded ? 'active' : ''}`}
                                                        disabled={!isEnded}
                                                        title={isEnded ? '' : '완료 상태에서만 결과를 볼 수 있습니다.'}
                                                        onClick={() => navigate(`/meetingresult/${meeting.id}`)}
                                                    >
                                                        결과
                                                    </button>

                                                    {/* 수정 버튼 */}
                                                    <button
                                                        className={`button result-btn ${meeting.status === '예정' ? 'edit-active' : ''}`}
                                                        disabled={meeting.status !== '예정'}
                                                        title={meeting.status === '예정' ? '' : '예정 상태에서만 수정할 수 있습니다.'}
                                                        onClick={() => {
                                                            if (meeting.status === '예정') {
                                                                handleModify(meeting.id);
                                                            }
                                                        }}
                                                    >
                                                        수정
                                                    </button>

                                                    {/* 삭제 버튼 */}
                                                    <button
                                                        className={`button result-btn ${meeting.status === '예정' ? 'delete-active' : ''}`}
                                                        disabled={meeting.status !== '예정'}
                                                        title={meeting.status === '예정' ? '' : '예정 상태에서만 삭제할 수 있습니다.'}
                                                        onClick={() => {
                                                            if (meeting.status === '예정') {
                                                                if (window.confirm('정말 이 총회와 안건들을 모두 삭제하시겠습니까?')) {
                                                                    deleteMeetingWithAgendas(meeting.id);
                                                                }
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

                        <div className="pagination">
                            <button
                                disabled={currentPage === 1}
                                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                            >
                                이전
                            </button>
                            <span>
                {currentPage} / {totalPages}
              </span>
                            <button
                                disabled={currentPage === totalPages}
                                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                            >
                                다음
                            </button>
                        </div>
                    </>
                )}
            </section>

            {/* ===== 서류 관리 ===== */}
            <section id="doc-section" className="application-history">
                <h3 className="no-top-margin">서류 관리</h3>

                <div style={{marginBottom: 10, color: '#6b7280'}}>
                    선택된 총회: <b>{selectedMeetingId ? meetingMap[selectedMeetingId] : '없음 (위 목록에서 총회를 선택하세요)'}</b>
                </div>

                {/* 탭 */}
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

                {/* 불통일 */}
                {selectedType === '불통일' && (
                    <table className="application-table">
                        <thead>
                        <tr>
                            <th>주주번호</th>
                            <th>안건명</th>
                            <th>신청일</th>
                            <th>상태</th>
                            <th>반려사유</th>
                        </tr>
                        </thead>
                        <tbody>
                        {!selectedMeetingId ? (
                            <tr>
                                <td colSpan={5}>총회를 먼저 선택해주세요.</td>
                            </tr>
                        ) : splitVoteData.length === 0 ? (
                            <tr>
                                <td colSpan={5}>불통일 의결권 신청 내역이 없습니다.</td>
                            </tr>
                        ) : (
                            splitVoteData.map((doc) => (
                                <tr
                                    key={doc.id}
                                    onClick={() => handleOpenModal('불통일 의결권 상세', <SplitVoteDetail doc={doc}/>)}
                                    style={{cursor: 'pointer'}}
                                >
                                    <td>{doc.jujuNum || '알 수 없음'}</td>
                                    <td>{agendaMap[doc.agendaId] || '로딩중'}</td>
                                    <td>{dayjs(doc.requestedAt).format('YYYY-MM-DD')}</td>
                                    <td>
                                        <span className={`badge ${doc.status}`}>
                                            {doc.status === '대기' && '🟡 대기'}
                                            {doc.status === '승인' && '🟢 승인'}
                                            {doc.status === '반려' && '🔴 반려'}
                                        </span>
                                    </td>

                                    <td>{doc.rejectionReason || '-'}</td>
                                </tr>
                            ))
                        )}
                        </tbody>
                    </table>
                )}

                {/* 위임 - 일반 */}
                {selectedType === '위임-일반' && (
                    <table className="application-table">
                        <thead>
                        <tr>
                            <th>총회명</th>
                            <th>제출일</th>
                            <th>상태</th>
                            <th>수정일</th>
                        </tr>
                        </thead>
                        <tbody>
                        {!selectedMeetingId ? (
                            <tr>
                                <td colSpan={4}>총회를 먼저 선택해주세요.</td>
                            </tr>
                        ) : generalProxies.length === 0 ? (
                            <tr>
                                <td colSpan={4}>일반 전자 위임장 신청 내역이 없습니다.</td>
                            </tr>
                        ) : (
                            generalProxies.map((doc) => (
                                <tr
                                    key={doc.proxyId}
                                    onClick={() => handleOpenModal('전자 위임장 상세', <ProxyDetail doc={doc}/>)}
                                    style={{cursor: 'pointer'}}
                                >
                                    <td>{meetingMap[doc.meetingId] || '로딩중'}</td>
                                    <td>{dayjs(doc.submittedAt).format('YYYY-MM-DD')}</td>
                                    <td>
                                        <span className={`badge ${doc.status}`}>
                                            {doc.status === '대기' && '🟡 대기'}
                                            {doc.status === '승인' && '🟢 승인'}
                                            {doc.status === '반려' && '🔴 반려'}
                                        </span>
                                    </td>
                                    <td>
                                        {doc.approvedAt
                                            ? dayjs(doc.approvedAt).format('YYYY-MM-DD')
                                            : doc.status === '반려'
                                                ? '반려 처리됨'
                                                : '-'}
                                    </td>
                                </tr>
                            ))
                        )}
                        </tbody>
                    </table>
                )}

                {/* 위임 - 공증 */}
                {selectedType === '위임-공증' && (
                    <table className="application-table">
                        <thead>
                        <tr>
                            <th>총회명</th>
                            <th>공증 사무소</th>
                            <th>제출일</th>
                            <th>상태</th>
                            <th>수정일</th>
                        </tr>
                        </thead>
                        <tbody>
                        {!selectedMeetingId ? (
                            <tr>
                                <td colSpan={5}>총회를 먼저 선택해주세요.</td>
                            </tr>
                        ) : notarizedProxies.length === 0 ? (
                            <tr>
                                <td colSpan={5}>공증 위임장 신청 내역이 없습니다.</td>
                            </tr>
                        ) : (
                            notarizedProxies.map((doc) => (
                                <tr
                                    key={doc.proxyId}
                                    onClick={() => handleOpenModal('공증 위임장 상세', <ProxyDetail doc={doc}/>)}
                                    style={{cursor: 'pointer'}}
                                >
                                    <td>{meetingMap[doc.meetingId]}</td>
                                    <td>{doc.notaryOffice || '-'}</td>
                                    <td>{dayjs(doc.submittedAt).format('YYYY-MM-DD')}</td>
                                    <td>
                                        <span className={`badge ${doc.status}`}>
                                            {doc.status === '대기' && '🟡 대기'}
                                            {doc.status === '승인' && '🟢 승인'}
                                            {doc.status === '반려' && '🔴 반려'}
                                        </span>
                                    </td>
                                    <td>
                                        {doc.approvedAt
                                            ? dayjs(doc.approvedAt).format('YYYY-MM-DD')
                                            : doc.status === '반려'
                                                ? '반려 처리됨'
                                                : '-'}
                                    </td>
                                </tr>
                            ))
                        )}
                        </tbody>
                    </table>
                )}

                {/* 주주 제안서 */}
                {selectedType === '주주' && (
                    <table className="application-table">
                        <thead>
                        <tr>
                            <th>주주번호</th>
                            <th>제안 제목</th>
                        </tr>
                        </thead>
                        <tbody>
                        {!selectedMeetingId ? (
                            <tr>
                                <td colSpan={2}>총회를 먼저 선택해주세요.</td>
                            </tr>
                        ) : proposalData.length === 0 ? (
                            <tr>
                                <td colSpan={2}>주주 제안서 내역이 없습니다.</td>
                            </tr>
                        ) : (
                            proposalData.map((doc) => (
                                <tr
                                    key={doc.id}
                                    onClick={() =>
                                        handleOpenModal(
                                            '주주 제안서 상세',
                                            <div>
                                                <p><strong>총회명:</strong> {meetingMap[doc.meetingId] || '-'}</p>
                                                <p><strong>주주번호:</strong> {doc.jujuNum || '-'}</p>
                                                <p><strong>제안 제목:</strong> {doc.proposalTitle}</p>
                                                <p><strong>제안 내용(요약):</strong> {doc.proposalSummary || '-'}</p>
                                                <p><strong>파일:</strong> {doc.filePath ? (
                                                    <a href={buildDownloadUrl(doc.filePath)} target="_blank"
                                                       rel="noopener noreferrer">다운로드</a>
                                                ) : '없음'}</p>
                                            </div>
                                        )
                                    }
                                    style={{cursor: 'pointer'}}
                                >
                                    <td>{doc.jujuNum || '-'}</td>
                                    <td>{doc.proposalTitle}</td>
                                </tr>
                            ))
                        )}
                        </tbody>
                    </table>
                )}

                {/* 사전 질의서 */}
                {selectedType === '사전' && (
                    <table className="application-table">
                        <thead>
                        <tr>
                            <th>주주번호</th>
                            <th>질문 제목</th>
                        </tr>
                        </thead>
                        <tbody>
                        {!selectedMeetingId ? (
                            <tr>
                                <td colSpan={2}>총회를 먼저 선택해주세요.</td>
                            </tr>
                        ) : prequestionData.length === 0 ? (
                            <tr>
                                <td colSpan={2}>사전 질의서 내역이 없습니다.</td>
                            </tr>
                        ) : (
                            prequestionData.map((doc) => (
                                <tr
                                    key={doc.id}
                                    onClick={() =>
                                        handleOpenModal(
                                            '사전 질의서 상세',
                                            <div>
                                                <p>
                                                    <strong>총회명:</strong> {meetingMap[(doc as any).meetingId ?? selectedMeetingId!] || '-'}
                                                </p>
                                                <p><strong>주주번호:</strong> {doc.jujuNum || '-'}</p>
                                                <p><strong>질문 제목:</strong> {doc.questionTitle}</p>
                                                <p><strong>질문 내용:</strong> {doc.questionContent}</p>
                                                <p><strong>파일:</strong> {doc.filePath ? (
                                                    <a href={buildDownloadUrl(doc.filePath)} target="_blank"
                                                       rel="noopener noreferrer">다운로드</a>
                                                ) : '없음'}</p>
                                            </div>
                                        )
                                    }
                                    style={{cursor: 'pointer'}}
                                >
                                    <td>{doc.jujuNum || '-'}</td>
                                    <td>{doc.questionTitle}</td>
                                </tr>
                            ))
                        )}
                        </tbody>
                    </table>
                )}

                {/* ✅ 주주명부 탭 */}
                {selectedType === '주주명부' && (
                    <table className="application-table">
                        <thead>
                        <tr>
                            <th>파일명</th>
                            <th>다운로드</th>
                            <th>삭제</th>
                        </tr>
                        </thead>
                        <tbody>
                        {!selectedMeetingId ? (
                            <tr>
                                <td colSpan={3}>총회를 먼저 선택해주세요.</td>
                            </tr>
                        ) : jujuLoading ? (
                            <tr>
                                <td colSpan={3}>불러오는 중...</td>
                            </tr>
                        ) : jujuError ? (
                            <tr>
                                <td colSpan={3} style={{color: 'crimson'}}>{jujuError}</td>
                            </tr>
                        ) : jujuFiles.length === 0 ? (
                            <tr>
                                <td colSpan={3}>제출된 주주명부 파일이 없습니다.</td>
                            </tr>
                        ) : (
                            jujuFiles.map((f: any) => {
                                const fileName =
                                    f.originalFilename ||
                                    f.fileName ||
                                    (f.filePath ? String(f.filePath).split('/').pop() : '-');
                                const rowKey = f.id ?? fileName;

                                return (
                                    <tr key={rowKey}>
                                        <td>{fileName}</td>
                                        <td>
                                            {f.filePath ? (
                                                <a
                                                    href={`${import.meta.env.VITE_BACKEND_BASE_URL}/v1/file/download/${encodeURIComponent(
                                                        f.filePath
                                                    )}`}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                >
                                                    다운로드
                                                </a>
                                            ) : '-'}
                                        </td>
                                        <td>
                                            <button
                                                className="button delete-button"
                                                onClick={() => deleteJujuFile(f)}
                                                disabled={deletingId === f.id}
                                            >
                                                {deletingId === f.id ? '삭제중...' : '삭제'}
                                            </button>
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
