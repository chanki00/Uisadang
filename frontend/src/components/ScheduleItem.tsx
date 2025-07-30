import React, { useState } from 'react';
import '../styles/ScheduleItem.css'
import dayjs from 'dayjs';
import 'dayjs/locale/ko';


interface ScheduleItemProps {
    id: number;
    title: string;
    datetime: string;
    time: string;
    companyName?: string;
    location?: string;
    description?: string[];
}


const ScheduleItem: React.FC<ScheduleItemProps> = ({
                                                       title,
                                                       datetime,
                                                       companyName,
                                                       location,
                                                       description,
                                                   }) => {
    dayjs.locale('ko');
    const formattedDate = dayjs(datetime).format('YYYY년 M월 D일 dddd A h시');

    const [isOpen, setIsOpen] = useState(false);


    return (
        <div className="schedule-card">
            <div
                className="schedule-header"
                onClick={() => setIsOpen((prev) => !prev)}
            >
                <div>
                    <h3 className="schedule-title">{title}</h3>
                    <p className="schedule-time"> {formattedDate}</p>
                </div>
                <span>{isOpen ? '▲' : '▼'}</span>
            </div>

            {isOpen && (
                <div className="schedule-details">
                    {companyName && <p><strong>회사명:</strong> {companyName}</p>}
                    {location && <p><strong>장소:</strong> {location}</p>}

                    {description?.length > 0 && (
                        <div>
                            <p> <strong>상정안건:</strong> {description}</p>

                        </div>
                    )}
                    <button className="schedule-button">상세보기</button>
                </div>
            )}
        </div>
    );
};

export default ScheduleItem;