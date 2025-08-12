import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import '../styles/NavbarMega.css';
import { useAuth } from '../contexts/AuthContext';

// 역할 중심 상단 네비 (서류 업로드 직행 링크 없음)

// 로그인 상태 가져오는거
const NavbarMega: React.FC = () => {
  const { user, isLoggedIn, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <Link to="/"><img src="/logo.png" alt="로고" style={{ height: 64 }} /></Link>

        <div className="nav-links">
          {/* 주주입장 */}
          <div className="nav-item">
            <span>주주입장</span>
            <div className="mega">
              <div className="col">
                <div className="label">참여</div>
                <Link to="/schedule">참석 가능한 총회</Link>
                <Link to="/meeting">회의 입장</Link>
              </div>
              <div className="col">
                <div className="label">전자문서</div>
                {/* 업로드 직행 금지 → 선택 페이지로 */}
                <Link to="/documents">서류 선택 및 제출</Link>
              </div>
              <div className="col">
                <div className="label">내 정보</div>
                <Link to="/Jujumypage">주주 마이페이지</Link>
                <Link to="/verifyIdentity">본인 인증</Link>
              </div>
            </div>
          </div>

          {/* 개최기업입장 */}
          <div className="nav-item">
            <span>개최기업입장</span>
            <div className="mega">
              <div className="col">
                <div className="label">총회 관리</div>
                <Link to="/createmeeting">총회 생성</Link>
                <Link to="/schedule">일정/목록</Link>
                <Link to="/scheduleListregister">주주명부 등록</Link>
              </div>
              <div className="col">
                <div className="label">운영</div>
                <Link to="/adminmypage">운영자 마이페이지</Link>
                <Link to="/meeting">회의실</Link>
                <Link to="/meetingresult">회의 결과</Link>
              </div>
              <div className="col">
                <div className="label">전자문서</div>
                {/* 업로드 직행 금지 */}
                <Link to="/documents">서류 선택 및 제출</Link>
              </div>
            </div>
          </div>
        </div>

        <div className="nav-item">
          {isLoggedIn ? (
              <>
                <span className="user-info">{user?.name ?? '회원'} 님 환영합니다!</span>
                <button onClick={handleLogout} className="logout-btn">로그아웃</button>
              </>
          ) : (
              <Link to="/login" className="login-btn" >로그인</Link>
          )}
        </div>
      </div>
    </nav>
  );
};

export default NavbarMega;
