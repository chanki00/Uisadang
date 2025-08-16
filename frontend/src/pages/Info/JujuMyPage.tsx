// src/pages/My/JujuMyPage.tsx
import React, {useEffect, useState} from 'react';
import '../../styles/MyPage.css';
import '../../styles/Modal.css';
import {useAuth} from '../../contexts/AuthContext';
import axiosInstance from '../../hooks/axiosInstance';
import dayjs from 'dayjs';
import Modal from '../../components/Modal';
import { downloadFile } from '../../api/files';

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

    // 문서 상세 모달(공용)
    const [modalOpen, setModalOpen] = useState(false);
    const [modalTitle, setModalTitle] = useState('');
    const [modalContent, setModalContent] = useState<React.ReactNode>(null);

    // 참여 이력 상세 집계
    const [agendaVotes, setAgendaVotes] = useState<Array<{ title: string; approval: number; opposite: number; abstain: number }>>([]);
    const [votesLoading, setVotesLoading] = useState(false);
    const [votesError, setVotesError] = useState<string | null>(null);

    // ===== 페이지네이션(참여 이력) =====
    const [currentPage, setCurrentPage] = useState(1);
    const ITEMS_PER_PAGE = 5;
    const totalPages = Math.max(1, Math.ceil(participationData.length / ITEMS_PER_PAGE));
    const pagedParticipation = participationData.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);

    const startIdx = (currentPage - 1) * ITEMS_PER_PAGE;
    const endIdx = Math.min(startIdx + ITEMS_PER_PAGE, participationData.length);
    const pageWindow = Array.from({length: totalPages}, (_, i) => i + 1).filter(n => {
        if (totalPages <= 7) return true;
        const min = Math.max(1, currentPage - 3);
        const max = Math.min(totalPages, currentPage + 3);
        return n >= min && n <= max;
    });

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
    const handleDownload =
        (s3Key?: string, fallbackName?: string) =>
            async (e?: React.MouseEvent) => {
                e?.stopPropagation?.();               // ✅ 행 클릭과 충돌 방지
                if (!s3Key) return alert('파일 경로가 없습니다.');
                try {
                    await downloadFile(s3Key, fallbackName);
                } catch (err) {
                    console.error(err);
                    alert('다운로드에 실패했습니다.');
                }
            };


    // 공용 상세 모달 오픈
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
                (meetingRes.data || []).forEach((m: any) => { meetingMapObj[m.id] = m.title; });
                setMeetingMap(meetingMapObj);

                const agendaMapObj: Record<number, string> = {};
                (agendaRes.data || []).forEach((a: any) => { agendaMapObj[a.id] = a.title; });
                setAgendaMap(agendaMapObj);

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
            const k = makeKey({ title: selectedMeeting.title, companyName: selectedMeeting.companyName, dateTime: selectedMeeting.dateTime });
            const kl = makeKeyLoose({ title: selectedMeeting.title, companyName: selectedMeeting.companyName, dateTime: selectedMeeting.dateTime });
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
            .get<Array<{ title: string; approval: number; opposite: number; abstain: number }>>(`/v1/vote/myagenda/${id}`)
            .then((res) => { if (!ignore) setAgendaVotes(res.data ?? []); })
            .catch((err) => {
                if (err?.response?.status === 204) { if (!ignore) setAgendaVotes([]); }
                else { if (!ignore) setVotesError(err?.response?.data?.message ?? err.message); }
            })
            .finally(() => { if (!ignore) setVotesLoading(false); });

        return () => { ignore = true; };
    }, [showModal, selectedMeeting, meetingKeyToId]);

    // ===== 총회명 셀(원형 이니셜 + 제목) =====
    const MeetingCell: React.FC<{ meetingId?: number; fallbackTitle?: string; companyName?: string }> = ({ meetingId, fallbackTitle, companyName }) => {
        const title = (meetingId ? meetingMap[meetingId] : fallbackTitle) || '-';
        return (
            <div className="cell-meeting">
        <span className="avatar-sm" style={{ background: toneFromString(companyName ?? title) }}>
          {initialOf(companyName ?? title)}
        </span>
                <span className="cell-title">{title}</span>
            </div>
        );
    };

    // ===== 상세 테이블 공통 컴포넌트 =====
    const DetailTable: React.FC<{ children: React.ReactNode }> = ({ children }) => (
        <table className="detail-table"><tbody>{children}</tbody></table>
    );
    const Row: React.FC<{ label: string; children: React.ReactNode }> = ({ label, children }) => (
        <tr>
            <th>{label}</th>
            <td>{children}</td>
        </tr>
    );

    // ====== 문서 상세(모달 내용) — 표 레이아웃 ======
    const MyProxyDetail: React.FC<{ doc: any }> = ({doc}) => (
        <DetailTable>
            <Row label="총회명"><MeetingCell meetingId={doc.meetingId} /></Row>
            {'notaryOffice' in doc && <Row label="공증사무소">{doc.notaryOffice || '-'}</Row>}
            <Row label="주주번호">{doc.jujuNum || '-'}</Row>
            <Row label="제출일">{dayjs(doc.submittedAt).format('YYYY-MM-DD')}</Row>
            <Row label="상태"><span className={`badge-status ${doc.status}`}>{doc.status}</span></Row>
            {'delegatedStocks' in doc && <Row label="위임 주식 수">{(doc.delegatedStocks ?? 0).toLocaleString()}주</Row>}
            {doc.approvedAt && <Row label="승인일">{dayjs(doc.approvedAt).format('YYYY-MM-DD')}</Row>}
            {doc.status === '반려' && doc.rejectionReason && <Row label="반려 사유">{doc.rejectionReason}</Row>}
            <Row label="파일">
                {doc.filePath ? (
                    <button
                        className="btn link sm"
                        onClick={handleDownload(doc.filePath, doc.originalFilename || doc.fileName)}
                    >
                        다운로드
                    </button>
                ) : '없음'}
            </Row>

        </DetailTable>
    );

    const MySplitVoteDetail: React.FC<{ doc: any }> = ({doc}) => (
        <DetailTable>
            <Row label="총회명"><MeetingCell meetingId={doc.meetingId} /></Row>
            <Row label="안건명">{agendaMap[doc.agendaId] || '-'}</Row>
            <Row label="주주번호">{doc.jujuNum || '-'}</Row>
            <Row label="신청일">{dayjs(doc.requestedAt).format('YYYY-MM-DD')}</Row>
            <Row label="보유 주식 수">{(doc.stocks ?? 0).toLocaleString()}주</Row>
            <Row label="상태"><span className={`badge-status ${doc.status}`}>{doc.status}</span></Row>
            {doc.status === '반려' && <Row label="반려 사유">{doc.rejectionReason || '-'}</Row>}
        </DetailTable>
    );

    const MyProposalDetail: React.FC<{ doc: any }> = ({doc}) => (
        <DetailTable>
            <Row label="총회명"><MeetingCell meetingId={doc.meetingId} /></Row>
            <Row label="주주번호">{doc.jujuNum || '-'}</Row>
            <Row label="제안 제목">{doc.proposalTitle}</Row>
            <Row label="제안 요약">{doc.proposalSummary || '-'}</Row>
            <Row label="제출일">{dayjs(doc.createdAt).format('YYYY-MM-DD')}</Row>
            <Row label="상태"><span className={`badge-status ${doc.status}`}>{doc.status}</span></Row>
            <Row label="파일">
                {doc.filePath ? (
                    <button
                        className="btn link sm"
                        onClick={handleDownload(doc.filePath, doc.originalFilename || doc.fileName)}
                    >
                        다운로드
                    </button>
                ) : '없음'}
            </Row>

        </DetailTable>
    );

    const MyPrequestionDetail: React.FC<{ doc: any }> = ({doc}) => {
        const meetingId = (doc as any).meetingId;
        return (
            <DetailTable>
                <Row label="총회명"><MeetingCell meetingId={meetingId} /></Row>
                <Row label="주주번호">{doc.jujuNum || '-'}</Row>
                <Row label="질문 제목">{doc.questionTitle}</Row>
                <Row label="질문 내용"><div style={{whiteSpace:'pre-wrap'}}>{doc.questionContent}</div></Row>
                <Row label="제출일">{dayjs(doc.createdAt).format('YYYY-MM-DD')}</Row>
                <Row label="상태"><span className={`badge-status ${doc.status ?? '대기'}`}>{doc.status ?? '대기'}</span></Row>
                <Row label="파일">
                    {doc.filePath ? (
                        <button
                            className="btn link sm"
                            onClick={handleDownload(doc.filePath, doc.originalFilename || doc.fileName)}
                        >
                            다운로드
                        </button>
                    ) : '없음'}
                </Row>

            </DetailTable>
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

            {/* 총회 참여 이력 (기존 그대로) */}
            <h3 className="section-title">총회 참여 이력</h3>
            <section className="participation-history card">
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
                                        const k = makeKey({ title: m.title, companyName: m.companyName, dateTime: m.dateTime });
                                        const kl = makeKeyLoose({ title: m.title, companyName: m.companyName, dateTime: m.dateTime });
                                        id = Number(meetingKeyToId[k] ?? meetingKeyToId[kl] ?? NaN);
                                    }
                                    setSelectedMeeting({ ...m, meetingId: isNaN(id) ? undefined : id });
                                    setShowModal(true);
                                }}
                            >
                                <td className="cell-meeting">
                                    <span className="avatar-sm" style={{background: toneFromString(m.companyName)}}>{initialOf(m.companyName)}</span>
                                    <span className="cell-title">{title}</span>
                                </td>
                                <td className="cell-date">{when}</td>
                                <td className="cell-actions">링크</td>
                            </tr>
                        );
                    })}
                    </tbody>
                </table>

                <nav className="pagenav" aria-label="참여 이력 페이지네이션">
                    <div className="pagenav__meta">
                        총 {participationData.length}건 · {participationData.length === 0 ? 0 : startIdx + 1}–{endIdx}
                    </div>
                    <div className="pagenav__controls">
                        <button type="button" className="page-btn" onClick={() => setCurrentPage((p) => Math.max(1, p - 1))} disabled={currentPage === 1} aria-label="이전 페이지">‹</button>
                        {pageWindow.map((n) => (
                            <button key={n} type="button" className="page-btn" onClick={() => setCurrentPage(n)} aria-current={n === currentPage ? 'page' : undefined}>{n}</button>
                        ))}
                        <button type="button" className="page-btn" onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages} aria-label="다음 페이지">›</button>
                    </div>
                </nav>

                {/* 참여 이력 상세 모달 */}
                {showModal && selectedMeeting && (
                    <Modal title="" onClose={() => setShowModal(false)}>
                        <div className="vote-modal">
                            <h3 className="vote-title">{selectedMeeting.title}</h3>

                            {votesLoading && <div className="vote-empty">불러오는 중...</div>}

                            {!votesLoading && votesError && (
                                <div className="vote-error">불러오기 실패: {votesError}</div>
                            )}

                            {!votesLoading && !votesError && agendaVotes.length === 0 && (
                                <div className="vote-empty">표시할 데이터가 없습니다. (집계 전일 수 있어요)</div>
                            )}

                            {!votesLoading && !votesError && agendaVotes.length > 0 && (
                                <table className="vote-table" role="table">
                                    <thead>
                                    <tr>
                                        <th className="col-title">안건명</th>
                                        <th className="col-num">찬성</th>
                                        <th className="col-num">반대</th>
                                        <th className="col-num">기권</th>
                                    </tr>
                                    </thead>
                                    <tbody>
                                    {agendaVotes.map((v, idx) => (
                                        <tr key={idx}>
                                            <td className="col-title" title={v.title}>{v.title}</td>
                                            <td className="col-num">{v.approval.toLocaleString()}</td>
                                            <td className="col-num">{v.opposite.toLocaleString()}</td>
                                            <td className="col-num">{v.abstain.toLocaleString()}</td>
                                        </tr>
                                    ))}
                                    </tbody>
                                </table>
                            )}
                        </div>
                    </Modal>
                )}
            </section>

            {/* 제출한 서류 */}
            <h3 className="section-title">제출한 서류</h3>
            <section className="application-history card">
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
                        {/* 1) 일반 위임장 */}
                        {selectedType === '일반 위임장' && (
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
                                {generalProxies.length === 0 ? (
                                    <tr><td colSpan={4}>제출 내역 없음</td></tr>
                                ) : (
                                    generalProxies.map((doc) => (
                                        <tr
                                            key={'proxyId' in doc ? doc.proxyId : doc.id}
                                            style={{cursor: 'pointer'}}
                                            onClick={() => handleOpenModal('전자 위임장 상세', <MyProxyDetail doc={doc} />)}
                                        >
                                            <td><MeetingCell meetingId={doc.meetingId} /></td>
                                            <td>{doc.jujuNum}</td>
                                            <td>{dayjs(doc.submittedAt).format('YYYY-MM-DD')}</td>
                                            <td><span className={`badge-status ${doc.status}`}>{doc.status}</span></td>
                                        </tr>
                                    ))
                                )}
                                </tbody>
                            </table>
                        )}

                        {/* 2) 공증 위임장 */}
                        {selectedType === '공증 위임장' && (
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
                                {notarizedProxies.length === 0 ? (
                                    <tr><td colSpan={5}>제출 내역 없음</td></tr>
                                ) : (
                                    notarizedProxies.map((doc) => (
                                        <tr
                                            key={'proxyId' in doc ? doc.proxyId : doc.id}
                                            style={{cursor: 'pointer'}}
                                            onClick={() => handleOpenModal('공증 위임장 상세', <MyProxyDetail doc={doc} />)}
                                        >
                                            <td><MeetingCell meetingId={doc.meetingId} /></td>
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

                        {/* 3) 불통일 의결권 행사서 */}
                        {selectedType === '불통일 의결권 행사서' && (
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
                                {splitVoteData.length === 0 ? (
                                    <tr><td colSpan={5}>제출 내역 없음</td></tr>
                                ) : (
                                    splitVoteData.map((doc) => (
                                        <tr
                                            key={doc.id}
                                            style={{cursor: 'pointer'}}
                                            onClick={() => handleOpenModal('불통일 의결권 상세', <MySplitVoteDetail doc={doc} />)}
                                        >
                                            <td><MeetingCell meetingId={doc.meetingId} /></td>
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

                        {/* 4) 주주 제안서 */}
                        {selectedType === '주주 제안서' && (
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
                                {proposalData.length === 0 ? (
                                    <tr><td colSpan={4}>제출 내역 없음</td></tr>
                                ) : (
                                    proposalData.map((doc) => (
                                        <tr
                                            key={doc.id}
                                            style={{cursor: 'pointer'}}
                                            onClick={() => handleOpenModal('주주 제안서 상세', <MyProposalDetail doc={doc} />)}
                                        >
                                            <td><MeetingCell meetingId={doc.meetingId} /></td>
                                            <td>{doc.proposalTitle}</td>
                                            <td>{dayjs(doc.createdAt).format('YYYY-MM-DD')}</td>
                                            <td><span className={`badge-status ${doc.status}`}>{doc.status}</span></td>
                                        </tr>
                                    ))
                                )}
                                </tbody>
                            </table>
                        )}

                        {/* 5) 사전 질의서 */}
                        {selectedType === '사전 질의서' && (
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
                                {prequestionData.length === 0 ? (
                                    <tr><td colSpan={4}>제출 내역 없음</td></tr>
                                ) : (
                                    prequestionData.map((doc) => (
                                        <tr
                                            key={doc.id}
                                            style={{cursor: 'pointer'}}
                                            onClick={() => handleOpenModal('사전 질의서 상세', <MyPrequestionDetail doc={doc} />)}
                                        >
                                            <td><MeetingCell meetingId={(doc as any).meetingId} /></td>
                                            <td>{doc.questionTitle}</td>
                                            <td>{dayjs(doc.createdAt).format('YYYY-MM-DD')}</td>
                                            <td><span className={`badge-status ${doc.status ?? '대기'}`}>{doc.status ?? '대기'}</span></td>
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
