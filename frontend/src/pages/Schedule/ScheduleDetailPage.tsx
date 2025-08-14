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

    const [isVoteOpen, setIsVoteOpen] = useState(false);

    const meetingTime = useMemo(
        () => (meeting?.datetime ? dayjs(meeting.datetime) : null),
        [meeting?.datetime]
    );

    // const daysToMeeting = useMemo(
    //   () => (meetingTime ? meetingTime.startOf('day').diff(dayjs().startOf('day'), 'day') : null),
    //   [meetingTime]
    // );

    if (meetingLoading || agendaLoading) return <div>로딩 중...</div>;

    const formattedDate = meeting?.datetime
        ? dayjs(meeting.datetime).format('YYYY년 M월 D일 dddd A h시')
        : '-';

    return (
        <>
            {/* 상단: 상세 정보 + 버튼 영역 */}
            <div className="meeting-container">
                <div className="meeting-header">
                    <h2>{meeting?.title ?? '-'}</h2>
                </div>

                {/* 기본 정보 표 */}
                <div className="basic-info">
                    <table className="info-table">
                        <colgroup>
                            <col style={{ width: '20%' }} />
                            <col style={{ width: '80%' }} />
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

                {/* 상세 정보 표 */}
                <div className="basic-info">
                    <table className="info-table">
                        <colgroup>
                            <col style={{ width: '20%' }} />
                            <col style={{ width: '80%' }} />
                        </colgroup>
                        <tbody>
                        <tr>
                            <th scope="row">진행 방식</th>
                            <td className="value">{meeting?.isOffline ? '오프라인' : '온라인'}</td>
                        </tr>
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

                {/* 버튼 줄: 좌측 작은 사전투표 + 우측 전체폭 입장 버튼 */}
                <div className="meeting-actions">
                    <button className="btn-vote" onClick={() => setIsVoteOpen(true)}>
                        사전투표
                    </button>
                    <JoinButton meetingIdNum={meetingIdNum} />
                </div>
            </div>

            {/* 하단: 안건 아코디언 */}
            <div className="meeting-container">
                <h3 className="Schedule-header">안건 목록</h3>

                <div className="agenda-accordion">
                    {agendas.length === 0 ? (
                        <div className="agenda-empty">등록된 안건이 없습니다.</div>
                    ) : (
                        agendas.map((agenda, index) => (
                            <details
                                key={agenda.id ?? `${agenda.title}-${index}`}
                                className="agenda-acc"
                            >
                                <summary className="agenda-acc-toggle">
                                    <span className="agenda-acc-number">{index + 1}</span>
                                    <span className="agenda-acc-title">{agenda.title}</span>
                                    <span className="agenda-acc-chevron" aria-hidden="true" />
                                </summary>

                                <div className="agenda-acc-panel">
                                    <table className="agenda-table">
                                        <tbody>
                                        <tr>
                                            <th scope="row">안건 내용</th>
                                            <td className="value preline">{agenda.description}</td>
                                        </tr>
                                        <tr>
                                            <th scope="row">유형</th>
                                            <td className="value">{agenda.type}</td>
                                        </tr>
                                        </tbody>
                                    </table>
                                </div>
                            </details>
                        ))
                    )}
                </div>
            </div>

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
        </>
    );
}
