import React from 'react';
import SearchBar from "../../components/Schedule/SearchBar";
import ScheduleList from '../../components/Schedule/ScheduleList';

const SchedulePage: React.FC = () => {
    return (
        <div>
            {/* Header & Sidebar는 AppLayout에서 관리 */}
            <main>
                <SearchBar />
                <ScheduleList />
            </main>
        </div>
    );
};

export default SchedulePage;
