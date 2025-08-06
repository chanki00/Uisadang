import React, {useState, useEffect} from 'react';
import '../../styles/MyPage.css';
import {useAuth} from '../../contexts/AuthContext';
import dayjs from 'dayjs';
import axiosInstance from '../../hooks/axiosInstance';
import Modal from '../../components/Modal';

const AdminMypage: React.FC = () => {
    const [selectedType, setSelectedType] = useState<'위임' | '불통일' | '의안' | '사전' | '공중'>('위임');
    const {user, logout} = useAuth();

    const [meetingMap, setMeetingMap] = useState<Record<number, string>>({});
    const [agendaMap, setAgendaMap] = useState<Record<number, string>>({});
    const [splitVoteData, setSplitVoteData] = useState<any[]>([]);

    const [searchTerm, setSearchTerm] = useState('');
    const [filteredMeetings, setFilteredMeetings] = useState<{ id: number; title: string }[]>([]);
    const [selectedMeetingId, setSelectedMeetingId] = useState<number | null>(null);
    const [proxyData, setProxyData] = useState<any[]>([]);

    const [modalContent, setModalContent] = useState<React.ReactNode>(null);
    const [modalOpen, setModalOpen] = useState(false);
    const [modalTitle, setModalTitle] = useState('');


    // 모달 열기 함수
    const handleOpenModal = (title: string, content: React.ReactNode) => {
        setModalTitle(title);
        setModalContent(content); // 그대로 사용
        setModalOpen(true);
    };

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [meetingRes, agendaRes] = await Promise.all([
                    axiosInstance.get('/v1/meeting/all'),
                    axiosInstance.get('/v1/agenda/all'),
                ]);

                // ✅ 로그인한 사용자 ID와 같은 hostId만 필터링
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
            } catch (error) {
                console.error('매핑 데이터 조회 실패:', error);
            }
        };

        // user가 로드되지 않으면 요청 보내지 않도록 조건 설정
        if (user?.id) {
            fetchData();
        }
    }, [user]);


    useEffect(() => {
        if (!selectedMeetingId) return;

        const fetchDocuments = async () => {
            try {
                // 불통일 의결권 조회
                const splitVoteRes = await axiosInstance.get(
                    `/v1/split-vote/by-meeting/${selectedMeetingId}`
                );
                setSplitVoteData(splitVoteRes.data);

                // ✅ 전자 위임장 조회
                const proxyRes = await axiosInstance.get(
                    `/v1/electronic-proxy/meeting/${selectedMeetingId}`
                );
                setProxyData(proxyRes.data);

            } catch (err) {
                console.error('서류 조회 실패:', err);
                setSplitVoteData([]);
                setProxyData([]);
            }
        };

        fetchDocuments();
    }, [selectedMeetingId]);


    return (
        <div className="mypage-container">
            {modalOpen && (
                <Modal title={modalTitle} onClose={() => setModalOpen(false)}>
                    {modalContent}
                </Modal>
            )}


            <div>
                <h2>관리자 마이페이지</h2>
                <p>전체 주주 서류를 관리할 수 있습니다</p>
            </div>

            {/* 관리자 정보 */}
            <section className="user-info">
                <div className="user-avatar"/>
                <div className="user-meta">
                    <h2>{user?.name || '사용자'}</h2>
                    <p>가입일자 : {user?.createdAt ? dayjs(user.createdAt).format('YYYY-MM-DD') : '-'}</p>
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
                    <button className="logout-button" onClick={logout}>로그아웃</button>
                </div>
            </section>




            {/* 신청 내역 */}
            <section className="application-history">
                <h3>서류 관리</h3>

                <h4></h4>
                <div className="meeting-search-wrapper">
                    <input
                        type="text"
                        placeholder="총회 제목 검색"
                        value={searchTerm}
                        onChange={(e) => {
                            const value = e.target.value;
                            setSearchTerm(value);
                            if (value === '') {
                                setFilteredMeetings([]);
                                return;
                            }
                            const results = Object.entries(meetingMap)
                                .filter(([_, title]) => title.includes(value))
                                .map(([id, title]) => ({id: Number(id), title}));
                            setFilteredMeetings(results);
                        }}
                    />
                    {filteredMeetings.length > 0 && (
                        <ul className="autocomplete-list">
                            {filteredMeetings.map((meeting) => (
                                <li
                                    key={meeting.id}
                                    onClick={() => {
                                        setSelectedMeetingId(meeting.id);
                                        setSearchTerm(meeting.title);
                                        setFilteredMeetings([]);
                                    }}
                                >
                                    {meeting.title}
                                </li>
                            ))}
                        </ul>
                    )}
                </div>

                <div className="application-type-tabs">
                    {['위임', '불통일', '의안', '사전', '공중'].map((type) => (
                        <span
                            key={type}
                            className={`type-tab ${selectedType === type ? 'active' : ''}`}
                            onClick={() => setSelectedType(type as any)}
                        >
                            {type === '위임' ? '전자 위임장' :
                                type === '불통일' ? '불통일 의결권 행사서' :
                                    type === '의안' ? '의안 제출서' :
                                        type === '사전' ? '사전 질의서' :
                                            '공증 위임장'}
                        </span>
                    ))}
                </div>

                {/* 🔵 불통일 의결권 탭 */}
                {selectedType === '불통일' && (
                    <table className="application-table">
                        <thead>
                        <tr>
                            <th>주주번호</th>
                            <th>안건명</th>
                            <th>신청일</th>
                            <th>상태</th>
                            <th>반려사유</th>
                            <th></th>
                        </tr>
                        </thead>
                        <tbody>
                        {splitVoteData.length === 0 ? (
                            <tr>
                                <td colSpan={6}>불통일 의결권 신청 내역이 없습니다.</td>
                            </tr>
                        ) : (
                            splitVoteData.map((doc) => (
                                <tr key={doc.id}>
                                    <td>{doc.jujuNum || '알 수 없음'}</td>
                                    <td>{agendaMap[doc.agendaId] || '로딩중'}</td>
                                    <td>{dayjs(doc.requestedAt).format('YYYY-MM-DD')}</td>
                                    <td><span className="badge">⏳ {doc.status}</span></td>
                                    <td>{doc.rejectionReason || '-'}</td>
                                    <td>
                                        <button
                                            onClick={() =>
                                                handleOpenModal('불통일 행사 신청 상세정보', (
                                                    <div>
                                                        <p><strong>주주명(ID):</strong> {doc.jujuNum}</p>
                                                        <p>
                                                            <strong>신청일시:</strong> {dayjs(doc.requestedAt).format('YYYY-MM-DD HH:mm')}
                                                        </p>
                                                        <p><strong>안건명:</strong> {agendaMap[doc.agendaId]}</p>
                                                        <p><strong>보유 주식 수:</strong> {doc.stocks.toLocaleString()}주</p>
                                                        <p><strong>상태:</strong> {doc.status}</p>
                                                        {doc.rejectionReason &&
                                                            <p><strong>반려 사유:</strong> {doc.rejectionReason}</p>}
                                                        {doc.approvedAt && <p>
                                                            <strong>승인일시:</strong> {dayjs(doc.approvedAt).format('YYYY-MM-DD HH:mm')}
                                                        </p>}
                                                    </div>
                                                ))
                                            }
                                        >
                                            상세보기
                                        </button>
                                    </td>

                                </tr>
                            ))
                        )}
                        </tbody>
                    </table>
                )}

                {selectedType === '위임' && (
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
                        {proxyData.length === 0 ? (
                            <tr>
                                <td colSpan={4}>전자 위임장 신청 내역이 없습니다.</td>
                            </tr>
                        ) : (
                            proxyData.map((doc: any) => (
                                <tr
                                    key={doc.id}
                                    onClick={() =>
                                        handleOpenModal('전자 위임장 상세', (
                                            <div>
                                                <p><strong>총회명:</strong> {meetingMap[doc.meetingId]}</p>
                                                <p><strong>주주번호:</strong> {doc.jujuNum}</p>
                                                <p><strong>제출일:</strong> {dayjs(doc.submittedAt).format('YYYY-MM-DD')}</p>
                                                <p><strong>상태:</strong> {doc.status}</p>
                                                <p><strong>보유 주식 수:</strong> {doc.ownedStocks.toLocaleString()}주</p>
                                                <p><strong>위임 주식 수:</strong> {doc.delegatedStocks.toLocaleString()}주</p>
                                                {doc.approvedAt && (
                                                    <p><strong>승인일:</strong> {dayjs(doc.approvedAt).format('YYYY-MM-DD')}</p>
                                                )}
                                                {doc.rejectionReason && (
                                                    <p><strong>반려 사유:</strong> {doc.rejectionReason}</p>
                                                )}
                                                <p><strong>파일:</strong> {doc.filePath ? (
                                                    <a href={doc.filePath} target="_blank" rel="noopener noreferrer">
                                                        다운로드
                                                    </a>
                                                ) : '없음'}</p>
                                            </div>
                                        ))
                                    }
                                    style={{ cursor: 'pointer' }}
                                >
                                    <td>{meetingMap[doc.meetingId] || '로딩중'}</td>
                                    <td>{dayjs(doc.submittedAt).format('YYYY-MM-DD')}</td>
                                    <td><span className="badge">{doc.status}</span></td>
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



                {/* 🔒 다른 탭은 아직 미구현 */}
                {selectedType !== '불통일' && selectedType !== '위임' && (
                    <p style={{marginTop: '20px'}}>❗ 해당 서류 항목은 아직 준비 중입니다.</p>
                )}
            </section>
        </div>
    );
};

export default AdminMypage;
