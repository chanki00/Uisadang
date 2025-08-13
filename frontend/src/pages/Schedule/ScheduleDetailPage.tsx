import { useParams } from 'react-router-dom';
import { useMeetingDetail } from '../../hooks/useMeetingDetail';
import { useAgendaList } from '../../hooks/useAgendaList';
import JoinButton from "./JoinButton";
import '../../styles/ScheduleDetailPage.css';
import VoteModal from "../../components/Openvidu/molecules/VoteModal";

import dayjs from 'dayjs';
import 'dayjs/locale/ko';
// import React from "react"; // 한국어
import React, { useMemo, useState } from 'react'; // ✅ useState 추가
dayjs.locale('ko');


// const formattedDate = dayjs(meeting?.datetime).format('YYYY년 M월 D일 dddd A h:mm');

export default function ScheduleDetailPage() {
    const { meetingId } = useParams<{ meetingId: string }>();
    const meetingIdNum = Number(meetingId);

    const { data: meeting, loading: meetingLoading } = useMeetingDetail(meetingIdNum);
    const { agendas, loading: agendaLoading } = useAgendaList(meetingIdNum);

    // ✅ 모달 on/off
    const [isVoteOpen, setIsVoteOpen] = useState(false);

    // ✅ 날짜/상태 분기
    const meetingTime = useMemo(() => (meeting?.datetime ? dayjs(meeting.datetime) : null), [meeting?.datetime]);
    const isToday = meetingTime ? meetingTime.isSame(dayjs(), 'day') : false;
    const isFuture = meetingTime ? meetingTime.isAfter(dayjs(), 'day') : false;
    // const isPast = meetingTime ? meetingTime.isBefore(dayjs(), 'day') : false; // 필요시 사용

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
                {/* ✅ 여기서 버튼 분기 처리 */}
                <div className="meeting-actions" style={{ display: 'flex', gap: 12 }}>
                    {isToday ? (
                        // ⭕ 일정 당일: 총회입장 버튼만
                        <JoinButton meetingIdNum={meetingIdNum} />
                    ) : (
                        // ❌ 일정 당일 아님: 투표(사전투표) 버튼
                        <button
                            className="btn btn-primary"
                            onClick={() => setIsVoteOpen(true)}
                            aria-label="사전투표 열기"
                        >
                            사전투표
                        </button>
                    )}

                    {/* 필요하면 예정 상태에서 회의장 입장 버튼도 보여주기 (요구사항에 '예정 > 회의장입장 > 사전투표' 문구가 있어서 옵션으로 둠) */}
                    {isFuture && (
                        <button
                            className="btn btn-secondary"
                            onClick={() => setIsVoteOpen(true)}
                            aria-label="예정 회의 사전투표 열기"
                            title="예정 회의는 사전투표만 가능합니다"
                        >
                            사전투표
                        </button>
                    )}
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
            </div>
            </div>

            {/* ✅ 클릭 시에만 모달 마운트 = 자동 팝업 방지 */}
            {isVoteOpen && (
                <VoteModal
                    isOpen={true}                     // 컴포넌트가 쓰는 prop 이름에 맞춰 조정 필요 시 here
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
