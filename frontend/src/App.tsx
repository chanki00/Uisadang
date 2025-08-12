import React, { useState } from 'react';
import { Routes, Route, useLocation, Navigate } from 'react-router-dom';

import NavbarMega from './components/NavbarMega';
import Sidebar from './components/Sidebar';
import Footer from './components/Footer';

import Home from './pages/Home';
import Login from './pages/Info/Login';
import JujuMyPage from './pages/Info/JujuMyPage';
import AdminMypage from './pages/Info/AdminMypage';
import VerifyIdentity from './pages/Info/VerifyIdentity';
import AdminVerifyPage from './pages/Info/AdminVerifyPage';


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

import ChatbotButton from './components/Chatbot/ChatbotButton';
// import ProxyForm from './pages/Document/ProxyForm'; // 직행 사용 안 함

import '../src/App.css';

const App: React.FC = () => {
    const [isSidebarOpen] = useState(false);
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
                        <Route path="/jujumypage" element={<JujuMyPage />} />
                        <Route path="/adminmypage" element={<AdminMypage />} />
                        <Route path="/verifyIdentity" element={<VerifyIdentity />} />
                        <Route path="/admin-verify" element={<AdminVerifyPage />} />


                        {/* 회의/결과 */}
                        <Route path="/meeting/:meetingIdNum" element={<Meeting />} />
                        {/* 레거시 경로 대응 */}
                        <Route path="/meeting" element={<Navigate to="/schedule/ongoing" replace />} />
                        <Route path="/openvidu" element={<OpenViduRoom />} />
                        <Route path="/meetingresult/:meetingId" element={<MeetingResult />} />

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

                        {/* 🔧 문서 업로드: meetingId를 '옵셔널'로 변경 */}
                        <Route path="/documents/upload/:type/:id?" element={<DocumentUploadPage />} />

                        {/* (선택) 옛 경로 호환이 필요하면 아래 한 줄을 유지
                <Route path="/document/:type/:id?" element={<DocumentUploadPage />} />
            */}
                    </Routes>
                </main>
            </div>

            {/* 챗봇 버튼 */}
            <ChatbotButton />

            {/* 푸터 */}
            <div className="full-width">
                <Footer />
            </div>
        </div>
    );
};

export default App;
