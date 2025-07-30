import React from 'react';
import SearchBar from "../components/SearchBar";
import ScheduleList from '../components/ScheduleList';

const SchedulePage: React.FC = () => {
    return (
        <div className="min-h-screen flex flex-col bg-gray-50">
            {/* Header & Sidebar는 AppLayout에서 관리 */}

            <main className="flex flex-col items-center px-6 py-10 w-full max-w-4xl mx-auto">
                <SearchBar />
                <ScheduleList />
            </main>
        </div>
    );
};

export default SchedulePage;
