import { useEffect, useState } from 'react';
import axiosInstance from '../../hooks/axiosInstance';
import ScheduleItem from './ScheduleItem';

interface ScheduleListProps {
    status: 'ongoing' | 'upcoming' | 'ended';
    searchKeyword?: string;
    filterType?: 'company' | 'date';
}

const ScheduleList: React.FC<ScheduleListProps> = ({ status, searchKeyword = '', filterType = 'company' }) => {
    const [meetings, setMeetings] = useState<any[]>([]);

    useEffect(() => {
        axiosInstance
            .get(`/v1/meeting/status/${status}`)
            .then((res) => {
                let data = res.data;

                // 검색 필터링
                if (searchKeyword.trim()) {
                    const lowerKeyword = searchKeyword.toLowerCase();
                    data = data.filter((m: any) => 
                        m.name.toLowerCase().includes(lowerKeyword) ||
                        m.companyName?.toLowerCase().includes(lowerKeyword)
                    );
                }

                // 정렬 필터
                if (filterType === 'date') {
                    data.sort((a: any, b: any) => new Date(a.date).getTime() - new Date(b.date).getTime());
                } else {
                    data.sort((a: any, b: any) => a.companyName.localeCompare(b.companyName));
                }

                setMeetings(data);
            })
            .catch((err) => {
                console.error(err);
            });
    }, [status, searchKeyword, filterType]);

    const statusText = {
        ongoing: '진행중인 주주총회',
        upcoming: '예정된 주주총회',
        ended: '끝난 주주총회'
    };

    return (
        <div>
            <h2>{statusText[status]}</h2>
            {meetings.length > 0 ? (
                meetings.map((m) => (
                    <ScheduleItem key={m.id} {...m} />
                ))
            ) : (
                <p>해당 상태의 주주총회가 없습니다.</p>
            )}
        </div>
    );
};

export default ScheduleList;
