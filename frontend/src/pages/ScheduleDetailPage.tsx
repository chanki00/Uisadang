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
            <p>{meeting?.companyName} • {new Date(meeting.datetime).toLocaleString()} • {meeting.location}</p>
            <p>{meeting.description}</p>

            <h3>안건 목록</h3>
            <ul>
                {agendas.map((a, i) => (
                    <li key={a.id}>
                        {i + 1}. {a.title} – {a.description}
                    </li>
                ))}
            </ul>
        </>
    );
}
