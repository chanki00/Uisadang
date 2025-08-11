// src/components/Schedule/ScheduleList.tsx
import { useEffect, useState } from 'react';
import axiosInstance from '../../hooks/axiosInstance';
import ScheduleItem from './ScheduleItem';

interface MeetingListItem {
  id: number;
  title: string;
  companyName?: string | null;
  datetime: string;
  location?: string | null;
  description?: string | null;
}

interface ScheduleListProps {
  status: 'ongoing' | 'upcoming' | 'ended';
  searchKeyword?: string;
  filterType?: 'company' | 'date';
}

const ScheduleList: React.FC<ScheduleListProps> = ({
  status,
  searchKeyword = '',
  filterType = 'company',
}) => {
  const [meetings, setMeetings] = useState<MeetingListItem[]>([]);

  useEffect(() => {
    axiosInstance
      .get<MeetingListItem[]>(`/v1/meeting/status/${status}`)
      .then((res) => {
        let data = [...res.data];

        // 🔎 검색(제목/회사명)
        const keyword = searchKeyword.trim().toLowerCase();
        if (keyword) {
          data = data.filter(
            (m) =>
              (m.title?.toLowerCase().includes(keyword) ?? false) ||
              (m.companyName?.toLowerCase().includes(keyword) ?? false)
          );
        }

        // ⏱ 정렬
        if (filterType === 'date') {
          data.sort(
            (a, b) =>
              new Date(a.datetime).getTime() - new Date(b.datetime).getTime()
          );
        } else {
          data.sort((a, b) =>
            (a.companyName ?? '').localeCompare(b.companyName ?? '')
          );
        }

        setMeetings(data);
      })
      .catch(console.error);
  }, [status, searchKeyword, filterType]);

  const statusText = {
    ongoing: '진행중인 주주총회',
    upcoming: '예정된 주주총회',
    ended: '끝난 주주총회',
  } as const;

  return (
    <div>
      <h2>{statusText[status]}</h2>
      {meetings.length > 0 ? (
        meetings.map((m) => (
          <ScheduleItem
            key={m.id}
            meetingId={m.id}                 
            title={m.title}
            datetime={m.datetime}
            companyName={m.companyName ?? ''}
            location={m.location ?? ''}
            description={m.description ?? ''}
          />
        ))
      ) : (
        <p>해당 상태의 주주총회가 없습니다.</p>
      )}
    </div>
  );
};

export default ScheduleList;
