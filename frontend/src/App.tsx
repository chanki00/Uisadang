import React, { useState } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';

import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Login from './pages/Login';
import Home from './pages/Home';
import Meeting from './components/organisms/meeting';
import OpenViduPage from './pages/OpenviduRoom';

import ScheduleListRegister from './pages/ShareholderRegister';
import ScheduleListPage from "./pages/ScheduleListPage";
import MyPage from "./pages/MyPage";
import Disagreement from "./pages/Disagreement";
import Proxy from "./pages/Proxy";
import VerifyIdentity from "./pages/VerifyIdentity";
import CreateMeeting from "./pages/CreateMeeting";

import './styles/Main.css';
import '../src/App.css';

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
                    <Route path="/openvidu" element={<OpenViduPage />} />
                    <Route path="/scheduleListregister" element={<ScheduleListRegister />} />
                    <Route path="/schedule" element={<ScheduleListPage />} />
                    <Route path="/mypage" element={<MyPage />} />
                    <Route path="/disagreement" element={<Disagreement />} />
                    <Route path="/proxy" element={<Proxy />} />
                    <Route path="/verifyIdentity" element={<VerifyIdentity />} />
                    <Route path="/createmeeting" element={<CreateMeeting />} />
                </Routes>
            </main>

            <div className="full-width">
                <Footer />
            </div>
        </div>
    );
};

export default App;

