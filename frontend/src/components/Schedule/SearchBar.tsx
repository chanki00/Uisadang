import React from 'react';
import '../../styles/SearchBar.css';

const SearchBar: React.FC = () => {
    return (
        <div className="search-bar">
            <input
                type="text"
                placeholder="회사명 또는 주총명"
                className="search-input"

            />
            <button className="search-button">검색</button>
        </div>
    );
};

export default SearchBar;