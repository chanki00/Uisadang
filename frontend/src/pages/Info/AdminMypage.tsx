import React, {useState, useEffect} from 'react';
import '../../styles/MyPage.css';
import {useAuth} from '../../contexts/AuthContext';
import dayjs from 'dayjs';
import axiosInstance from '../../hooks/axiosInstance';

const AdminMypage: React.FC = () => {
    const [selectedType, setSelectedType] = useState<'위임' | '불통일' | '의안' | '사전' | '공중'>('불통일');
    const {user, logout} = useAuth();

    const [meetingMap, setMeetingMap] = useState<Record<number, string>>({});
    const [agendaMap, setAgendaMap] = useState<Record<number, string>>({});
    const [splitVoteData, setSplitVoteData] = useState<any[]>([]);

    const [searchTerm, setSearchTerm] = useState('');
    const [filteredMeetings, setFilteredMeetings] = useState<{ id: number; title: string }[]>([]);
    const [selectedMeetingId, setSelectedMeetingId] = useState<number | null>(null);
    const [proxyData, setProxyData] = useState<any[]>([]);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [meetingRes, agendaRes] = await Promise.all([
                    axiosInstance.get('/v1/meeting/all'),
                    axiosInstance.get('/v1/agenda/all'),
                ]);

                const meetingData = meetingRes.data.reduce((map: any, m: any) => {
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

        fetchData();
    }, []);

    useEffect(() => {
        if (!selectedMeetingId) return;

        const fetchDocuments = async () => {
            try {
                // 불통일 의결권 조회
                const splitVoteRes = await axiosInstance.get('/v1/split-vote', {
                    params: {meetingId: selectedMeetingId},
                });
                setSplitVoteData(splitVoteRes.data);

                // ✅ 전자 위임장 조회
                const proxyRes = await axiosInstance.get(`/v1/electronic-proxy/meeting/${selectedMeetingId}`);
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
                            <th>반려 사유</th>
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
                                        <button onClick={() => alert(`승인 예정: ID ${doc.id}`)}>✅ 승인</button>
                                        <button onClick={() => {
                                            const reason = prompt('반려 사유를 입력하세요');
                                            if (reason) alert(`반려 예정: ${reason}`);
                                        }}>❌ 반려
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
                            <th>첨부파일</th>
                            <th>상세보기</th>
                            <th></th>
                        </tr>
                        </thead>
                        <tbody>
                        {proxyData.length === 0 ? (
                            <tr>
                                <td colSpan={7}>전자 위임장 신청 내역이 없습니다.</td>
                            </tr>
                        ) : (
                            proxyData.map((doc: any) => (
                                <tr key={doc.id}>
                                    <td>{meetingMap[doc.meetingId] || '로딩중'}</td>
                                    <td>{dayjs(doc.submittedAt).format('YYYY-MM-DD')}</td>
                                    <td><span className="badge">{doc.status}</span></td>
                                    <td>
                                        {doc.fileUrl ? (
                                            <a href={doc.fileUrl} target="_blank" rel="noopener noreferrer">다운로드</a>
                                        ) : '없음'}
                                    </td>
                                    <td>상세보기</td>
                                    <td>
                                        <button onClick={() => alert(`승인 예정: ID ${doc.id}`)}>✅ 승인</button>
                                        <button onClick={() => {
                                            const reason = prompt('반려 사유를 입력하세요');
                                            if (reason) alert(`반려 예정: ${reason}`);
                                        }}>❌ 반려
                                        </button>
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
