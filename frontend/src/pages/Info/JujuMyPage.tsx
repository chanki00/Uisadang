// src/pages/My/JujuMyPage.tsx
import React, {useEffect, useState} from 'react';
import '../../styles/MyPage.css';
import '../../styles/Modal.css';
import {useAuth} from '../../contexts/AuthContext';
import axiosInstance from '../../hooks/axiosInstance';
import dayjs from 'dayjs';
import Modal from '../../components/Modal';

type ParticipationItem = {
    id?: number;
    meetingId?: number;
    title: string;
    companyName: string;
    dateTime: string;      // /v1/member/meetings 응답 키가 dateTime
    videoUrl?: string;
    thumbnailUrl?: string; // 있으면 사용, 없으면 이니셜 아바타 표시
};

type AgendaVoteSummary = {
    title: string;   // 안건명
    approval: number;
    opposite: number;
    abstain: number;
};

const JujuMyPage: React.FC = () => {
    const {user, logout} = useAuth();

    const [selectedType, setSelectedType] = useState<'일반 위임장' | '공증 위임장' | '불통일 의결권 행사서' | '주주 제안서' | '사전 질의서'>('일반 위임장');

    const [participationData, setParticipationData] = useState<any[]>([]);
    const [selectedMeeting, setSelectedMeeting] = useState<any | null>(null);
    const [showModal, setShowModal] = useState(false);

    const [proxyData, setProxyData] = useState<any[]>([]);
    const [splitVoteData, setSplitVoteData] = useState<any[]>([]);
    const [proposalData, setProposalData] = useState<any[]>([]);
    const [prequestionData, setPrequestionData] = useState<any[]>([]);
    const [meetingMap, setMeetingMap] = useState<Record<number, string>>({});
    const [agendaMap, setAgendaMap] = useState<Record<number, string>>({});
    const [voteSummaries, setVoteSummaries] = useState<AgendaVoteSummary[]>([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);

    const generalProxies = proxyData.filter((d) => d.proxyType === '일반');
    const notarizedProxies = proxyData.filter((d) => d.proxyType === '공증');

    // 공용 상세 모달
    const [modalOpen, setModalOpen] = useState(false);
    const [modalTitle, setModalTitle] = useState('');
    const [modalContent, setModalContent] = useState<React.ReactNode>(null);

    const buildDownloadUrl = (stored?: string) =>
        stored
            ? `${import.meta.env.VITE_BACKEND_BASE_URL}/v1/file/download/${encodeURIComponent(stored)}`
            : '';

    const handleOpenModal = (title: string, content: React.ReactNode) => {
        setModalTitle(title);
        setModalContent(content);
        setModalOpen(true);
    };

    // 총회참여이력 상세보기 모달데이터
    const [voteDetails, setVoteDetails] = useState<Array<{ agendaId: number; agendaTitle?: string; voted?: string }>>([]);
    const [voteLoading, setVoteLoading] = useState(false);
    const [voteError, setVoteError] = useState<string | null>(null);

    const openMeetingVotesModal = async (meeting: ParticipationItem) => {
        const meetingId = (meeting.meetingId ?? meeting.id);
        if (!meetingId) {
            setVoteError('총회 ID가 없어 투표 내역을 불러올 수 없습니다.');
            setShowModal(true);
            setSelectedMeeting(meeting);
            setVoteSummaries([]);
            return;
        }

        setSelectedMeeting(meeting);
        setShowModal(true);
        setVoteLoading(true);
        setVoteError(null);

        try {
            const { data } = await axiosInstance.get(`/v1/vote/myagenda/${meetingId}`);
            // 기대 응답: [{ title, approval, opposite, abstain }]
            const rows: AgendaVoteSummary[] = (data ?? []).map((r: any) => ({
                title: r.title ?? r.agendaTitle ?? '-',
                approval: Number(r.approval ?? 0),
                opposite: Number(r.opposite ?? 0),
                abstain: Number(r.abstain ?? 0),
            }));
            setVoteSummaries(rows);
        } catch (e) {
            console.error(e);
            setVoteError('투표 내역을 불러오지 못했습니다.');
            setVoteSummaries([]);
        } finally {
            setVoteLoading(false);
        }
    };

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
            } catch (err) {
                console.error('마이페이지 데이터 로딩 오류:', err);
                setError(true);
            } finally {
                setLoading(false);
            }
        };

        if (user?.id) fetchData();
    }, [user]);

    // 상세 컴포넌트들 (읽기 전용)
    const MyProxyDetail: React.FC<{ doc: any }> = ({doc}) => {
        return (
            <div>
                <p>
                    <strong>총회명:</strong> {meetingMap[doc.meetingId] || '-'}
                </p>
                {'notaryOffice' in doc && (
                    <p><strong>공증사무소:</strong> {doc.notaryOffice || '-'}</p>
                )}
                <p><strong>주주번호:</strong> {doc.jujuNum || '-'}</p>
                <p><strong>제출일:</strong> {dayjs(doc.submittedAt).format('YYYY-MM-DD')}</p>
                <p><strong>상태:</strong> {doc.status}</p>
                <p><strong>위임 주식 수:</strong> {doc.delegatedStocks?.toLocaleString() || 0}주</p>
                {doc.approvedAt && (
                    <p><strong>승인일:</strong> {dayjs(doc.approvedAt).format('YYYY-MM-DD')}</p>
                )}
                {doc.status === '반려' && doc.rejectionReason && (
                    <p><strong>반려 사유:</strong> {doc.rejectionReason}</p>
                )}
                <p>
                    <strong>파일:</strong>{' '}
                    {doc.filePath ? (
                        <a href={buildDownloadUrl(doc.filePath)}
                           target="_blank"
                           rel="noopener noreferrer"
                           onClick={(e) => e.stopPropagation()}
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

    const MySplitVoteDetail: React.FC<{ doc: any }> = ({doc}) => {
        return (
            <div>
                <p><strong>총회명:</strong> {meetingMap[doc.meetingId] || '-'}</p>
                <p><strong>안건명:</strong> {agendaMap[doc.agendaId] || '-'}</p>
                <p><strong>주주번호:</strong> {doc.jujuNum || '-'}</p>
                <p><strong>신청일:</strong> {dayjs(doc.requestedAt).format('YYYY-MM-DD')}</p>
                <p><strong>보유 주식 수:</strong> {doc.stocks?.toLocaleString() || 0}주</p>
                <p><strong>상태:</strong> {doc.status}</p>
                {doc.status === '반려' && (
                    <p>
                        <strong>반려 사유:</strong> {doc.rejectionReason || '-'}
                    </p>
                )}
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
                <p>
                    <strong>파일:</strong>{' '}
                    {doc.filePath ? (
                        <a
                            href={buildDownloadUrl(doc.filePath)}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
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
                            href={buildDownloadUrl(doc.filePath)}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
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

            {/* 유저 정보 */}
            <section className="user-info">
                <div className="user-avatar"/>
                <div className="user-meta">
                    <h2>{user?.name || '이름 없음'}</h2>
                    <p>가입일자 : {user?.createdAt ? user.createdAt.slice(0, 10) : '-'}</p>
                </div>
                <div className="user-form">
                    <div className="form-group">
                        <label>이름</label>
                        <input type="text" value={user?.name || ''} readOnly/>
                    </div>
                    <div className="form-group">
                        <label>이메일</label>
                        <input type="text" value={user?.email || ''} readOnly/>
                    </div>
                </div>
                <div className="form-buttons">
                    <button className="edit-button">회원정보 수정</button>
                    <button className="logout-button" onClick={logout}>
                        로그아웃
                    </button>
                </div>
            </section>

            {/* 총회 참여 이력 */}
            {/* REPLACE: 기존 participation-history 섹션 전체를 아래로 교체 */}
            <section className="participation-history">
                <h3>총회 참여 이력</h3>

                {participationData.length === 0 ? (
                    <div className="empty-state">참여 이력이 없습니다.</div>
                ) : (
                    <div className="participation-grid">
                        {(participationData as ParticipationItem[]).map((item, idx) => {
                            const key = (item.meetingId ?? item.id ?? idx) + '-' + item.title;
                            const initial =
                                (item.companyName || item.title || '?').trim().charAt(0).toUpperCase();

                            return (
                                <div
                                    key={key}
                                    className="meeting-card"
                                    onClick={() => openMeetingVotesModal(item)}
                                    role="button"
                                >
                                    {/* 썸네일 or 이니셜 아바타 */}
                                    {item.thumbnailUrl ? (
                                        <img
                                            className="meeting-thumb"
                                            src={item.thumbnailUrl}
                                            alt={`${item.companyName} 썸네일`}
                                            onClick={(e) => e.stopPropagation()}
                                        />
                                    ) : (
                                        <div className="meeting-thumb placeholder" aria-hidden>
                                            {initial}
                                        </div>
                                    )}

                                    <div className="meeting-meta">
                                        <div className="meeting-title">
                                            {item.companyName} - {item.title}
                                        </div>
                                        <div className="meeting-datetime">
                                            {dayjs(item.dateTime).format('YYYY.MM.DD HH:mm')}
                                        </div>

                                        {item.videoUrl ? (
                                            <a
                                                href={item.videoUrl}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                onClick={(e) => e.stopPropagation()}
                                                className="replay-link"
                                            >
                                                다시보기 ▶
                                            </a>
                                        ) : (
                                            <span className="no-video">다시보기 없음</span>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </section>


            {/* 참여 이력 더미 상세 모달 */}
            {showModal && selectedMeeting && (
                <div className="vote-modal-overlay" onClick={() => setShowModal(false)}>
                    <div className="vote-modal-content" onClick={(e) => e.stopPropagation()}>
                        <h3>{selectedMeeting.title}</h3>

                        {voteLoading ? (
                            <p>불러오는 중...</p>
                        ) : voteError ? (
                            <p>{voteError}</p>
                        ) : voteSummaries.length === 0 ? (
                            <p>표시할 투표 요약이 없습니다.</p>
                        ) : (
                            <>
                                <table className="vote-table">
                                    <thead>
                                    <tr>
                                        <th>안건</th>
                                        <th>찬성</th>
                                        <th>반대</th>
                                        <th>기권</th>
                                        <th>찬성률</th>
                                    </tr>
                                    </thead>
                                    <tbody>
                                    {voteSummaries.map((r, i) => {
                                        const total = r.approval + r.opposite + r.abstain;
                                        const rate = total ? Math.round((r.approval / total) * 100) : 0;
                                        return (
                                            <tr key={i}>
                                                <td>{r.title}</td>
                                                <td>{r.approval.toLocaleString()}</td>
                                                <td>{r.opposite.toLocaleString()}</td>
                                                <td>{r.abstain.toLocaleString()}</td>
                                                <td>{rate}%</td>
                                            </tr>
                                        );
                                    })}
                                    </tbody>
                                </table>

                                {/* 총합 행 (선택) */}
                                {(() => {
                                    const sumA = voteSummaries.reduce((s, v) => s + v.approval, 0);
                                    const sumO = voteSummaries.reduce((s, v) => s + v.opposite, 0);
                                    const sumN = voteSummaries.reduce((s, v) => s + v.abstain, 0);
                                    const total = sumA + sumO + sumN;
                                    const rate = total ? Math.round((sumA / total) * 100) : 0;
                                    return (
                                        <div className="vote-total">
                                            총합: 찬성 {sumA.toLocaleString()} · 반대 {sumO.toLocaleString()} · 기권 {sumN.toLocaleString()} (찬성률 {rate}%)
                                        </div>
                                    );
                                })()}
                            </>
                        )}
                    </div>
                </div>
            )}

            {/* 제출한 서류 */}
            <section className="application-history">
                <h3>제출한 서류</h3>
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
                                            <td>{doc.status}</td>
                                            <td>
                                                {doc.filePath ? (
                                                    <a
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
                                            <td>{doc.status}</td>
                                            <td>
                                                {doc.filePath ? (
                                                    <a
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
                                    <th>파일</th>
                                </tr>
                                </thead>
                                <tbody>
                                {proposalData.length === 0 ? (
                                    <tr>
                                        <td colSpan={4}>제출 내역 없음</td>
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
                                                {doc.filePath ? (
                                                    <a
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
