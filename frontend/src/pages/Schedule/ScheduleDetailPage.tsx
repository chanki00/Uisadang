// src/pages/Schedule/ScheduleDetailPage.tsx
import {useParams} from 'react-router-dom';
import {useMeetingDetail} from '../../hooks/useMeetingDetail';
import {useAgendaList} from '../../hooks/useAgendaList';
import JoinButton from './JoinButton';
import '../../styles/ScheduleDetailPage.css';

import dayjs from 'dayjs';
import 'dayjs/locale/ko';
import React from 'react';

dayjs.locale('ko');

export default function ScheduleDetailPage() {
    const {meetingId} = useParams<{ meetingId: string }>();
    const meetingIdNum = Number(meetingId);

    const {data: meeting, loading: meetingLoading} = useMeetingDetail(meetingIdNum);
    const {agendas = [], loading: agendaLoading} = useAgendaList(meetingIdNum);

    if (meetingLoading || agendaLoading) return <div>로딩 중...</div>;

    const formattedDate = meeting?.datetime
        ? dayjs(meeting.datetime).format('YYYY년 M월 D일 dddd A h시')
        : '-';

    return (
        <>
            <div className="meeting-container">
                {/* 헤더 */}
                <div className="meeting-header">
                    <h2>{meeting?.title ?? '-'}</h2>
                </div>

                {/* 기본 정보 표 */}
                <div className="basic-info">
                    <table className="info-table">
                        <colgroup>
                            <col style={{width: '20%'}}/>
                            <col style={{width: '80%'}}/>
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
                            <col style={{width: '20%'}}/>
                            <col style={{width: '80%'}}/>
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


                {/* 참가 버튼 */}
                <div className="meeting-actions">
                    <JoinButton meetingIdNum={meetingIdNum}/>
                </div>
            </div>

            <div className="meeting-container">
                {/* 안건 목록 */}
                <h3>안건 목록</h3>
                <div className="agenda-container">
                    {agendas.length === 0 ? (
                        <div className="agenda-empty">등록된 안건이 없습니다.</div>
                    ) : (
                        agendas.map((agenda, index) => (
                            <div key={agenda.id ?? `${agenda.title}-${index}`} className="agenda-card">
                                <div className="agenda-number">{index + 1}</div>
                                <div className="agenda-content">
                                    <h4 className="agenda-title">{agenda.title}</h4>
                                    <p className="agenda-description">{agenda.description}</p>
                                    <p className="agenda-type">유형: {agenda.type}</p>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>
        </>
    );
}
