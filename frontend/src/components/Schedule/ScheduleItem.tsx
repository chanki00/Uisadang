import React, { useState } from 'react';
import '../../styles/ScheduleItem.css';
import dayjs from 'dayjs';
import 'dayjs/locale/ko';
import { Meeting } from '../../types/Meeting';
import { useNavigate } from 'react-router-dom';


const ScheduleItem: React.FC<Meeting> = ({
                                             meetingId,
                                             title,
                                             datetime,
                                             companyName,
                                             location,
                                             description,
                                         }) => {
    dayjs.locale('ko');
    const navigate = useNavigate();
    const formattedDate = dayjs(datetime).format('YYYY년 M월 D일 dddd A h시');
    const [isOpen, setIsOpen] = useState(false);

    const handleDetailClick = () => {
        navigate(`/Schedule/detail/${meetingId}`); // ✅ 또는 meetingId
    };


    return (
        <div className="schedule-card">
            <div className="schedule-header" onClick={() => setIsOpen(prev => !prev)}>
                <div>
                    <h3 className="schedule-title">{title}</h3>
                    <p className="schedule-time">{formattedDate}</p>
                </div>
                <span>{isOpen ? '▲' : '▼'}</span>
            </div>

            {isOpen && (
                <div className="schedule-details">
                    {companyName && <p><strong>회사명:</strong> {companyName}</p>}
                    {location && <p><strong>장소:</strong> {location}</p>}
                    {description && (
                        <div>
                            <p><strong>상정안건:</strong> {description}</p>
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
