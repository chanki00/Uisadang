// src/pages/Schedule/ScheduleDetailPage.tsx
import { useParams } from 'react-router-dom';
import { useMeetingDetail } from '../../hooks/useMeetingDetail';
import { useAgendaList } from '../../hooks/useAgendaList';
import VoteModal from '../../components/Openvidu/molecules/VoteModal';
import JoinButton from './JoinButton';
import '../../styles/ScheduleDetailPage.css';

import dayjs from 'dayjs';
import 'dayjs/locale/ko';
import React, { useMemo, useState } from 'react';

dayjs.locale('ko');

export default function ScheduleDetailPage() {
    const { meetingId } = useParams<{ meetingId: string }>();
    const meetingIdNum = Number(meetingId);

    const { data: meeting, loading: meetingLoading } = useMeetingDetail(meetingIdNum);
    const { agendas = [], loading: agendaLoading } = useAgendaList(meetingIdNum);

    // 사전투표 모달 on/off
    const [isVoteOpen, setIsVoteOpen] = useState(false);

    const meetingTime = useMemo(
        () => (meeting?.datetime ? dayjs(meeting.datetime) : null),
        [meeting?.datetime]
    );

    const daysToMeeting = useMemo(
        () => (meetingTime ? meetingTime.startOf('day').diff(dayjs().startOf('day'), 'day') : null),
        [meetingTime]
    );

    // 필요 시 사용: D-10 ~ D-1 구간만 사전투표 허용
    // const isVoteWindow =
    //   daysToMeeting !== null && daysToMeeting >= 1 && daysToMeeting <= 10;

    if (meetingLoading || agendaLoading) return <div>로딩 중...</div>;

    const formattedDate = meeting?.datetime
        ? dayjs(meeting.datetime).format('YYYY년 M월 D일 dddd A h시')
        : '-';

    return (
        <div className="meeting-container">
            {/* 상단 헤더 카드 */}
            <div className="card header-card">
                <div className="header-left">
                    <h2 className="title">{meeting?.title ?? '-'}</h2>
                    <p className="subtitle">{meeting?.companyName ?? '-'}</p>
                    <p className="meta">
                        <span className="badge">{meeting?.isOffline ? '오프라인' : '온라인'}</span>
                        <span className="dot">•</span>
                        <span>{formattedDate}</span>
                    </p>
                </div>
                <div className="header-right" style={{ display: 'flex', gap: 12 }}>
                    {/* 필요 시 isVoteWindow로 분기 */}
                    <button
                        className="btn btn-primary"
                        onClick={() => setIsVoteOpen(true)}
                        aria-label="사전투표 열기"
                    >
                        사전투표
                    </button>
                    <JoinButton meetingIdNum={meetingIdNum} />
                </div>
            </div>

            {/* 메인 그리드: 좌(상세 정보 카드), 우(안건 목록 카드) */}
            <div className="grid-2">
                {/* 상세 정보 카드 */}
                <section className="card">
                    <h3 className="card-title">상세 정보</h3>

                    {/* 기본 정보 표 */}
                    <div className="basic-info">
                        <table className="info-table">
                            <colgroup>
                                <col style={{ width: '28%' }} />
                                <col style={{ width: '72%' }} />
                            </colgroup>
                            <tbody>
                            <tr>
                                <th scope="row">회사명</th>
                                <td className="value">{meeting?.companyName ?? '-'}</td>
                            </tr>
                            <tr>
                                <th scope="row">개최일</th>
                                <td className="value">{formattedDate}</td>
                            </tr>
                            <tr>
                                <th scope="row">개최 장소</th>
                                <td className="value">{meeting?.location ?? '-'}</td>
                            </tr>
                            <tr>
                                <th scope="row">내용</th>
                                <td className="value preline">{meeting?.description ?? '-'}</td>
                            </tr>
                            </tbody>
                        </table>
                    </div>

                    {/* 추가 정보 표 */}
                    <div className="basic-info mt-16">
                        <table className="info-table">
                            <colgroup>
                                <col style={{ width: '28%' }} />
                                <col style={{ width: '72%' }} />
                            </colgroup>
                            <tbody>
                            <tr>
                                <th scope="row">공개 여부</th>
                                <td className="value">{meeting?.isPublic ? '공개' : '비공개'}</td>
                            </tr>
                            <tr>
                                <th scope="row">총 발행 주식 수</th>
                                <td className="value">
                                    {typeof meeting?.totalStocks === 'number'
                                        ? `${meeting.totalStocks.toLocaleString()}주`
                                        : '-'}
                                </td>
                            </tr>
                            <tr>
                                <th scope="row">상태</th>
                                <td className="value">{meeting?.status ?? '-'}</td>
                            </tr>
                            <tr>
                                <th scope="row">영상</th>
                                <td className="value">
                                    {meeting?.videoUrl ? (
                                        <a href={meeting.videoUrl} target="_blank" rel="noreferrer">
                                            {meeting.videoUrl}
                                        </a>
                                    ) : (
                                        '아직 없음'
                                    )}
                                </td>
                            </tr>
                            </tbody>
                        </table>
                    </div>
                </section>

                {/* 안건 목록 카드 */}
                <section className="card">
                    <h3 className="card-title">안건 목록</h3>

                    {agendas.length === 0 ? (
                        <div className="agenda-empty">등록된 안건이 없습니다.</div>
                    ) : (
                        <div className="agenda-list">
                            {agendas.map((agenda, index) => (
                                <div key={agenda.id ?? `${agenda.title}-${index}`} className="agenda-item">
                                    <div className="agenda-number">{index + 1}</div>
                                    <div className="agenda-content">
                                        <h4 className="agenda-title">{agenda.title}</h4>
                                        <p className="agenda-description">{agenda.description}</p>
                                        <p className="agenda-type">유형: {agenda.type}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </section>
            </div>

            {/* 투표 모달: 클릭시에만 마운트 */}
            {isVoteOpen && (
                <VoteModal
                    isOpen={true}
                    onClose={() => setIsVoteOpen(false)}
                    meetingId={meetingIdNum}
                    agendas={agendas}
                    meetingTitle={meeting?.title}
                    meetingDate={meeting?.datetime}
                />
            )}
        </div>
    );
}
