// src/App.tsx
import React, { useState } from "react";
import { Routes, Route, useLocation, Navigate } from "react-router-dom";

import NavbarMega from "./components/NavbarMega";
import Sidebar from "./components/Sidebar";
import Footer from "./components/Footer";

import Home from "./pages/Home";
import Login from "./pages/Info/Login";
import JujuMyPage from "./pages/Info/JujuMyPage";
import AdminMypage from "./pages/Info/AdminMypage";
import VerifyIdentity from "./pages/Info/VerifyIdentity";
import AdminVerifyPage from "./pages/Info/AdminVerifyPage";

import MeetingRoom from "./components/Openvidu/organisms/meeting";
import OpenViduRoom from "./pages/OpenviduRoom";
import MeetingResult from "./components/MeetingResult/organisms/MeetingResult";

import ScheduleListRegister from "./pages/Meeting/ShareholderRegister";
import SchedulePage from "./pages/Schedule/SchedulePage";
import ScheduleDetailPage from "./pages/Schedule/ScheduleDetailPage";
import CreateMeeting from "./pages/Meeting/CreateMeeting";
import ModifyMeeting from "./pages/Meeting/ModifyMeeting";

import DocumentSelectPage from "./pages/Document/DocumentSelectPage";
import DocumentUploadPage from "./pages/Document/DocumentUploadPage";

import ChatbotButton from "./components/Chatbot/ChatbotButton";

import RelatedPartyReport from "./pages/Document/RelatedPartyReport";

// ✅ 인증 가드
import RequireShareholderAuth from "./components/RequireShareholderAuth";

import "../src/App.css";
import "../src/styles/Mobile.css"
const App: React.FC = () => {
  const [isSidebarOpen] = useState(false);
  const location = useLocation();
  const isHome = location.pathname === "/";

  return (
    <div className={`app-container ${isHome ? "no-scroll" : "scroll"}`}>
      {/* 헤더 */}
      <div className="full-width">
        <NavbarMega />
      </div>

      {/* 메인 레이아웃: 홈(/)을 제외하고 사이드바 표시 */}
      <div className={isHome ? "" : "app-with-sidebar"}>
        {!isHome && <Sidebar />}

        <main className={`main-content ${isHome ? "" : "with-margin"}`}>
          <Routes>
            <Route path="/" element={<Home isSidebarOpen={isSidebarOpen} />} />

            {/* 인증/마이페이지 */}
            <Route path="/login" element={<Login />} />
            <Route path="/jujumypage" element={<JujuMyPage />} />
            <Route path="/adminmypage" element={<AdminMypage />} />
            <Route path="/verifyIdentity" element={<VerifyIdentity />} />
            <Route path="/admin-verify" element={<AdminVerifyPage />} />

            {/* ✅ 회의장: 인증 필요 */}
            <Route
              element={
                <RequireShareholderAuth
                  meetingIdParamName="meetingId"
                  verifyPath="/verifyIdentity"
                />
              }
            >
              <Route path="/meeting/room/:meetingId" element={<MeetingRoom />} />
            </Route>

            {/* 레거시 경로 대응 */}
            <Route
              path="/meeting"
              element={<Navigate to="/schedule/ongoing" replace />}
            />
            <Route path="/openvidu" element={<OpenViduRoom />} />
            <Route path="/meetingresult/:meetingId" element={<MeetingResult />} />

            {/* 일정/총회 관리 */}
            <Route path="/schedule" element={<SchedulePage status={"ongoing"} />} />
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
            <Route path="/documents/upload/:type/:id?" element={<DocumentUploadPage />} />

            {/* ✅ 이해관계자 신고 */}
            <Route path="/related/report" element={<RelatedPartyReport />} />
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
