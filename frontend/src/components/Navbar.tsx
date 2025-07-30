import React from 'react';
import { Link } from 'react-router-dom';
import "../styles/Navbar.css";

interface NavbarProps {
    isOpen: boolean;
    setIsOpen: React.Dispatch<React.SetStateAction<boolean>>;
}

const Navbar: React.FC<NavbarProps> = ({ isOpen, setIsOpen }) => {
    const isLoggedIn: boolean = false;
    const userName: string = '김준혁';

    const toggleSidebar = () => {
        setIsOpen(!isOpen);
    };

    return (
        <>
            <div className="navbar">
                <Link to="/" className="navbar-logo">로고</Link>

                <div className="navbar-right-wrapper">
                    {isLoggedIn && (
                        <span className="user-info">{userName} 님</span>
                    )}
                    <div className="navbar-menu-icon" onClick={toggleSidebar}>
                        <div className="bar"></div>
                        <div className="bar"></div>
                        <div className="bar"></div>
                    </div>
                </div>
            </div>

            {isOpen && <div className="overlay" onClick={toggleSidebar}></div>}

            <div className={`sidebar ${isOpen ? 'open' : ''}`}>
                <div className="sidebar-header">
                    <div className="sidebar-title">온라인 주총장</div>
                    <button className="close-btn" onClick={toggleSidebar}>×</button>
                </div>

                <div className="menu-group">
                    <div className="menu-label">회원</div>
                    {isLoggedIn ? (
                        <>
                            <div className="menu-item" onClick={toggleSidebar}>마이페이지</div>
                            <div className="menu-item" onClick={toggleSidebar}>로그아웃</div>
                        </>
                    ) : (
                        <Link to="/login" className="menu-item" onClick={toggleSidebar}>로그인 / 회원가입</Link>
                    )}
                </div>

                <div className="menu-group">
                    <div className="menu-label">주주 서비스</div>
                    <Link to="/schedule" className="menu-item" onClick={toggleSidebar}>
                        총회 일정
                    </Link>
                    <div className="menu-item">투표 / 의결 내역</div>
                    <div className="menu-item"><Link to="/document" className="menu-item" onClick={toggleSidebar}>서류제출</Link></div>

                </div>

                <div className="menu-group">
                    <div className="menu-label">기타</div>
                    <div className="menu-item">고객센터</div>
                    <div className="menu-item">자주 묻는 질문</div>
                </div>
            </div>
        </>
    );
};

export default Navbar;
