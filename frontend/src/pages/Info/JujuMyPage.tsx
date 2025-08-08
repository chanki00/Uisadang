import React, { useEffect, useState } from 'react';
import '../../styles/MyPage.css';
import '../../styles/Modal.css'
import { useAuth } from '../../contexts/AuthContext';
import axiosInstance from '../../hooks/axiosInstance';
import dayjs from 'dayjs';


const JujuMyPage: React.FC = () => {
    const { user, logout } = useAuth();
    const [selectedType, setSelectedType] = useState('일반 위임장');

    const [participationData, setParticipationData] = useState<any[]>([]);
    // 모달용 상태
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

    const generalProxies = proxyData.filter(d => d.proxyType === '일반');
    const notarizedProxies = proxyData.filter(d => d.proxyType === '공증');

    // 총회참여이력상세보기모달더미데이터

    const dummyVoteDetails = {
        "삼성SDI 차세대 배터리 기술 공개 (InterBattery 2026)": [
            {
                agendaId: 1,
                agendaTitle: "제1호 의안 - 차세대 배터리 사업 계획 승인",
                voted: "찬성"
            },
            {
                agendaId: 2,
                agendaTitle: "제2호 의안 - 신규 이사 선임의 건",
                voted: "반대"
            }
        ],
        "제57기 정기주주총회": [
            {
                agendaId: 1,
                agendaTitle: "제1호 의안 - 정관 변경의 건",
                voted: "찬성"
            }
        ]
    };


    useEffect(() => {
        const fetchData = async () => {
            try {
                const [
                    proxyRes,
                    splitRes,
                    proposalRes,
                    prequestionRes,
                    meetingRes,
                    agendaRes,
                    participationRes // ✅ 추가

                ] = await Promise.all([
                    axiosInstance.get(`/v1/proxy-file/member/${user?.id}`),
                    axiosInstance.get('/v1/split-vote-file/me'),
                    axiosInstance.get('/v1/proposal/me'),
                    axiosInstance.get('/v1/prequestion/me'),
                    axiosInstance.get('/v1/meeting/all'),  // ✅ 총회 매핑
                    axiosInstance.get('/v1/agenda/all'),
                    axiosInstance.get('/v1/member/meetings')// ✅ 안건 매핑
                ]);

                setProxyData(proxyRes.data);
                setSplitVoteData(splitRes.data);
                setProposalData(proposalRes.data);
                setPrequestionData(prequestionRes.data);

                setParticipationData(participationRes.data);  // ✅ 참여 이력 저장

                const meetingMap: Record<number, string> = {};
                meetingRes.data.forEach((m: any) => {
                    meetingMap[m.id] = m.title;
                });
                setMeetingMap(meetingMap);

                const agendaMap: Record<number, string> = {};
                agendaRes.data.forEach((a: any) => {
                    agendaMap[a.id] = a.title;
                });
                setAgendaMap(agendaMap);

            } catch (err) {
                console.error('마이페이지 데이터 로딩 오류:', err);
                setError(true);
            } finally {
                setLoading(false);
            }
        };

        if (user?.id) fetchData();
    }, [user]);



    return (
        <div className="mypage-container">
            <h2>마이페이지</h2>
            <p>제출한 주주 서류를 확인하세요</p>

            {/* 유저 정보 */}
            <section className="user-info">
                <div className="user-avatar" />
                <div className="user-meta">
                    <h2>{user?.name || '이름 없음'}</h2>
                    <p>가입일자 : {user?.createdAt ? user.createdAt.slice(0, 10) : '-'}</p>
                </div>
                <div className="user-form">
                    <div className="form-group">
                        <label>이름</label>
                        <input type="text" value={user?.name || ''} readOnly />
                    </div>
                    <div className="form-group">
                        <label>이메일</label>
                        <input type="text" value={user?.email || ''} readOnly />
                    </div>
                </div>
                <div className="form-buttons">
                    <button className="edit-button">회원정보 수정</button>
                    <button className="logout-button" onClick={logout}>로그아웃</button>
                </div>
            </section>

            {/*총회참여이력*/}
            <section className="participation-history">
                <h3>총회 참여 이력</h3>
                <table className="application-table">
                    <thead>
                    <tr>
                        <th>총회명</th>
                        <th>일시</th>
                        <th>다시보기</th>
                    </tr>
                    </thead>
                    <tbody>
                    {participationData.length === 0 ? (
                        <tr><td colSpan={3}>참여 이력이 없습니다.</td></tr>
                    ) : participationData.map((item, idx) => (
                        <tr key={idx}>

                            <td style={{ cursor: 'pointer', textDecoration: 'underline' }}
                                onClick={() => {
                                    setSelectedMeeting(item);
                                    setShowModal(true);
                                }}
                            >{item.companyName} - {item.title}</td>
                            <td>{dayjs(item.dateTime).format('YYYY.MM.DD HH:mm')}</td>
                            <td>
                                {item.videoUrl ? (
                                    <a href={item.videoUrl} target="_blank" rel="noopener noreferrer">
                                        ▶️
                                    </a>
                                ) : '없음'}
                            </td>
                        </tr>
                    ))}
                    </tbody>
                </table>
            </section>

            {showModal && selectedMeeting && (
                <div className="vote-modal-overlay" onClick={() => setShowModal(false)}>
                    <div className="vote-modal-content" onClick={(e) => e.stopPropagation()}>
                        <h3>{selectedMeeting.title}</h3>
                        <table className="vote-table">
                            <thead>
                            <tr>
                                <th>안건명</th>
                                <th>투표 여부</th>
                            </tr>
                            </thead>
                            <tbody>
                            {(dummyVoteDetails[selectedMeeting.title] || []).map((v, idx) => (
                                <tr key={idx}>
                                    <td>{v.agendaTitle}</td>
                                    <td>{v.voted}</td>
                                </tr>
                            ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}


            {/* 탭 메뉴 */}
            <section className="application-history">
                <h3>제출한 서류</h3>
                <div className="application-type-tabs">
                    {['일반 위임장', '공증 위임장', '불통일 의결권 행사서', '주주 제안서', '사전 질의서'].map((type) => (
                        <span
                            key={type}
                            className={`type-tab ${selectedType === type ? 'active' : ''}`}
                            onClick={() => setSelectedType(type)}
                        >
                            {type}
                        </span>
                    ))}
                </div>

                {/* 내용 렌더링 */}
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
                                    <tr><td colSpan={5}>제출 내역 없음</td></tr>
                                ) : generalProxies.map(doc => (
                                    <tr key={doc.id}>
                                        <td>{meetingMap[doc.meetingId]}</td>
                                        <td>{doc.jujuNum}</td>
                                        <td>{dayjs(doc.submittedAt).format('YYYY-MM-DD')}</td>
                                        <td>{doc.status}</td>
                                        <td>{doc.filePath ? <a href={doc.filePath}>다운로드</a> : '없음'}</td>
                                    </tr>
                                ))}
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
                                    <tr><td colSpan={6}>제출 내역 없음</td></tr>
                                ) : notarizedProxies.map(doc => (
                                    <tr key={doc.id}>
                                        <td>{doc.meetingTitle}</td>
                                        <td>{doc.jujuNum}</td>
                                        <td>{doc.notaryOffice || '-'}</td>
                                        <td>{dayjs(doc.submittedAt).format('YYYY-MM-DD')}</td>
                                        <td>{doc.status}</td>
                                        <td>{doc.filePath ? <a href={doc.filePath}>다운로드</a> : '없음'}</td>
                                    </tr>
                                ))}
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
                                    <tr><td colSpan={6}>제출 내역 없음</td></tr>
                                ) : splitVoteData.map(doc => (
                                    <tr key={doc.id}>
                                        <td>{doc.jujuNum}</td>
                                        <td>{doc.agendaId}</td>
                                        <td>{dayjs(doc.requestedAt).format('YYYY-MM-DD')}</td>
                                        <td>{doc.stocks.toLocaleString()}</td>
                                        <td>{doc.status}</td>
                                        <td>{doc.rejectionReason || '-'}</td>
                                    </tr>
                                ))}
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
                                    <tr><td colSpan={4}>제출 내역 없음</td></tr>
                                ) : proposalData.map(doc => (
                                    <tr key={doc.id}>
                                        <td>{doc.proposalTitle}</td>
                                        <td>{doc.proposalSummary}</td>
                                        <td>{dayjs(doc.createdAt).format('YYYY-MM-DD')}</td>
                                        <td>{doc.filePath ? <a href={doc.filePath}>다운로드</a> : '없음'}</td>
                                    </tr>
                                ))}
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
                                    <tr><td colSpan={4}>제출 내역 없음</td></tr>
                                ) : prequestionData.map(doc => (
                                    <tr key={doc.id}>
                                        <td>{doc.questionTitle}</td>
                                        <td>{doc.questionContent}</td>
                                        <td>{dayjs(doc.createdAt).format('YYYY-MM-DD')}</td>
                                        <td>{doc.filePath ? <a href={doc.filePath}>다운로드</a> : '없음'}</td>
                                    </tr>
                                ))}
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
