import React, { useState } from 'react';
import '../../styles/ScheduleItem.css';
import dayjs from 'dayjs';
import 'dayjs/locale/ko';
import { Meeting } from '../../types/Meeting';
import { useNavigate } from 'react-router-dom';

dayjs.locale('ko');

// ✅ 리스트용으로 필요한 필드만 받도록 타입 좁히기
type ScheduleItemProps = Pick<
    Meeting,
    'meetingId' | 'title' | 'datetime' | 'companyName' | 'location' | 'description'
>;

const ScheduleItem: React.FC<ScheduleItemProps> = ({
    meetingId,
    title,
    datetime,
    companyName,
    location,
    description,
}) => {
    const navigate = useNavigate();
    const formattedDate = dayjs(datetime).format('YYYY년 M월 D일 dddd A h시');
    const [isOpen, setIsOpen] = useState(false);

    const handleDetailClick = () => {
        navigate(`/schedule/detail/${meetingId}`);
    };


    return (
        <div className="schedule-card">
            <div className="schedule-header" onClick={() => setIsOpen((prev) => !prev)}>
                <div>
                    <h3 className="schedule-title">{title}</h3>
                    <p className="schedule-time">{formattedDate}</p>
                </div>
                <span>{isOpen ? '▲' : '▼'}</span>
            </div>

            {isOpen && (
                <div className="schedule-container">
                    {companyName && (
                        <p>
                            <strong>회사명:</strong> {companyName}
                        </p>
                    )}
                    {location && (
                        <p>
                            <strong>장소:</strong> {location}
                        </p>
                    )}
                    {description && (
                        <div>
                            <p>
                                <strong>상정안건:</strong> {description}
                            </p>
                        </div>
                    )}

                    <button className="schedule-button" onClick={handleDetailClick}>
                        상세보기
                    </button>
                    <button
                        className="schedule-button"
                        onClick={() => navigate(`/documents/select/${meetingId}`)}
                    >
                        관련서류 제출
                    </button>
                </div>
            )}
        </div>
    );
};

export default ScheduleItem;
