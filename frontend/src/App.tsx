import React, { useState } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';

import NavbarMega from './components/NavbarMega';
import Sidebar from './components/Sidebar';
import Footer from './components/Footer';

import Home from './pages/Home';
import Login from './pages/Info/Login';
import JujuMyPage from './pages/Info/JujuMyPage';
import AdminMypage from './pages/Info/AdminMypage';
import VerifyIdentity from './pages/Info/VerifyIdentity';

import Meeting from './components/Openvidu/organisms/meeting';
import OpenViduRoom from './pages/OpenviduRoom';
import MeetingResult from './components/MeetingResult/organisms/MeetingResult';

import ScheduleListRegister from './pages/Meeting/ShareholderRegister';
import SchedulePage from './pages/Schedule/SchedulePage';
import ScheduleDetailPage from './pages/Schedule/ScheduleDetailPage';
import CreateMeeting from './pages/Meeting/CreateMeeting';
import ModifyMeeting from './pages/Meeting/ModifyMeeting';

import DocumentSelectPage from './pages/Document/DocumentSelectPage';
import DocumentUploadPage from './pages/Document/DocumentUploadPage';
// import ProxyForm from './pages/Document/ProxyForm'; // 직행 사용 안 함

import '../src/App.css';

const App: React.FC = () => {
    const [isSidebarOpen] = useState(false); // Home에서 쓰면 유지, 아니면 제거해도 됨
    const location = useLocation();
    const isHome = location.pathname === '/';

    return (
        <div className={`app-container ${isHome ? 'no-scroll' : 'scroll'}`}>
            {/* 헤더 */}
            <div className="full-width">
                <NavbarMega />
            </div>

            {/* 메인 레이아웃: 홈(/)을 제외하고 사이드바 표시 */}
            <div className={isHome ? '' : 'app-with-sidebar'}>
                {!isHome && <Sidebar />}

                <main className={`main-content ${isHome ? '' : 'with-margin'}`}>
                    <Routes>
                        <Route path="/" element={<Home isSidebarOpen={isSidebarOpen} />} />

                        {/* 인증/마이페이지 */}
                        <Route path="/login" element={<Login />} />
                        <Route path="/Jujumypage" element={<JujuMyPage />} />
                        <Route path="/adminmypage" element={<AdminMypage />} />
                        <Route path="/verifyIdentity" element={<VerifyIdentity />} />

                        {/* 회의/결과 */}
                        <Route path="/meeting/:meetingIdNum" element={<Meeting />} />
                        <Route path="/openvidu" element={<OpenViduRoom />} />
                        <Route path="/meetingresult" element={<MeetingResult />} />

                        {/* 일정/총회 관리 */}
                        <Route path="/schedule" element={<SchedulePage status={'ongoing'} />} />
                        <Route path="/schedule/detail/:meetingId" element={<ScheduleDetailPage />} />
                        <Route path="/scheduleListregister" element={<ScheduleListRegister />} />
                        <Route path="/createmeeting" element={<CreateMeeting />} />
                        <Route path="/modifymeeting/:id" element={<ModifyMeeting />} />
                        <Route path="/schedule/ongoing" element={<SchedulePage status="ongoing" />} />
                        <Route path="/schedule/upcoming" element={<SchedulePage status="upcoming" />} />
                        <Route path="/schedule/ended" element={<SchedulePage status="ended" />} />


                        {/* 전자문서: 선택 → 업로드 */}
                        <Route path="/documents" element={<DocumentSelectPage />} />
                        <Route path="/documents/select/:id" element={<DocumentSelectPage />} />
                        <Route path="/documents/upload/:type/:id" element={<DocumentUploadPage />} />


                    </Routes>
                </main>
            </div>

            {/* 푸터 */}
            <div className="full-width">
                <Footer />
            </div>
        </div>
    );
};

export default App;
