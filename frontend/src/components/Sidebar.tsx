import React from 'react';
import {useNavigate, useLocation} from 'react-router-dom';

const Sidebar: React.FC = () => {
    const nav = useNavigate();
    const {pathname} = useLocation();

    const go = (path: string) => () => nav(path);

    return (
        <aside className="sidebar">
            <div className="sidebar-section">
                <div className="sidebar-title">주주총회 현황</div>
                <button className={`sidebar-item ${pathname.includes('/schedule/ongoing') ? 'active' : ''}`}
                        onClick={go('/schedule/ongoing')}>진행중인 주주총회
                </button>
                <button className={`sidebar-item ${pathname.includes('/schedule/upcoming') ? 'active' : ''}`}
                        onClick={go('/schedule/upcoming')}>예정된 주주총회
                </button>
                <button className={`sidebar-item ${pathname.includes('/schedule/ended') ? 'active' : ''}`}
                        onClick={go('/schedule/ended')}>끝난 주주총회
                </button>
            </div>

            <div className="sidebar-section">
                <div className="sidebar-title">서류제출</div>
                {/* meetingId를 절대 붙이지 말 것! 페이지가 알아서 피커를 띄웁니다 */}
                <button className={`sidebar-item ${pathname.startsWith('/documents/upload/proposal') ? 'active' : ''}`}
                        onClick={go('/documents/upload/proposal')}>주주제안서
                </button>
                <button className={`sidebar-item ${pathname.startsWith('/documents/upload/question') ? 'active' : ''}`}
                        onClick={go('/documents/upload/question')}>사전질의서
                </button>
                <button className={`sidebar-item ${pathname.startsWith('/documents/upload/proxy') ? 'active' : ''}`}
                        onClick={go('/documents/upload/proxy')}>위임장
                </button>
                <button
                    className={`sidebar-item ${pathname.startsWith('/documents/upload/notarization') ? 'active' : ''}`}
                    onClick={go('/documents/upload/notarization')}>공증위임장
                </button>
                <button
                    className={`sidebar-item ${pathname.startsWith('/documents/upload/split_vote') ? 'active' : ''}`}
                    onClick={go('/documents/upload/split_vote')}>불통일투표
                </button>
            </div>

            <div className="sidebar-section">
                <div className="sidebar-title">나의 정보</div>
                <button className="sidebar-item" onClick={go('/jujumypage')}>마이페이지</button>
                <button className="sidebar-item" onClick={go('/admin-verify')}>관리자 인증</button>
                <button className="sidebar-item" onClick={go('/adminmypage')}>관리자 페이지</button>

            </div>
        </aside>
    );
};

export default Sidebar;
