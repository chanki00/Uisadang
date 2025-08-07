import React, { useState } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';

import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Login from './pages/Info/Login';
import Home from './pages/Home';
import Meeting from './components/Openvidu/organisms/meeting';
import OpenViduRoom from './pages/OpenviduRoom';
import ScheduleListRegister from './pages/Meeting/ShareholderRegister';
import ScheduleListPage from './pages/Schedule/ScheduleListPage';
import MyPage from "./pages/Info/MyPage";
import AdminMypage from "./pages/Info/AdminMypage";
import VerifyIdentity from "./pages/Info/VerifyIdentity";
import CreateMeeting from "./pages/Meeting/CreateMeeting";
import JujuMyPage from "./pages/Info/JujuMyPage";
// import Disagreement from "./pages/info/disagree";
import ProxyForm from "./pages/Document/ProxyForm";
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
                    <Route path="/meeting" element={<Meeting />} />
                    <Route path="/openvidu" element={<OpenViduRoom />} />
                    <Route path="/scheduleListregister" element={<ScheduleListRegister />} />
                    <Route path="/schedule" element={<ScheduleListPage />} />
                    <Route path="/Schedule/:generalMeetingId" element={<ScheduleDetailPage />} />
                    <Route path="/mypage" element={<MyPage />} />
                    <Route path="/adminmypage" element={<AdminMypage />} />
                    <Route path="/jujumypage" element={<JujuMyPage />} />
                    {/*<Route path="/disagreement" element={<Disagreement />} />*/}
                    <Route path="/proxy" element={<ProxyForm />} />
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

