import React, {useState} from 'react';
import { useSplitVoteList } from '../hooks/useSplitVoteList';

import '../styles/MyPage.css';

const JujuMyPage: React.FC = () => {
    const [selectedType, setSelectedType] = useState<'불통일' | '전자'>('불통일');
    // const { data, isLoading, isError } = useSplitVoteList();
    const { data, isLoading, isError, status } = useSplitVoteList();

    console.log('🔍 useSplitVoteList status:', status);
    console.log('📦 data:', data);
    console.log('❌ isError:', isError);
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
                    <h2>김주주</h2>
                    <p>가입일자 : 2025-07-25</p>
                </div>

                <div className="user-form">
                    <div className="form-group">
                        <label>이름</label>
                        <input type="text" value="김주주" readOnly/>
                    </div>
                    <div className="form-group">
                        <label>이메일</label>
                        <input type="text" value="kim.shareholder@email.com" readOnly/>
                    </div>
                </div>

                <div className="form-buttons">
                    <button className="edit-button">회원정보 수정</button>
                    <button className="logout-button">로그아웃</button>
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

            {/* 신청내역 섹션 */}
            <section className="application-history">
                <h3>신청내역</h3>

                {/* 탭 선택 */}
                <div className="application-type-tabs">
                    <span className={`type-tab ${selectedType === '불통일' ? 'active' : ''}`}
                          onClick={() => setSelectedType('불통일')}>
                        불통일
                    </span>
                    <span className={`type-tab ${selectedType === '전자' ? 'active' : ''}`}
                        onClick={() => setSelectedType('전자')}>
                        전자 위임장
                    </span>
                    <span className={`type-tab ${selectedType === '의안' ? 'active' : ''}`}
                          onClick={() => setSelectedType('의안')}>
                        의안제출서
                    </span>
                    <span className={`type-tab ${selectedType === '질의' ? 'active' : ''}`}
                          onClick={() => setSelectedType('질의')}>
                        사전질의서
                    </span>
                    <span className={`type-tab ${selectedType === '공증' ? 'active' : ''}`}
                          onClick={() => setSelectedType('공증')}>
                        공증위임장
                    </span>
                </div>

                {selectedType === '불통일' && (
                    <table className="application-table">
                        <thead>
                        <tr>
                            <th>안건 ID</th>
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
                            <tr><td colSpan={5}>에러가 발생했습니다</td></tr>
                        ) : splitvoteList && splitvoteList.length > 0 ? (
                            splitvoteList.map((item) => (
                                <tr key={item.id}>
                                    <td>{item.agendaId}</td>
                                    <td>{new Date(item.requestedAt).toLocaleString('ko-KR')}</td>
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
                {/* 전자 위임장 승인 테이블 */}
                {selectedType === '전자' && (
                    <table className="application-table">
                        <thead>
                        <tr>
                            <th>총회명</th>
                            <th>안건명</th>
                            <th>대리인</th>
                            <th>제출일</th>
                            <th>상태</th>
                            <th>첨부파일</th>
                        </tr>
                        </thead>
                        <tbody>
                        <tr>
                            <td>제45기 정기주주총회</td>
                            <td>제1호 의안: 재무제표 승인</td>
                            <td>이대리</td>
                            <td>2025-01-15</td>
                            <td><span className="badge">✅ 승인</span></td>
                            <td><span className="action-icon">💾</span></td>
                        </tr>
                        <tr>
                            <td>2025년 임시주주총회</td>
                            <td>제2호 의안: 이사 선임</td>
                            <td>박대리</td>
                            <td>2025-01-10</td>
                            <td><span className="badge">⏳ 검토중</span></td>
                            <td><span className="action-icon">💾</span></td>
                        </tr>
                        </tbody>
                    </table>
                )}

                {/* 의안제출서 승인 테이블 */}
                {selectedType === '의안' && (
                    <table className="application-table">
                        <thead>
                        <tr>
                            <th>총회명</th>
                            <th>안건명</th>
                            <th>신청인</th>
                            <th>제출일</th>
                            <th>상태</th>
                            <th>첨부파일</th>
                        </tr>
                        </thead>
                        <tbody>
                        <tr>
                            <td>제45기 정기주주총회</td>
                            <td>제1호 의안: 재무제표 승인</td>
                            <td>이대리</td>
                            <td>2025-01-15</td>
                            <td><span className="badge">✅ 승인</span></td>
                            <td><span className="action-icon">💾</span></td>
                        </tr>
                        <tr>
                            <td>2025년 임시주주총회</td>
                            <td>제2호 의안: 이사 선임</td>
                            <td>박대리</td>
                            <td>2025-01-10</td>
                            <td><span className="badge">⏳ 검토중</span></td>
                            <td><span className="action-icon">💾</span></td>
                        </tr>
                        </tbody>
                    </table>
                )}

            {/* 사전 질의서 승인 테이블 */}
            {selectedType === '질의' && (
                <table className="application-table">
                    <thead>
                    <tr>
                        <th>총회명</th>
                        <th>안건명</th>
                        <th>대리인</th>
                        <th>제출일</th>
                        <th>상태</th>
                        <th>첨부파일</th>
                    </tr>
                    </thead>
                    <tbody>
                    <tr>
                        <td>제45기 정기주주총회</td>
                        <td>제1호 의안: 재무제표 승인</td>
                        <td>이대리</td>
                        <td>2025-01-15</td>
                        <td><span className="badge">✅ 승인</span></td>
                        <td><span className="action-icon">💾</span></td>
                    </tr>
                    <tr>
                        <td>2025년 임시주주총회</td>
                        <td>제2호 의안: 이사 선임</td>
                        <td>박대리</td>
                        <td>2025-01-10</td>
                        <td><span className="badge">⏳ 검토중</span></td>
                        <td><span className="action-icon">💾</span></td>
                    </tr>
                    </tbody>
                </table>
            )}
            {/* 공증 위임장 승인 테이블 */}
            {selectedType === '공증' && (
                <table className="application-table">
                    <thead>
                    <tr>
                        <th>총회명</th>
                        <th>안건명</th>
                        <th>대리인</th>
                        <th>제출일</th>
                        <th>상태</th>
                        <th>첨부파일</th>
                    </tr>
                    </thead>
                    <tbody>
                    <tr>
                        <td>제45기 정기주주총회</td>
                        <td>제1호 의안: 재무제표 승인</td>
                        <td>이대리</td>
                        <td>2025-01-15</td>
                        <td><span className="badge">✅ 승인</span></td>
                        <td><span className="action-icon">💾</span></td>
                    </tr>
                    <tr>
                        <td>2025년 임시주주총회</td>
                        <td>제2호 의안: 이사 선임</td>
                        <td>박대리</td>
                        <td>2025-01-10</td>
                        <td><span className="badge">⏳ 검토중</span></td>
                        <td><span className="action-icon">💾</span></td>
                    </tr>
                    </tbody>
                </table>
            )}
            </section>
        </div>
    );
};

export default JujuMyPage;
