// src/pages/My/JujuMyPage.tsx
import React, {useEffect, useState} from 'react';
import '../../styles/MyPage.css';
import '../../styles/Modal.css';
import {useAuth} from '../../contexts/AuthContext';
import axiosInstance from '../../hooks/axiosInstance';
import dayjs from 'dayjs';
import Modal from '../../components/Modal';

const JujuMyPage: React.FC = () => {
    const {user, logout} = useAuth();

    const [selectedType, setSelectedType] = useState<
        '일반 위임장' | '공증 위임장' | '불통일 의결권 행사서' | '주주 제안서' | '사전 질의서'
    >('일반 위임장');

    const [participationData, setParticipationData] = useState<any[]>([]);
    const [selectedMeeting, setSelectedMeeting] = useState<any | null>(null);
    const [showModal, setShowModal] = useState(false);

    const [proxyData, setProxyData] = useState<any[]>([]);
    const [splitVoteData, setSplitVoteData] = useState<any[]>([]);
    const [proposalData, setProposalData] = useState<any[]>([]);
    const [prequestionData, setPrequestionData] = useState<any[]>([]);
    const [meetingMap, setMeetingMap] = useState<Record<number, string>>({});
    const [agendaMap, setAgendaMap] = useState<Record<number, string>>({});

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);

    const generalProxies = proxyData.filter((d) => d.proxyType === '일반');
    const notarizedProxies = proxyData.filter((d) => d.proxyType === '공증');

    // 공용 상세 모달(서류 상세)
    const [modalOpen, setModalOpen] = useState(false);
    const [modalTitle, setModalTitle] = useState('');
    const [modalContent, setModalContent] = useState<React.ReactNode>(null);

    // 참여 이력 상세 집계
    const [agendaVotes, setAgendaVotes] = useState<
        Array<{ title: string; approval: number; opposite: number; abstain: number }>
    >([]);
    const [votesLoading, setVotesLoading] = useState(false);
    const [votesError, setVotesError] = useState<string | null>(null);

    // ===== 페이지네이션 상태 =====
    const [currentPage, setCurrentPage] = useState(1);
    const ITEMS_PER_PAGE = 5;
    const totalPages = Math.max(1, Math.ceil(participationData.length / ITEMS_PER_PAGE));
    const pagedParticipation = participationData.slice(
        (currentPage - 1) * ITEMS_PER_PAGE,
        currentPage * ITEMS_PER_PAGE
    );

    // 표시 범위와 페이지 번호 윈도우 계산
    const startIdx = (currentPage - 1) * ITEMS_PER_PAGE;
    const endIdx = Math.min(startIdx + ITEMS_PER_PAGE, participationData.length);

    // (최대 7개만 보여주는) 페이지 번호 배열
    const pageWindow = Array.from({length: totalPages}, (_, i) => i + 1).filter(n => {
        if (totalPages <= 7) return true;
        const min = Math.max(1, currentPage - 3);
        const max = Math.min(totalPages, currentPage + 3);
        return n >= min && n <= max;
    });


    // participationData 길이가 변하면 페이지 범위 보정
    useEffect(() => {
        setCurrentPage((p) => Math.min(Math.max(1, p), Math.max(1, Math.ceil(participationData.length / ITEMS_PER_PAGE))));
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [participationData.length]);

    // 키 생성(회의 매칭)
    const makeKey = (o: { title?: string; companyName?: string; dateTime?: string }) => {
        const t = (o.title ?? '').trim();
        const c = (o.companyName ?? '').trim();
        const dt = o.dateTime ? dayjs(o.dateTime).format('YYYY-MM-DD HH:mm') : '';
        return `${t}|${c}|${dt}`;
    };
    const makeKeyLoose = (o: { title?: string; companyName?: string; dateTime?: string }) => {
        const t = (o.title ?? '').trim();
        const c = (o.companyName ?? '').trim();
        const d = o.dateTime ? dayjs(o.dateTime).format('YYYY-MM-DD') : '';
        return `${t}|${c}|${d}`;
    };
    const [meetingKeyToId, setMeetingKeyToId] = useState<Record<string, number>>({});

    // 유틸: 다운로드 URL
    const buildDownloadUrl = (stored?: string) =>
        stored ? `${import.meta.env.VITE_BACKEND_BASE_URL}/v1/file/download/${encodeURIComponent(stored)}` : '';

    // 서류 상세 모달 오픈
    const handleOpenModal = (title: string, content: React.ReactNode) => {
        setModalTitle(title);
        setModalContent(content);
        setModalOpen(true);
    };

    // 아바타 색/이니셜
    const initialOf = (name?: string) => (name?.trim()?.[0] ?? '주').toUpperCase();
    const toneFromString = (s?: string) => {
        const str = (s ?? 'seed') + 'salt';
        let hash = 0;
        for (let i = 0; i < str.length; i++) hash = str.charCodeAt(i) + ((hash << 5) - hash);
        const hue = Math.abs(hash) % 360;
        return `hsl(${hue} 65% 40%)`;
    };

    // 데이터 로드
    useEffect(() => {
        const fetchData = async () => {
            try {
                const [proxyRes, splitRes, proposalRes, prequestionRes, meetingRes, agendaRes, participationRes] =
                    await Promise.all([
                        axiosInstance.get(`/v1/proxy-file/member/${user?.id}`),
                        axiosInstance.get('/v1/split-vote-file/me'),
                        axiosInstance.get('/v1/proposal/me'),
                        axiosInstance.get('/v1/prequestion/me'),
                        axiosInstance.get('/v1/meeting/all'),
                        axiosInstance.get('/v1/agenda/all'),
                        axiosInstance.get('/v1/member/meetings'),
                    ]);

                setProxyData(proxyRes.data);
                setSplitVoteData(splitRes.data);
                setProposalData(proposalRes.data);
                setPrequestionData(prequestionRes.data);
                setParticipationData(participationRes.data);

                const meetingMapObj: Record<number, string> = {};
                (meetingRes.data || []).forEach((m: any) => {
                    meetingMapObj[m.id] = m.title;
                });
                setMeetingMap(meetingMapObj);

                const agendaMapObj: Record<number, string> = {};
                (agendaRes.data || []).forEach((a: any) => {
                    agendaMapObj[a.id] = a.title;
                });
                setAgendaMap(agendaMapObj);

                // 회의 제목/회사/일시로 id 매핑
                const keyToId: Record<string, number> = {};
                const keyToIdLoose: Record<string, number> = {};
                (meetingRes.data || []).forEach((m: any) => {
                    const title = m.title ?? m.meetingTitle ?? '';
                    const companyName = m.companyName ?? m.company ?? m.corpName ?? '';
                    const dateTime = m.datetime ?? m.dateTime ?? m.meetingDateTime ?? m.startAt ?? '';
                    const k = makeKey({title, companyName, dateTime});
                    const kl = makeKeyLoose({title, companyName, dateTime});
                    if (m.id) {
                        keyToId[k] = Number(m.id);
                        keyToIdLoose[kl] = Number(m.id);
                    }
                });
                setMeetingKeyToId({...keyToId, ...keyToIdLoose});
            } catch (err) {
                console.error('마이페이지 데이터 로딩 오류:', err);
                setError(true);
            } finally {
                setLoading(false);
            }
        };

        if (user?.id) fetchData();
    }, [user]);

    // 참여 이력 상세(모달 열릴 때 집계 호출)
    useEffect(() => {
        if (!showModal || !selectedMeeting) return;

        let id: number | null = Number(selectedMeeting.meetingId ?? selectedMeeting.id ?? NaN);
        if (isNaN(id)) {
            const k = makeKey({
                title: selectedMeeting.title,
                companyName: selectedMeeting.companyName,
                dateTime: selectedMeeting.dateTime,
            });
            const kl = makeKeyLoose({
                title: selectedMeeting.title,
                companyName: selectedMeeting.companyName,
                dateTime: selectedMeeting.dateTime,
            });
            id = (meetingKeyToId[k] ?? meetingKeyToId[kl] ?? null) as number | null;
        }

        if (!id) {
            setVotesError('회의 ID를 찾을 수 없어요. (회의 전체 목록과 참여이력의 제목/회사/일시 매칭 확인)');
            setAgendaVotes([]);
            return;
        }

        let ignore = false;
        setVotesLoading(true);
        setVotesError(null);

        axiosInstance
            .get<Array<{
                title: string;
                approval: number;
                opposite: number;
                abstain: number
            }>>(`/v1/vote/myagenda/${id}`)
            .then((res) => {
                if (!ignore) setAgendaVotes(res.data ?? []);
            })
            .catch((err) => {
                if (err?.response?.status === 204) {
                    if (!ignore) setAgendaVotes([]); // 집계 전
                } else {
                    if (!ignore) setVotesError(err?.response?.data?.message ?? err.message);
                }
            })
            .finally(() => {
                if (!ignore) setVotesLoading(false);
            });

        return () => {
            ignore = true;
        };
    }, [showModal, selectedMeeting, meetingKeyToId]);

    // 서류 상세 컴포넌트들
    const MyProxyDetail: React.FC<{ doc: any }> = ({doc}) => {
        return (
            <div>
                <p>
                    <strong>총회명:</strong> {meetingMap[doc.meetingId] || '-'}
                </p>
                {'notaryOffice' in doc && <p><strong>공증사무소:</strong> {doc.notaryOffice || '-'}</p>}
                <p><strong>주주번호:</strong> {doc.jujuNum || '-'}</p>
                <p><strong>제출일:</strong> {dayjs(doc.submittedAt).format('YYYY-MM-DD')}</p>
                <p><strong>상태:</strong> {doc.status}</p>
                <p><strong>위임 주식 수:</strong> {doc.delegatedStocks?.toLocaleString() || 0}주</p>
                {doc.approvedAt && <p><strong>승인일:</strong> {dayjs(doc.approvedAt).format('YYYY-MM-DD')}</p>}
                {doc.status === '반려' && doc.rejectionReason && <p><strong>반려 사유:</strong> {doc.rejectionReason}</p>}
                <p>
                    <strong>파일:</strong>{' '}
                    {doc.filePath ? (
                        <a href={buildDownloadUrl(doc.filePath)} target="_blank" rel="noopener noreferrer"
                           onClick={(e) => e.stopPropagation()}>
                            다운로드
                        </a>
                    ) : (
                        '없음'
                    )}
                </p>
            </div>
        );
    };

    const MySplitVoteDetail: React.FC<{ doc: any }> = ({doc}) => {
        return (
            <div>
                <p><strong>총회명:</strong> {meetingMap[doc.meetingId] || '-'}</p>
                <p><strong>안건명:</strong> {agendaMap[doc.agendaId] || '-'}</p>
                <p><strong>주주번호:</strong> {doc.jujuNum || '-'}</p>
                <p><strong>신청일:</strong> {dayjs(doc.requestedAt).format('YYYY-MM-DD')}</p>
                <p><strong>보유 주식 수:</strong> {doc.stocks?.toLocaleString() || 0}주</p>
                <p><strong>상태:</strong> {doc.status}</p>
                {doc.status === '반려' && <p><strong>반려 사유:</strong> {doc.rejectionReason || '-'}</p>}
            </div>
        );
    };

    const MyProposalDetail: React.FC<{ doc: any }> = ({doc}) => {
        return (
            <div>
                <p><strong>총회명:</strong> {meetingMap[doc.meetingId] || '-'}</p>
                <p><strong>주주번호:</strong> {doc.jujuNum || '-'}</p>
                <p><strong>제안 제목:</strong> {doc.proposalTitle}</p>
                <p><strong>제안 요약:</strong> {doc.proposalSummary || '-'}</p>
                <p><strong>제출일:</strong> {dayjs(doc.createdAt).format('YYYY-MM-DD')}</p>
                <p><strong>상태:</strong> {doc.status}</p>
                <p>
                    <strong>파일:</strong>{' '}
                    {doc.filePath ? (
                        <a href={buildDownloadUrl(doc.filePath)} target="_blank" rel="noopener noreferrer"
                           onClick={(e) => e.stopPropagation()}>
                            다운로드
                        </a>
                    ) : (
                        '없음'
                    )}
                </p>
            </div>
        );
    };

    const MyPrequestionDetail: React.FC<{ doc: any }> = ({doc}) => {
        const meetingId = (doc as any).meetingId;
        return (
            <div>
                <p><strong>총회명:</strong> {meetingMap[meetingId] || '-'}</p>
                <p><strong>주주번호:</strong> {doc.jujuNum || '-'}</p>
                <p><strong>질문 제목:</strong> {doc.questionTitle}</p>
                <p><strong>질문 내용:</strong> {doc.questionContent}</p>
                <p><strong>제출일:</strong> {dayjs(doc.createdAt).format('YYYY-MM-DD')}</p>
                <p>
                    <strong>파일:</strong>{' '}
                    {doc.filePath ? (
                        <a
                            className="btn link sm"
                            href={buildDownloadUrl(doc.filePath)}
                            onClick={(e) => e.stopPropagation()}
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            다운로드
                        </a>
                    ) : (
                        '없음'
                    )}
                </p>
            </div>
        );
    };

    return (
        <div className="mypage-container">
            {/* 공용 상세 모달 */}
            {modalOpen && (
                <Modal title={modalTitle} onClose={() => setModalOpen(false)}>
                    {modalContent}
                </Modal>
            )}

            <h2>마이페이지</h2>
            <p>제출한 주주 서류를 확인하세요</p>

            {/* 상단: 사용자 카드 */}
            <section className="card user-card">
                <div className="user-card-left">
                    <div className="avatar" style={{background: toneFromString(user?.name)}}>
                        {initialOf(user?.name)}
                    </div>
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

            {/* 총회 참여 이력 */}
            <section className="participation-history card">
                <h3 className="section-title">총회 참여 이력</h3>
                <table className="application-table participation-table">
                    <thead>
                    <tr>
                        <th className="col-title">총회명</th>
                        <th className="col-date">일시</th>
                        <th className="col-actions">다시보기</th>
                    </tr>
                    </thead>
                    <tbody>
                    {pagedParticipation.map((m, i) => {
                        const when = m.dateTime ? dayjs(m.dateTime).format('YYYY년 M월 D일(ddd) A h시') : '-';
                        const title = m.title ?? '';
                        return (
                            <tr
                                key={`${m.id ?? i}-${currentPage}`}
                                className="row-click"
                                onClick={() => {
                                    let id = Number(m.meetingId ?? m.id ?? NaN);
                                    if (isNaN(id)) {
                                        const k = makeKey({
                                            title: m.title,
                                            companyName: m.companyName,
                                            dateTime: m.dateTime
                                        });
                                        const kl = makeKeyLoose({
                                            title: m.title,
                                            companyName: m.companyName,
                                            dateTime: m.dateTime
                                        });
                                        id = Number(meetingKeyToId[k] ?? meetingKeyToId[kl] ?? NaN);
                                    }
                                    setSelectedMeeting({...m, meetingId: isNaN(id) ? undefined : id});
                                    setShowModal(true);
                                }}
                            >
                                <td className="cell-meeting">
                    <span className="avatar-sm" style={{background: toneFromString(m.companyName)}}>
                      {initialOf(m.companyName)}
                    </span>
                                    <span className="cell-title">{title}</span>
                                </td>
                                <td className="cell-date">{when}</td>
                                <td className="cell-actions">링크</td>
                            </tr>
                        );
                    })}
                    </tbody>
                </table>

                {/* 페이지네이션 */}
                <nav className="pagenav" aria-label="참여 이력 페이지네이션">
                    <div className="pagenav__meta">
                        총 {participationData.length}건 · {participationData.length === 0 ? 0 : startIdx + 1}
                        –
                        {endIdx}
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
                {showModal && selectedMeeting && (
                    <Modal title={selectedMeeting.title} onClose={() => setShowModal(false)}>
                        {votesLoading && <div>불러오는 중...</div>}
                        {!votesLoading && votesError && (
                            <div style={{ color: 'crimson' }}>불러오기 실패: {votesError}</div>
                        )}
                        {!votesLoading && !votesError && agendaVotes.length === 0 && (
                            <div>표시할 데이터가 없습니다. (집계 전일 수 있어요)</div>
                        )}

                        {!votesLoading && !votesError && agendaVotes.length > 0 && (
                            <table className="vote-table" style={{ width: '100%' }}>
                                <thead>
                                <tr>
                                    <th>안건명</th>
                                    <th style={{ textAlign: 'right' }}>찬성</th>
                                    <th style={{ textAlign: 'right' }}>반대</th>
                                    <th style={{ textAlign: 'right' }}>기권</th>
                                </tr>
                                </thead>
                                <tbody>
                                {agendaVotes.map((v, idx) => (
                                    <tr key={idx}>
                                        <td>{v.title}</td>
                                        <td style={{ textAlign: 'right' }}>{v.approval.toLocaleString()}</td>
                                        <td style={{ textAlign: 'right' }}>{v.opposite.toLocaleString()}</td>
                                        <td style={{ textAlign: 'right' }}>{v.abstain.toLocaleString()}</td>
                                    </tr>
                                ))}
                                </tbody>
                            </table>
                        )}
                    </Modal>
                )}
            </section>

            {/* 제출한 서류 */}
            <section className="application-history card">
                <h3 className="section-title">제출한 서류</h3>

                <div className="application-type-tabs">
                    {['일반 위임장', '공증 위임장', '불통일 의결권 행사서', '주주 제안서', '사전 질의서'].map((type) => (
                        <span
                            key={type}
                            className={`type-tab ${selectedType === (type as any) ? 'active' : ''}`}
                            onClick={() => setSelectedType(type as any)}
                        >
              {type}
            </span>
                    ))}
                </div>

                {loading ? (
                    <p>불러오는 중...</p>
                ) : error ? (
                    <p>서류 조회 중 오류가 발생했습니다.</p>
                ) : (
                    <>
                        {selectedType === '일반 위임장' && (
                            <table className="application-table">
                                <thead>
                                <tr>
                                    <th>총회명</th>
                                    <th>주주번호</th>
                                    <th>제출일</th>
                                    <th>상태</th>
                                    <th>파일</th>
                                </tr>
                                </thead>
                                <tbody>
                                {generalProxies.length === 0 ? (
                                    <tr>
                                        <td colSpan={5}>제출 내역 없음</td>
                                    </tr>
                                ) : (
                                    generalProxies.map((doc) => (
                                        <tr
                                            key={'proxyId' in doc ? doc.proxyId : doc.id}
                                            onClick={() => handleOpenModal('전자 위임장 상세', <MyProxyDetail doc={doc}/>)}
                                            style={{cursor: 'pointer'}}
                                        >
                                            <td>{meetingMap[doc.meetingId]}</td>
                                            <td>{doc.jujuNum}</td>
                                            <td>{dayjs(doc.submittedAt).format('YYYY-MM-DD')}</td>
                                            <td>
                                                <span className={`badge ${doc.status}`}>{doc.status}</span>
                                            </td>
                                            <td>
                                                {doc.filePath ? (
                                                    <a
                                                        className="btn link sm"
                                                        href={buildDownloadUrl(doc.filePath)}
                                                        onClick={(e) => e.stopPropagation()}
                                                        target="_blank"
                                                        rel="noreferrer"
                                                    >
                                                        다운로드
                                                    </a>
                                                ) : (
                                                    '없음'
                                                )}
                                            </td>
                                        </tr>
                                    ))
                                )}
                                </tbody>
                            </table>
                        )}

                        {selectedType === '공증 위임장' && (
                            <table className="application-table">
                                <thead>
                                <tr>
                                    <th>총회명</th>
                                    <th>주주번호</th>
                                    <th>공증사무소</th>
                                    <th>제출일</th>
                                    <th>상태</th>
                                    <th>파일</th>
                                </tr>
                                </thead>
                                <tbody>
                                {notarizedProxies.length === 0 ? (
                                    <tr>
                                        <td colSpan={6}>제출 내역 없음</td>
                                    </tr>
                                ) : (
                                    notarizedProxies.map((doc) => (
                                        <tr
                                            key={'proxyId' in doc ? doc.proxyId : doc.id}
                                            onClick={() => handleOpenModal('공증 위임장 상세', <MyProxyDetail doc={doc}/>)}
                                            style={{cursor: 'pointer'}}
                                        >
                                            <td>{meetingMap[doc.meetingId]}</td>
                                            <td>{doc.jujuNum}</td>
                                            <td>{doc.notaryOffice || '-'}</td>
                                            <td>{dayjs(doc.submittedAt).format('YYYY-MM-DD')}</td>
                                            <td>
                                                <span className={`badge ${doc.status}`}>{doc.status}</span>
                                            </td>
                                            <td>
                                                {doc.filePath ? (
                                                    <a
                                                        className="btn link sm"
                                                        href={buildDownloadUrl(doc.filePath)}
                                                        onClick={(e) => e.stopPropagation()}
                                                        target="_blank"
                                                        rel="noreferrer"
                                                    >
                                                        다운로드
                                                    </a>
                                                ) : (
                                                    '없음'
                                                )}
                                            </td>
                                        </tr>
                                    ))
                                )}
                                </tbody>
                            </table>
                        )}

                        {selectedType === '불통일 의결권 행사서' && (
                            <table className="application-table">
                                <thead>
                                <tr>
                                    <th>주주번호</th>
                                    <th>안건ID</th>
                                    <th>신청일</th>
                                    <th>주식수</th>
                                    <th>상태</th>
                                    <th>반려사유</th>
                                </tr>
                                </thead>
                                <tbody>
                                {splitVoteData.length === 0 ? (
                                    <tr>
                                        <td colSpan={6}>제출 내역 없음</td>
                                    </tr>
                                ) : (
                                    splitVoteData.map((doc) => (
                                        <tr
                                            key={doc.id}
                                            onClick={() => handleOpenModal('불통일 의결권 상세', <MySplitVoteDetail
                                                doc={doc}/>)}
                                            style={{cursor: 'pointer'}}
                                        >
                                            <td>{doc.jujuNum}</td>
                                            <td>{doc.agendaId}</td>
                                            <td>{dayjs(doc.requestedAt).format('YYYY-MM-DD')}</td>
                                            <td>{doc.stocks.toLocaleString()}</td>
                                            <td>{doc.status}</td>
                                            <td>{doc.rejectionReason || '-'}</td>
                                        </tr>
                                    ))
                                )}
                                </tbody>
                            </table>
                        )}

                        {selectedType === '주주 제안서' && (
                            <table className="application-table">
                                <thead>
                                <tr>
                                    <th>제안 제목</th>
                                    <th>요약</th>
                                    <th>제출일</th>
                                    <th>상태</th>
                                    <th>파일</th>
                                </tr>
                                </thead>
                                <tbody>
                                {proposalData.length === 0 ? (
                                    <tr>
                                        <td colSpan={5}>제출 내역 없음</td>
                                    </tr>
                                ) : (
                                    proposalData.map((doc) => (
                                        <tr
                                            key={doc.id}
                                            onClick={() => handleOpenModal('주주 제안서 상세', <MyProposalDetail doc={doc}/>)}
                                            style={{cursor: 'pointer'}}
                                        >
                                            <td>{doc.proposalTitle}</td>
                                            <td>{doc.proposalSummary}</td>
                                            <td>{dayjs(doc.createdAt).format('YYYY-MM-DD')}</td>
                                            <td>
                                                <span className={`badge ${doc.status}`}>{doc.status}</span>
                                            </td>
                                            <td>
                                                {doc.filePath ? (
                                                    <a
                                                        className="btn link sm"
                                                        href={buildDownloadUrl(doc.filePath)}
                                                        onClick={(e) => e.stopPropagation()}
                                                        target="_blank"
                                                        rel="noreferrer"
                                                    >
                                                        다운로드
                                                    </a>
                                                ) : (
                                                    '없음'
                                                )}
                                            </td>
                                        </tr>
                                    ))
                                )}
                                </tbody>
                            </table>
                        )}

                        {selectedType === '사전 질의서' && (
                            <table className="application-table">
                                <thead>
                                <tr>
                                    <th>질문 제목</th>
                                    <th>내용</th>
                                    <th>제출일</th>
                                    <th>파일</th>
                                </tr>
                                </thead>
                                <tbody>
                                {prequestionData.length === 0 ? (
                                    <tr>
                                        <td colSpan={4}>제출 내역 없음</td>
                                    </tr>
                                ) : (
                                    prequestionData.map((doc) => (
                                        <tr
                                            key={doc.id}
                                            onClick={() => handleOpenModal('사전 질의서 상세', <MyPrequestionDetail
                                                doc={doc}/>)}
                                            style={{cursor: 'pointer'}}
                                        >
                                            <td>{doc.questionTitle}</td>
                                            <td>{doc.questionContent}</td>
                                            <td>{dayjs(doc.createdAt).format('YYYY-MM-DD')}</td>
                                            <td>
                                                {doc.filePath ? (
                                                    <a
                                                        className="btn link sm"
                                                        href={buildDownloadUrl(doc.filePath)}
                                                        onClick={(e) => e.stopPropagation()}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                    >
                                                        다운로드
                                                    </a>
                                                ) : (
                                                    '없음'
                                                )}
                                            </td>
                                        </tr>
                                    ))
                                )}
                                </tbody>
                            </table>
                        )}
                    </>
                )}
            </section>
        </div>
    );
};

export default JujuMyPage;
