import React, {useState} from 'react';
import '../../styles/MyPage.css';
import {useAuth} from '../../contexts/AuthContext';
import dayjs from 'dayjs';

const AdminMypage: React.FC = () => {
    const [selectedType, setSelectedType] = useState<'불통일' | '전자'>('불통일');

    const {user, logout} = useAuth();

    return (
        <div className="mypage-container">
            <div>
                <h2>마이페이지</h2>
                <p>주주정보 및 총회참여 내역을 관리하세요</p>
            </div>

            {/* 유저 정보 섹션 */}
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

            {/* 신청내역 섹션 - 관리자용 */}
            <section className="application-history">
                <h3>신청내역 (관리자)</h3>

                <div className="application-type-tabs">
                    <span
                        className={`type-tab ${selectedType === '불통일' ? 'active' : ''}`}
                        onClick={() => setSelectedType('불통일')}
                    >
                        불통일 의결 신청 관리
                    </span>
                    <span
                        className={`type-tab ${selectedType === '전자' ? 'active' : ''}`}
                        onClick={() => setSelectedType('전자')}
                    >
                        전자 위임장 승인 관리
                    </span>
                </div>

                {/* 불통일 의결 신청 테이블 */}
                {selectedType === '불통일' && (
                    <table className="application-table">
                        <thead>
                        <tr>
                            <th>주주명</th>
                            <th>안건명</th>
                            <th>신청일</th>
                            <th>승인여부</th>
                            <th>반려 사유</th>
                            <th>액션</th>
                        </tr>
                        </thead>
                        <tbody>
                        <tr>
                            <td>{user?.name}</td>
                            <td>사외이사 선임</td>
                            <td>2025-01-15 14:30</td>
                            <td><span className="badge">⏳ 대기</span></td>
                            <td>-</td>
                            <td>
                                <button onClick={() => alert('승인 처리 예정')}>✅ 승인</button>
                                <button onClick={() => {
                                    const reason = prompt('반려 사유를 입력하세요');
                                    if (reason) alert(`반려 처리 예정: ${reason}`);
                                }}>❌ 반려
                                </button>
                            </td>
                        </tr>
                        </tbody>
                    </table>
                )}

                {/* 전자 위임장 신청 테이블 */}
                {selectedType === '전자' && (
                    <table className="application-table">
                        <thead>
                        <tr>
                            <th>주주명</th>
                            <th>총회명</th>
                            <th>안건명</th>
                            <th>제출일</th>
                            <th>상태</th>
                            <th>첨부파일</th>
                            <th>액션</th>
                        </tr>
                        </thead>
                        <tbody>
                        <tr>
                            <td>{user?.name}</td>
                            <td>제45기 정기주주총회</td>
                            <td>재무제표 승인</td>
                            <td>2025-01-15</td>
                            <td><span className="badge">⏳ 대기</span></td>
                            <td><span className="action-icon">💾</span></td>
                            <td>
                                <button onClick={() => alert('위임장 승인')}>✅ 승인</button>
                                <button onClick={() => {
                                    const reason = prompt('반려 사유를 입력하세요');
                                    if (reason) alert(`반려 처리 예정: ${reason}`);
                                }}>❌ 반려
                                </button>
                            </td>
                        </tr>
                        </tbody>
                    </table>
                )}
            </section>
        </div>
    );
};

export default AdminMypage;
