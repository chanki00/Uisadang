import React, { useEffect, useMemo, useState } from 'react';
import '../../styles/MyPage.css';
import dayjs from 'dayjs';
import axiosInstance from '../../hooks/axiosInstance';
import Modal from '../../components/Modal';
import { useNavigate } from 'react-router-dom';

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
const MeetingCell: React.FC<{ title?: string; companyName?: string }> = ({ title, companyName }) => {
    const text = title || '-';
    const base = companyName || title || '-';
    return (
        <div className="cell-meeting">
            <span className="avatar-sm" style={{ background: toneFromString(base) }}>{initialOf(base)}</span>
            <span className="cell-title">{text}</span>
        </div>
    );
};

const AdminMypage: React.FC = () => {
    // 상단 총회 목록
    const [meetings, setMeetings] = useState<any[]>([]);
    const [currentPage, setCurrentPage] = useState(1);
    const ITEMS_PER_PAGE = 5;
    const totalPages = Math.max(1, Math.ceil(meetings.length / ITEMS_PER_PAGE));
    const startIdx = (currentPage - 1) * ITEMS_PER_PAGE;
    const endIdx = Math.min(startIdx + ITEMS_PER_PAGE, meetings.length);
    const pageWindow = useMemo(() => {
        return Array.from({ length: totalPages }, (_, i) => i + 1).filter(n => {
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
    const [deletingId, setDeletingId] = useState<string | number | null>(null);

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
        stored ? `${import.meta.env.VITE_BACKEND_BASE_URL}/v1/file/download/${encodeURIComponent(stored)}` : '';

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
                    axiosInstance.get('/v1/meeting/all'),
                    axiosInstance.get('/v1/agenda/all'),
                ]);

                // 최신 생성일(또는 datetime) 순으로 정렬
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
            setSplitVoteData([]); setProxyData([]); setProposalData([]); setPrequestionData([]);
            setJujuFiles([]); setJujuLoading(false); setJujuError(null);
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
                setSplitVoteData([]); setProxyData([]); setProposalData([]); setPrequestionData([]);
            }
        };

        const fetchJuju = async () => {
            setJujuLoading(true); setJujuError(null);
            try {
                const { data } = await axiosInstance.get(`/v1/juju-list-file/meeting/${selectedMeetingId}`);
                setJujuFiles(Array.isArray(data) ? data : []);
            } catch (e) {
                console.error(e);
                setJujuFiles([]); setJujuError('주주명부 파일을 불러오지 못했습니다.');
            } finally { setJujuLoading(false); }
        };

        fetchDocs();
        fetchJuju();
    }, [selectedMeetingId]);

    // ===== 삭제(총회 + 안건) =====
    const deleteMeetingWithAgendas = async (meetingId: number) => {
        try {
            const { data: agendas } = await axiosInstance.get('/v1/agenda/all');
            const toDel = (agendas || []).filter((a: any) => a.meetingId === meetingId);
            for (const a of toDel) await axiosInstance.delete(`/v1/agenda/${a.id}`);
            await axiosInstance.delete(`/v1/meeting/${meetingId}`);
            setMeetings(prev => prev.filter(m => m.id !== meetingId));
            if (selectedMeetingId === meetingId) setSelectedMeetingId(null);
            alert('총회와 해당 안건들이 모두 삭제되었습니다.');
        } catch (e) {
            console.error(e);
            alert('총회 삭제 중 오류가 발생했습니다.');
        }
    };

    // ===== 주주명부 파일 삭제 =====
    const deleteJujuFile = async (file: any) => {
        const id = file?.id;
        const stored = file?.filePath;
        if (!id || !stored) return;
        if (!window.confirm('이 항목을 삭제합니다. 진행할까요?')) return;

        try {
            setDeletingId(id);
            await axiosInstance.delete(`/v1/juju-list-file/${id}`).catch(() => {});
            setJujuFiles(prev => prev.filter((x: any) => x.id !== id));
            await axiosInstance.delete(`/v1/file/delete/${encodeURIComponent(stored)}`).catch(() => {});
            // 새로고침
            if (selectedMeetingId) {
                const { data } = await axiosInstance.get(`/v1/juju-list-file/meeting/${selectedMeetingId}`);
                setJujuFiles(Array.isArray(data) ? data : []);
            }
        } catch (e) {
            console.error(e);
            alert('삭제 중 오류가 발생했습니다.');
        } finally {
            setDeletingId(null);
        }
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
        { key: '위임-일반', label: '일반 위임장', pending: hasPendingGeneral },
        { key: '위임-공증', label: '공증 위임장', pending: hasPendingNotarized },
        { key: '불통일',   label: '불통일 의결권 행사서', pending: hasPendingSplit },
        { key: '주주',     label: '주주 제안서', pending: hasPendingProposal },
        { key: '사전',     label: '사전 질의서', pending: hasPendingPrequestion },
        { key: '주주명부', label: '주주명부', pending: false },
    ] as const;

    return (
        <div className="mypage-container">
            {/* 공용 모달 */}
            {modalOpen && (
                <Modal title={modalTitle} onClose={() => setModalOpen(false)}>
                    {modalContent}
                </Modal>
            )}

            <h2>관리자 페이지</h2>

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
                                <th className="col-actions">결과 / 수정 / 삭제</th>
                            </tr>
                            </thead>
                            <tbody>
                            {meetings.slice(startIdx, endIdx).map((m) => {
                                const status = m.status || '-';
                                const statusLc = String(status).toLowerCase();
                                const isEnded = statusLc === 'ended' || status === '완료';
                                const isEditable = status === '예정';

                                return (
                                    <tr
                                        key={m.id}
                                        className="row-click"
                                        onClick={() => {
                                            setSelectedMeetingId(m.id);
                                            const el = document.getElementById('doc-section');
                                            if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
                                        }}
                                        style={{ background: selectedMeetingId === m.id ? '#f6f7fb' : undefined }}
                                    >
                                        <td className="cell-meeting">
                                            <MeetingCell title={m.title} companyName={m.companyName} />
                                        </td>
                                        <td className="cell-date">{m.datetime ? dayjs(m.datetime).format('YYYY-MM-DD') : '-'}</td>
                                        <td className="cell-actions">
                                            <div className="buttonedit" onClick={(e) => e.stopPropagation()}>
                                                <button
                                                    className={`button result-btn ${isEnded ? 'active' : ''}`}
                                                    disabled={!isEnded}
                                                    onClick={() => navigate(`/meetingresult/${m.id}`)}
                                                    title={isEnded ? '' : '완료 상태에서만 결과를 볼 수 있습니다.'}
                                                >
                                                    결과
                                                </button>
                                                <button
                                                    className={`button result-btn ${isEditable ? 'edit-active' : ''}`}
                                                    disabled={!isEditable}
                                                    onClick={() => isEditable && navigate(`/modifymeeting/${m.id}`)}
                                                >
                                                    수정
                                                </button>
                                                <button
                                                    className={`button result-btn ${isEditable ? 'delete-active' : ''}`}
                                                    disabled={!isEditable}
                                                    onClick={() => {
                                                        if (isEditable && window.confirm('정말 이 총회와 안건들을 모두 삭제하시겠습니까?')) {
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

                        {/* 페이지네이션 (주주 마이페이지와 동일 스타일) */}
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

                <div style={{ marginBottom: 10, color: '#6b7280' }}>
                    선택된 총회: <b>{selectedMeeting ? selectedMeeting.title : '없음 (위 목록에서 총회를 선택하세요)'}</b>
                </div>

                <div className="application-type-tabs">
                    {typeTabs.map(({ key, label, pending }) => (
                        <span
                            key={key}
                            className={`type-tab ${selectedType === key ? 'active' : ''}`}
                            onClick={() => setSelectedType(key as any)}
                        >
              {label}
                            {pending && <span className="dot" />}
            </span>
                    ))}
                </div>

                {/* 1) 일반 위임장: 총회명(원+제목), 주주번호, 제출일, 상태 */}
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
                            <tr><td colSpan={4}>총회를 먼저 선택해주세요.</td></tr>
                        ) : generalProxies.length === 0 ? (
                            <tr><td colSpan={4}>제출 내역 없음</td></tr>
                        ) : (
                            generalProxies.map((doc) => (
                                <tr key={doc.proxyId} style={{ cursor: 'pointer' }}
                                    onClick={() => handleOpenModal('전자 위임장 상세',
                                        <div>
                                            <p><strong>총회명:</strong> {selectedMeeting?.title}</p>
                                            <p><strong>주주번호:</strong> {doc.jujuNum || '-'}</p>
                                            <p><strong>제출일:</strong> {dayjs(doc.submittedAt).format('YYYY-MM-DD')}</p>
                                            <p><strong>상태:</strong> {doc.status}</p>
                                        </div>)}
                                >
                                    <td><MeetingCell title={selectedMeeting?.title} companyName={selectedMeeting?.companyName} /></td>
                                    <td>{doc.jujuNum}</td>
                                    <td>{dayjs(doc.submittedAt).format('YYYY-MM-DD')}</td>
                                    <td><span className={`badge-status ${doc.status}`}>{doc.status}</span></td>
                                </tr>
                            ))
                        )}
                        </tbody>
                    </table>
                )}

                {/* 2) 공증 위임장: 총회명(원+제목), 주주번호, 공증사무소, 제출일, 상태 */}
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
                            <tr><td colSpan={5}>총회를 먼저 선택해주세요.</td></tr>
                        ) : notarizedProxies.length === 0 ? (
                            <tr><td colSpan={5}>제출 내역 없음</td></tr>
                        ) : (
                            notarizedProxies.map((doc) => (
                                <tr key={doc.proxyId} style={{ cursor: 'pointer' }}
                                    onClick={() => handleOpenModal('공증 위임장 상세',
                                        <div>
                                            <p><strong>총회명:</strong> {selectedMeeting?.title}</p>
                                            <p><strong>주주번호:</strong> {doc.jujuNum || '-'}</p>
                                            <p><strong>공증사무소:</strong> {doc.notaryOffice || '-'}</p>
                                            <p><strong>제출일:</strong> {dayjs(doc.submittedAt).format('YYYY-MM-DD')}</p>
                                            <p><strong>상태:</strong> {doc.status}</p>
                                        </div>)}
                                >
                                    <td><MeetingCell title={selectedMeeting?.title} companyName={selectedMeeting?.companyName} /></td>
                                    <td>{doc.jujuNum}</td>
                                    <td>{doc.notaryOffice || '-'}</td>
                                    <td>{dayjs(doc.submittedAt).format('YYYY-MM-DD')}</td>
                                    <td><span className={`badge-status ${doc.status}`}>{doc.status}</span></td>
                                </tr>
                            ))
                        )}
                        </tbody>
                    </table>
                )}

                {/* 3) 불통일 의결권 행사서: 총회명(원+제목), 안건명, 주주번호, 제출일, 상태 */}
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
                            <tr><td colSpan={5}>총회를 먼저 선택해주세요.</td></tr>
                        ) : splitVoteData.length === 0 ? (
                            <tr><td colSpan={5}>제출 내역 없음</td></tr>
                        ) : (
                            splitVoteData.map((doc) => (
                                <tr key={doc.id} style={{ cursor: 'pointer' }}
                                    onClick={() => handleOpenModal('불통일 의결권 상세',
                                        <div>
                                            <p><strong>총회명:</strong> {selectedMeeting?.title}</p>
                                            <p><strong>안건명:</strong> {agendaMap[doc.agendaId] || '-'}</p>
                                            <p><strong>주주번호:</strong> {doc.jujuNum || '-'}</p>
                                            <p><strong>제출일:</strong> {dayjs(doc.requestedAt).format('YYYY-MM-DD')}</p>
                                            <p><strong>상태:</strong> {doc.status}</p>
                                        </div>)}
                                >
                                    <td><MeetingCell title={selectedMeeting?.title} companyName={selectedMeeting?.companyName} /></td>
                                    <td>{agendaMap[doc.agendaId] || '-'}</td>
                                    <td>{doc.jujuNum}</td>
                                    <td>{dayjs(doc.requestedAt).format('YYYY-MM-DD')}</td>
                                    <td><span className={`badge-status ${doc.status}`}>{doc.status}</span></td>
                                </tr>
                            ))
                        )}
                        </tbody>
                    </table>
                )}

                {/* 4) 주주 제안서: 총회명(원+제목), 제목, 제출일, 상태 */}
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
                            <tr><td colSpan={4}>총회를 먼저 선택해주세요.</td></tr>
                        ) : proposalData.length === 0 ? (
                            <tr><td colSpan={4}>제출 내역 없음</td></tr>
                        ) : (
                            proposalData.map((doc) => (
                                <tr key={doc.id} style={{ cursor: 'pointer' }}
                                    onClick={() => handleOpenModal('주주 제안서 상세',
                                        <div>
                                            <p><strong>총회명:</strong> {selectedMeeting?.title}</p>
                                            <p><strong>주주번호:</strong> {doc.jujuNum || '-'}</p>
                                            <p><strong>제목:</strong> {doc.proposalTitle}</p>
                                            <p><strong>제출일:</strong> {dayjs(doc.createdAt).format('YYYY-MM-DD')}</p>
                                            <p><strong>상태:</strong> {doc.status}</p>
                                        </div>)}
                                >
                                    <td><MeetingCell title={selectedMeeting?.title} companyName={selectedMeeting?.companyName} /></td>
                                    <td>{doc.proposalTitle}</td>
                                    <td>{dayjs(doc.createdAt).format('YYYY-MM-DD')}</td>
                                    <td><span className={`badge-status ${doc.status}`}>{doc.status}</span></td>
                                </tr>
                            ))
                        )}
                        </tbody>
                    </table>
                )}

                {/* 5) 사전 질의서: 총회명(원+제목), 제목, 제출일, 상태 */}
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
                            <tr><td colSpan={4}>총회를 먼저 선택해주세요.</td></tr>
                        ) : prequestionData.length === 0 ? (
                            <tr><td colSpan={4}>제출 내역 없음</td></tr>
                        ) : (
                            prequestionData.map((doc) => (
                                <tr key={doc.id} style={{ cursor: 'pointer' }}
                                    onClick={() => handleOpenModal('사전 질의서 상세',
                                        <div>
                                            <p><strong>총회명:</strong> {selectedMeeting?.title}</p>
                                            <p><strong>주주번호:</strong> {doc.jujuNum || '-'}</p>
                                            <p><strong>제목:</strong> {doc.questionTitle}</p>
                                            <p><strong>제출일:</strong> {dayjs(doc.createdAt).format('YYYY-MM-DD')}</p>
                                            <p><strong>상태:</strong> {doc.status ?? '대기'}</p>
                                        </div>)}
                                >
                                    <td><MeetingCell title={selectedMeeting?.title} companyName={selectedMeeting?.companyName} /></td>
                                    <td>{doc.questionTitle}</td>
                                    <td>{dayjs(doc.createdAt).format('YYYY-MM-DD')}</td>
                                    <td><span className={`badge-status ${doc.status ?? '대기'}`}>{doc.status ?? '대기'}</span></td>
                                </tr>
                            ))
                        )}
                        </tbody>
                    </table>
                )}

                {/* 주주명부 탭 (참고용 유지) */}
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
                            <tr><td colSpan={3}>총회를 먼저 선택해주세요.</td></tr>
                        ) : jujuLoading ? (
                            <tr><td colSpan={3}>불러오는 중...</td></tr>
                        ) : jujuError ? (
                            <tr><td colSpan={3} style={{ color: 'crimson' }}>{jujuError}</td></tr>
                        ) : jujuFiles.length === 0 ? (
                            <tr><td colSpan={3}>제출된 주주명부 파일이 없습니다.</td></tr>
                        ) : (
                            jujuFiles.map((f: any) => {
                                const fileName = f.originalFilename || f.fileName || (f.filePath ? String(f.filePath).split('/').pop() : '-');
                                const rowKey = f.id ?? fileName;
                                return (
                                    <tr key={rowKey}>
                                        <td>{fileName}</td>
                                        <td>
                                            {f.filePath ? (
                                                <a
                                                    href={buildDownloadUrl(f.filePath)}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                >다운로드</a>
                                            ) : '-' }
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
