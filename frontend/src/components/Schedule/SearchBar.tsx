import React, { useState } from 'react';
import '../../styles/SearchBar.css';
import '../../styles/SchedulePage.css';
import '../../styles/Schedule.css'

interface SearchBarProps {
    onSearch: (keyword: string) => void;
}

const SearchBar: React.FC<SearchBarProps> = ({ onSearch }) => {
    const [value, setValue] = useState('');

    return (
        <div className="schedule-page">
            <div className="search-bar">
                <input
                    type="text"
                    placeholder="회사명 또는 주총명"
                    className="search-input"
                    value={value}
                    onChange={(e) => setValue(e.target.value)}
                />
                <button
                    className="search-btngit"
                    onClick={() => onSearch(value)}
                >
                    검색
                </button>
            </div>
        </div>
    );
};

export default SearchBar;
