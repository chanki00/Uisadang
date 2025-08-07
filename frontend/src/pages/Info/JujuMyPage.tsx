import React, { useEffect, useState } from 'react';
import '../../styles/MyPage.css';
import { useAuth } from '../../contexts/AuthContext';
import axiosInstance from '../../hooks/axiosInstance';

const JujuMyPage: React.FC = () => {
    const { user, logout } = useAuth();
    const [selectedType, setSelectedType] = useState<'불통일' | '전자' | '의안' | '질의' | '공증'>('불통일');

    const [splitVoteList, setSplitVoteList] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [isError, setIsError] = useState(false);

    // 🔹 불통일 의결권 신청 내역 불러오기
    useEffect(() => {
        const fetchSplitVoteList = async () => {
            setIsLoading(true);
            setIsError(false);
            try {
                const res = await axiosInstance.get('/v1/split-vote-file/me');
                setSplitVoteList(res.data);
            } catch (err) {
                console.error('불통일 의결권 불러오기 실패:', err);
                setIsError(true);
            } finally {
                setIsLoading(false);
            }
        };

        if (user) fetchSplitVoteList();
    }, [user]);

    return (
        <div className="mypage-container">
            <div>
                <h2>마이페이지</h2>
                <p>주주정보 및 총회참여 내역을 관리하세요</p>
            </div>

            {/* 유저 정보 섹션 */}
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

            {/* 총회 참여 이력 섹션 */}
            <section className="meeting-history">
                <h3>총회 참여 이력</h3>
                <table className="meeting-table">
                    <thead>
                    <tr>
                        <th>총회명</th>
                        <th>일시</th>
                        <th>다시보기</th>
                    </tr>
                    </thead>
                    <tbody>
                    <tr>
                        <td>2025년 정기주주총회</td>
                        <td>2025.03.15 14:00</td>
                        <td className="watch-button">▶️</td>
                    </tr>
                    <tr>
                        <td>2024년 임시주주총회</td>
                        <td>2024.11.20 10:00</td>
                        <td className="watch-button">▶️</td>
                    </tr>
                    </tbody>
                </table>
            </section>

            {/* 신청 내역 섹션 */}
            <section className="application-history">
                <h3>신청내역</h3>

                {/* 탭 선택 */}
                <div className="application-type-tabs">
                    {['불통일', '전자', '의안', '질의', '공증'].map((type) => (
                        <span
                            key={type}
                            className={`type-tab ${selectedType === type ? 'active' : ''}`}
                            onClick={() => setSelectedType(type as any)}
                        >
                            {type === '불통일' ? '불통일'
                                : type === '전자' ? '전자 위임장'
                                    : type === '의안' ? '의안제출서'
                                        : type === '질의' ? '사전질의서'
                                            : '공증위임장'}
                        </span>
                    ))}
                </div>

                {/* 불통일 의결권 신청 내역 */}
                {selectedType === '불통일' && (
                    <table className="application-table">
                        <thead>
                        <tr>
                            <th>주주번호</th>
                            <th>신청일</th>
                            <th>보유 주식 수</th>
                            <th>승인여부</th>
                            <th>반려 사유</th>
                        </tr>
                        </thead>
                        <tbody>
                        {isLoading ? (
                            <tr><td colSpan={5}>불러오는 중...</td></tr>
                        ) : isError ? (
                            <tr><td colSpan={5}>에러가 발생했습니다.</td></tr>
                        ) : splitVoteList.length > 0 ? (
                            splitVoteList.map((item: any) => (
                                <tr key={item.id}>
                                    <td>{item.jujuNum}</td>
                                    <td>{new Date(item.requestedAt).toLocaleDateString()}</td>
                                    <td>{item.stocks.toLocaleString()}주</td>
                                    <td>
                                            <span className="badge">
                                                {item.status === '승인'
                                                    ? '✅ 승인'
                                                    : item.status === '대기'
                                                        ? '⏳ 대기'
                                                        : '❌ 반려'}
                                            </span>
                                    </td>
                                    <td>{item.rejectionReason || '-'}</td>
                                </tr>
                            ))
                        ) : (
                            <tr><td colSpan={5}>신청 내역이 없습니다.</td></tr>
                        )}
                        </tbody>
                    </table>
                )}

                {/* 다른 탭은 향후 확장 */}
                {selectedType !== '불통일' && (
                    <p style={{ marginTop: '2rem' }}>⚙️ 해당 기능은 현재 준비 중입니다.</p>
                )}
            </section>
        </div>
    );
};

export default JujuMyPage;
