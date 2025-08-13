import { useParams } from 'react-router-dom';
import { useMeetingDetail } from '../../hooks/useMeetingDetail';
import { useAgendaList } from '../../hooks/useAgendaList';
import JoinButton from "./JoinButton";
import '../../styles/ScheduleDetailPage.css';

import dayjs from 'dayjs';
import 'dayjs/locale/ko';
import React from "react"; // 한국어

dayjs.locale('ko');


// const formattedDate = dayjs(meeting?.datetime).format('YYYY년 M월 D일 dddd A h:mm');

export default function ScheduleDetailPage() {
    const { meetingId } = useParams<{ meetingId: string }>();
    const meetingIdNum = Number(meetingId);

    const { data: meeting, loading: meetingLoading } = useMeetingDetail(meetingIdNum);
    const { agendas, loading: agendaLoading } = useAgendaList(meetingIdNum);

    if (meetingLoading || agendaLoading) return <div>로딩 중...</div>;
    const formattedDate = meeting?.datetime
        ? dayjs(meeting.datetime).format('YYYY년 M월 D일 dddd A h시')
        : '';

    return (
        <>
            <div className="meeting-container">
                <div className="meeting-header">
            <h2>{meeting?.title}</h2>

            <p>
                <p><strong>회사명:</strong> {meeting?.companyName} {' '}</p>
                 <p className="schedule-time"><strong> 개최일: </strong>{formattedDate}</p>
                <p><strong>개최 장소:</strong> {meeting?.location} </p>
            </p>
                </div>
                <div className="meeting-actions">

                </div>
                <div className="meeting-description">
            <p>{meeting?.description}</p>
                </div>
            <div className="meeting-details">
                <p><strong>진행 방식:</strong> {meeting?.isOffline ? '오프라인' : '온라인'}</p>
                <p><strong>공개 여부:</strong> {meeting?.isPublic ? '공개' : '비공개'}</p>
                <p><strong>총 발행 주식 수:</strong> {meeting?.totalStocks?.toLocaleString()}주</p>
                <p><strong>상태:</strong> {meeting?.status}</p>
                {/*<p><strong>호스트 ID:</strong> {meeting?.hostId}</p>*/}
                <p><strong>영상:</strong> {meeting?.videoUrl?? '아직 없음'}</p>

            </div>
                <div>
                <JoinButton meetingIdNum={meetingIdNum} />
                </div>

            <h3>안건 목록   </h3>
            <div className="agenda-container">
                {agendas.map((agenda, index) => (
                    <div key={agenda.id} className="agenda-card">
                        <div className="agenda-number">{index + 1}</div>
                        <div className="agenda-content">
                            <h4 className="agenda-title">{agenda.title}</h4>
                            <p className="agenda-description">{agenda.description}</p>
                            <p className="agenda-type">유형: {agenda.type}</p>
                        </div>
                    </div>
                ))}
            </div>fir
            </div>
        </>
    );
}
