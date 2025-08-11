import React, { useState } from 'react';
import SearchBar from "../../components/Schedule/SearchBar";
import ScheduleFilter from "../../components/Schedule/ScheduleFilter";
import ScheduleList from "../../components/Schedule/ScheduleList";

interface SchedulePageProps {
    status: 'ongoing' | 'upcoming' | 'ended';
}

const SchedulePage: React.FC<SchedulePageProps> = ({ status }) => {
    const [searchKeyword, setSearchKeyword] = useState('');
    const [filterType, setFilterType] = useState<'company' | 'date'>('company');

    return (
        <div className='schedule-card'>
            {/* 검색 및 필터 */}
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                <SearchBar onSearch={setSearchKeyword} />
                <ScheduleFilter filter={filterType} onChange={setFilterType} />
            </div>

            {/* 상태별 목록 */}
            <ScheduleList 
                status={status} 
                searchKeyword={searchKeyword}
                filterType={filterType}
            />
        </div>
    );
};

export default SchedulePage;
