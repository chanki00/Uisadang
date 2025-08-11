import React, {useState} from 'react';
import {Link, useNavigate} from 'react-router-dom';
import '../styles/Navbar.css';
import {useAuth} from '../contexts/AuthContext';

interface NavbarProps {
    isOpen: boolean;
    setIsOpen: React.Dispatch<React.SetStateAction<boolean>>;
}

const Navbar: React.FC<NavbarProps> = ({isOpen, setIsOpen}) => {
    const {user, isLoggedIn, logout} = useAuth();
    const [isDocOpen, setIsDocOpen] = useState(false);
    const navigate = useNavigate();

    const toggleSidebar = () => setIsOpen(!isOpen);
    const toggleDocumentList = () => setIsDocOpen(!isDocOpen);

    const handleLogout = () => {
        logout();
        setIsOpen(false); // 사이드바 닫기
        navigate('/');
    };


    return (
        <>
            <div className="navbar">
                <div>
                    <Link to="/">
                        <img src="/logo.png" alt="로고" className="logo-image"/>
                    </Link>
                </div>
                <div>
                    <div className="navbar-right-wrapper">
                        {isLoggedIn && user ? (
                            <span className="user-info">{user.name} 님 환영합니다</span>
                        ) : (
                            <Link to="/login" className="menu-item user-info">로그인 / 회원가입</Link>
                        )}
                        <div className="navbar-menu-icon" onClick={toggleSidebar}>
                            <div className="bar"></div>
                            <div className="bar"></div>
                            <div className="bar"></div>
                        </div>
                    </div>
                </div>
            </div>

            {isOpen && <div className="overlay" onClick={toggleSidebar}></div>}

            <div className={`sidebar ${isOpen ? 'open' : ''}`}>
                <div className="sidebar-header">
                    <div className="sidebar-title">의사당</div>
                    <button className="close-btn" onClick={toggleSidebar}>
                        ×
                    </button>
                </div>

                <div className="menu-group">
                    <div className="menu-label">회원</div>
                    {isLoggedIn ? (
                        <>
                            <div className="menu-item">
                                <Link to="/jujumypage" className="menu-item" onClick={toggleSidebar}>
                                    마이페이지
                                </Link>
                            </div>
                            <div className='menu-item'>
                                <Link to="/adminmypage" className="menu-item" onClick={toggleSidebar}>
                                    관리자 마이페이지
                                </Link>
                            </div>
                            <div className="logout-btn" onClick={() => {
                                logout();
                                navigate('/');
                                toggleSidebar();
                            }}>
                                로그아웃
                            </div>
                        </>
                    ) : (
                        <Link to="/login" className="menu-item" onClick={toggleSidebar}>
                            로그인 / 회원가입
                        </Link>
                    )}
                </div>

                <div className="menu-group">
                    <div className="menu-label">주주 서비스</div>
                    <div className="menu-item">
                        <Link to="/schedule" className="menu-item" onClick={toggleSidebar}>
                            총회 일정
                        </Link>
                    </div>
                    {/*<div className="menu-item" onClick={toggleDocumentList}>*/}
                    {/*    서류제출*/}
                    {/*</div>*/}
                    {/*{isDocOpen && (*/}
                    {/*    <div className="document-sublist">*/}
                    {/*        <div className="document-subitem">*/}
                    {/*            <Link to="/scheduleListregister" className="menu-item" onClick={toggleSidebar}>*/}
                    {/*                주주명부*/}
                    {/*            </Link>*/}
                    {/*        </div>*/}
                    {/*        <div className="document-subitem">*/}
                    {/*            <Link to="/document" className="menu-item" onClick={toggleSidebar}>*/}
                    {/*                기타서류*/}
                    {/*            </Link>*/}
                    {/*        </div>*/}
                    {/*        <div className="document-subitem">*/}
                    {/*            <Link to="/disagreement" className="menu-item" onClick={toggleSidebar}>*/}
                    {/*                불통일 의결권*/}
                    {/*            </Link>*/}
                    {/*        </div>*/}
                    {/*        <div className="document-subitem">*/}
                    {/*            <Link to="/proxy" className="menu-item" onClick={toggleSidebar}>*/}
                    {/*                전자위임장*/}
                    {/*            </Link>*/}
                    {/*        </div>*/}
                    {/*    </div>*/}
                    {/*)}*/}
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
