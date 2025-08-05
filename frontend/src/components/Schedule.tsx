import React from 'react';

const ScheduleFilter: React.FC = () => {
    return (
        <div className="w-full flex justify-end mb-6 gap-2">
            <select className="border rounded-md px-3 py-2">
                <option value="company">회사명</option>
                <option value="date">일시</option>
            </select>
        </div>
    );
};

export default ScheduleFilter;
