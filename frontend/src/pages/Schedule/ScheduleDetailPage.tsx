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
    // ✅ 지금 시각
    const now = dayjs();

    // ✅ 백엔드가 사전투표 기간을 내려주는 경우 우선 사용
    const apiStart = meeting?.preVoteStart ? dayjs(meeting.preVoteStart) : null;
    const apiEnd   = meeting?.preVoteEnd   ? dayjs(meeting.preVoteEnd)   : null;

// ✅ 없으면 관례 기본값: 주총 10일 전 09:00 ~ 주총 전날 17:00
    const fallbackStart = meetingTime
        ? meetingTime.startOf('day').subtract(10, 'day').hour(9).minute(0).second(0)
        : null;
    const fallbackEnd = meetingTime
        ? meetingTime.startOf('day').subtract(1, 'day').hour(17).minute(0).second(0)
        : null;

    const preVoteStart = apiStart ?? fallbackStart;
    const preVoteEnd   = apiEnd   ?? fallbackEnd;

// ✅ 법적 종료 상한: '주총 전날 23:59:59' 보다 늦지 않게 캡
    const legalEndCap = meetingTime
        ? meetingTime.startOf('day').subtract(1, 'day').endOf('day')
        : null;

    const effectiveEnd = preVoteEnd && legalEndCap
        ? dayjs.min(preVoteEnd, legalEndCap)
        : preVoteEnd;

// ✅ 버튼 분기에서 쓸 플래그
    const isMeetingDay = !!meetingTime && meetingTime.isSame(now, 'day'); // 당일
    const inPreVote =
        !!preVoteStart &&
        !!effectiveEnd &&
        now.isAfter(preVoteStart) &&
        now.isBefore(effectiveEnd.add(1, 'second')); // 경계 포함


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
                {/* 버튼 노출 규칙 */}
                <div className="meeting-actions" style={{ display: 'flex', gap: 12 }}>
                    {isMeetingDay && (
                        <JoinButton meetingIdNum={meetingIdNum} />
                    )}

                    {inPreVote && !isMeetingDay && (
                        <button
                            className="btn btn-primary"
                            onClick={() => setIsVoteOpen(true)}
                            aria-label="사전투표 열기"
                        >
                            사전투표
                        </button>
                    )}
                    {/* 그 외 케이스: 아무 버튼도 렌더하지 않음 */}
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
