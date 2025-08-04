import { useParams } from 'react-router-dom';
import { useMeetingDetail } from '../hooks/useMeetingDetail';
import { useAgendaList } from '../hooks/useAgendaList';

export default function ScheduleDetailPage() {
    const { generalMeetingId } = useParams<{ generalMeetingId: string }>();
    const meetingId = Number(generalMeetingId);

    const { data: meeting, loading: meetingLoading } = useMeetingDetail(meetingId);
    const { agendas, loading: agendaLoading } = useAgendaList(meetingId);

    if (meetingLoading || agendaLoading) return <div>로딩 중...</div>;

    return (
        <>
            <h2>{meeting?.title}</h2>

            <p>
                {meeting?.companyName} •{' '}
                {meeting?.datetime && new Date(meeting.datetime).toLocaleString('ko-KR')} •{' '}
                {meeting?.location}
            </p>

            <p>{meeting?.description}</p>

            <div className="meeting-details">
                <p><strong>진행 방식:</strong> {meeting?.isOffline ? '오프라인' : '온라인'}</p>
                <p><strong>공개 여부:</strong> {meeting?.isPublic ? '공개' : '비공개'}</p>
                <p><strong>총 발행 주식 수:</strong> {meeting?.totalStocks?.toLocaleString()}주</p>
                <p><strong>상태:</strong> {meeting?.status}</p>
                {/*<p><strong>호스트 ID:</strong> {meeting?.hostId}</p>*/}
                <p><strong>영상:</strong> {meeting?.videoUrl?? '아직 없음'}</p>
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
        </>
    );
}
