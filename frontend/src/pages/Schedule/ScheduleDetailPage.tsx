import { useParams, useNavigate } from 'react-router-dom';
import { useMeetingDetail } from '../../hooks/useMeetingDetail';
import { useAgendaList } from '../../hooks/useAgendaList';
import '../../styles/ScheduleDetailPage.css';
import VoteModal from "../../components/Openvidu/molecules/VoteModal";
import JoinButton from "./JoinButton";

import dayjs from 'dayjs';
import 'dayjs/locale/ko';

import React, { useMemo, useState } from 'react'; // ✅ useState 추가
dayjs.locale('ko');

export default function ScheduleDetailPage() {
  const { meetingId } = useParams<{ meetingId: string }>();
  const meetingIdNum = Number(meetingId);
  const nav = useNavigate();

  const { data: meeting, loading: meetingLoading } = useMeetingDetail(meetingIdNum);
  const { agendas, loading: agendaLoading } = useAgendaList(meetingIdNum);



    // ✅ 모달 on/off
  const [isVoteOpen, setIsVoteOpen] = useState(false);

  const meetingTime = useMemo(
        () => (meeting?.datetime ? dayjs(meeting.datetime) : null),
        [meeting?.datetime]
    );

  const daysToMeeting = useMemo(
        () => (meetingTime ? meetingTime.startOf('day').diff(dayjs().startOf('day'), 'day') : null),
        [meetingTime]
    );

// // D-1 ~ D-10(포함)만 사전투표
//     const isVoteWindow =
//         daysToMeeting !== null && daysToMeeting >= 1 && daysToMeeting <= 10;

    if (meetingLoading || agendaLoading) return <div>로딩 중...</div>;
    
    const formattedDate = meeting?.datetime
        ? dayjs(meeting.datetime).format('YYYY년 M월 D일 dddd A h시')
        : '';

  // ✅ 회의장 입장 버튼 클릭 시 인증 페이지로 이동 (인코딩 X)
  const goVerify = () => {
    const redirect = `/meeting/room/${meetingIdNum}`;
    nav(`/verifyIdentity?meetingId=${meetingIdNum}&redirect=${redirect}`);
  };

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
          <button
            onClick={goVerify}
            className="join-btn"
            style={{
              padding: '10px 16px',
              borderRadius: 10,
              border: 'none',
              background: '#111827',
              color: '#fff',
              fontWeight: 700,
              cursor: 'pointer'
            }}
          >
            회의장 입장
          </button>
        </div>

        <div className="meeting-description">
          <p>{meeting?.description}</p>
        </div>

        <div className="meeting-details">
          <p><strong>진행 방식:</strong> {meeting?.isOffline ? '오프라인' : '온라인'}</p>
          <p><strong>공개 여부:</strong> {meeting?.isPublic ? '공개' : '비공개'}</p>
          <p><strong>총 발행 주식 수:</strong> {meeting?.totalStocks?.toLocaleString()}주</p>
          <p><strong>상태:</strong> {meeting?.status}</p>
          <p><strong>영상:</strong> {meeting?.videoUrl ?? '아직 없음'}</p>
        </div>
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

                {/* ✅ 여기서 버튼 분기 처리 (이 블록으로 통째로 교체) */}
                <div className="meeting-actions" style={{ display: 'flex', gap: 12 }}>
                    {/*{isVoteWindow ? (*/}
                    {/*    // D-10 ~ D-1: 사전투표만*/}
                        <button
                            className="btn btn-primary"
                            onClick={() => setIsVoteOpen(true)}
                            aria-label="사전투표 열기"
                        >
                            사전투표
                        </button>
                    {/*) : (*/}
                    {/*    // 그 외 모든 기간: 회의장 입장만*/}
                        <JoinButton meetingIdNum={meetingIdNum} />
                    {/*)}*/}
                </div>

        <h3>안건 목록</h3>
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
