import React, { useState } from 'react';
import '../../styles/SearchBar.css';

interface SearchBarProps {
    onSearch: (keyword: string) => void;
}

const SearchBar: React.FC<SearchBarProps> = ({ onSearch }) => {
    const [value, setValue] = useState('');

    return (
        <div className="search-bar">
            <input
                type="text"
                placeholder="회사명 또는 주총명"
                className="search-input"
                value={value}
                onChange={(e) => setValue(e.target.value)}
            />
            <button 
                className="search-button" 
                onClick={() => onSearch(value)}
            >
                검색
            </button>
        </div>
    );
};

export default SearchBar;
