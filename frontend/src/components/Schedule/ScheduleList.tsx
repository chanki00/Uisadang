import React from 'react';
import ScheduleItem from './ScheduleItem';
import { useUpcomingMeetings } from '../../hooks/useUpcomingMeetings'; // 이미 만든 훅 사용

const ScheduleList: React.FC = () => {
    const { meetings, loading, error } = useUpcomingMeetings();

    if (loading) return <div>불러오는 중...</div>;
    if (error) return <div>{error}</div>;
    if (!meetings.length) return <div>총회 일정이 없습니다.</div>;

    return (
        <div className="w-full flex flex-col gap-4">
            {meetings.map((item) => (
                <ScheduleItem key={item.meetingId} {...item} />
            ))}
        </div>
    );
};

export default ScheduleList;
