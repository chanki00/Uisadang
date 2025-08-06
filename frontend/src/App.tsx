import React, { useState } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';

import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Login from './pages/Info/Login';
import Home from './pages/Home';
import ScheduleListRegister from './pages/Meeting/ShareholderRegister';
import ScheduleListPage from "./pages/Schedule/ScheduleListPage";
import MyPage from "./pages/Info/MyPage";
import AdminMypage from "./pages/Info/AdminMypage";
import VerifyIdentity from "./pages/Info/VerifyIdentity";
import CreateMeeting from "./pages/Meeting/CreateMeeting";
import ScheduleListRegister from './pages/ShareholderRegister';
import ScheduleListPage from "./pages/ScheduleListPage";
import JujuMyPage from "./pages/JujuMyPage";
import Disagreement from "./pages/Disagreement";
import Proxy from "./pages/Proxy";
import VerifyIdentity from "./pages/VerifyIdentity";
import CreateMeeting from "./pages/CreateMeeting";
import DocumentSelectPage from './pages/Document/DocumentSelectPage';
import DocumentUploadPage from './pages/Document/DocumentUploadPage';
import MeetingResult from './components/MeetingResult/organisms/MeetingResult';

import '../src/App.css';
import ScheduleDetailPage from "./pages/Schedule/ScheduleDetailPage";

const App: React.FC = () => {
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const location = useLocation();
    const isHome = location.pathname === '/';

    return (
        <div className={`app-container ${isHome ? 'no-scroll' : 'scroll'}`}>
            <div className="full-width">
                <Navbar isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />
            </div>

            <main className={`main-content ${isHome ? '' : 'with-margin'}`}>
                <Routes>
                    <Route path="/" element={<Home isSidebarOpen={isSidebarOpen} />} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/scheduleListregister" element={<ScheduleListRegister />} />
                    <Route path="/schedule" element={<ScheduleListPage />} />
                    <Route path="/Schedule/:generalMeetingId" element={<ScheduleDetailPage />} />
                    <Route path="/mypage" element={<MyPage />} />
                    <Route path="/adminmypage" element={<AdminMypage />} />
                    <Route path="/mypage" element={<JujuMyPage />} />
                    <Route path="/disagreement" element={<Disagreement />} />
                    <Route path="/proxy" element={<Proxy />} />
                    <Route path="/verifyIdentity" element={<VerifyIdentity />} />
                    <Route path="/createmeeting" element={<CreateMeeting />} />
                    <Route path="/documents/select/:id" element={<DocumentSelectPage />} />
                    <Route path="/documents/upload/:type/:id" element={<DocumentUploadPage />} />
                    <Route path="/meetingresult" element={<MeetingResult />} />
                </Routes>
            </main>

            <div className="full-width">
                <Footer />
            </div>
        </div>
    );
};

export default App;
