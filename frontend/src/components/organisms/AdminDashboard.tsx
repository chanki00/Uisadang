// components/organisms/AdminDashboard.tsx
import { useState } from "react";
import {
  createLocalAudioTrack,
  createLocalVideoTrack,
} from "livekit-client";
import { AdminDashboardProps } from "../../types/openvidutype";
import VideoComponent from "../molecules/VideoComponent";
import './AdminDashboard.css'

function AdminDashboard({
  room,
  participantName,
  localTrack,
  setLocalTrack,
  speakingRequests,
  setSpeakingRequests,
  approvedSpeakers,
  setApprovedSpeakers,
  setRoom,
  agendaData,
  setAgendaData
}: AdminDashboardProps) {
  const [isStreaming, setIsStreaming] = useState(false);

  async function startStreaming() {
    if (room) {
      const camTrack = await createLocalVideoTrack();
      const micTrack = await createLocalAudioTrack();
      await room.localParticipant.publishTrack(camTrack);
      await room.localParticipant.publishTrack(micTrack);
      setLocalTrack(camTrack);
      setIsStreaming(true);
      console.log("🎥 스트리밍 시작됨");
    }
  }

  function stopStreaming() {
    if (room) {
      for (const pub of room.localParticipant.videoTrackPublications.values()) {
        const track = pub.track;
        if (track) {
          room.localParticipant.unpublishTrack(track);
          track.stop();
        }
      }
      setLocalTrack(undefined);
      setIsStreaming(false);
      console.log("🎥 스트리밍 종료됨");
    }
  }

  const startVote = async (agendaId: number) => {
    try {
      setAgendaData(prev =>
        prev.map((agenda) =>
          agenda.id === agendaId
            ? { ...agenda, status: "진행중" }
            : agenda
        )
      );

      const payload = {
        type: "vote-control",
        status: "진행중",
        agendaId,
      };

      const encoder = new TextEncoder();
      const data = encoder.encode(JSON.stringify(payload));

      await room.localParticipant.publishData(data, { reliable: true });

      console.log(`📩 안건 ${agendaId} 투표 시작 signal 전송됨`);
    } catch (err) {
      console.error("❌ signal 전송 실패", err);
    }
  };

  const endVote = async (agendaId: number) => {
    try {
      setAgendaData(prev =>
        prev.map((agenda) =>
          agenda.id === agendaId
            ? { ...agenda, status: "완료" }
            : agenda
        )
      );
      const payload = {
        type: "vote-control",
        status: "완료", // 상태를 '완료'로 명확하게 전달
        agendaId,
      };

      const encoder = new TextEncoder();
      const data = encoder.encode(JSON.stringify(payload));

      await room.localParticipant.publishData(data, { reliable: true });

      console.log(`🚫 안건 ${agendaId} 투표 종료 signal 전송됨`);
    } catch (err) {
      console.error("❌ 투표 종료 signal 전송 실패", err);
    }
  };


  return (
    <div className="admin-dashboard-container">
      {/* <header className="admin-header">
        <h2>관리자 대시보드</h2>
        <button className="admin-logout-btn">로그아웃</button>
      </header> */}

      <section className="admin-summary-boxes">
        <div className="admin-summary-item">전체 참석자<br /><strong>247명</strong></div>
        <div className="admin-summary-item">인증 완료<br /><strong>198명</strong></div>
        <div className="admin-summary-item">발언 요청<br /><strong>{speakingRequests.length}건</strong></div>
      </section>

      <main className="admin-container-dashboard">
        <section className="admin-left-panel">
          <div className="admin-section">
            <h3>총회 제어</h3>
            {agendaData.map((agenda) => (
              <div key={agenda.id} className={`admin-agenda-card ${agenda.status === "진행중" ? "in-progress" : ""}`}>
                <div className="admin-agenda-header">
                  <h4>{agenda.title}</h4>
                  <div className="admin-agenda-meta">
                    <span className="admin-vote-type">{agenda.voteType}</span>
                    <span className={`admin-status-badge ${agenda.status === "완료" ? "success" : "progressing"}`}>
                      {agenda.status === "완료" ? "가결" : agenda.status}
                    </span>
                  </div>
                </div>

                {/* 예시: 완료 안건은 결과 포함 */}
                {agenda.status !== "대기중" && (
                  <p>찬성: 156표 (73%) / 반대: 32표 (16%) / 기권: 12표 (6%)</p>
                )}

                {/* 버튼 영역 */}
                <div className="button-row">
                  {agenda.status === "완료" ? (
                    <button className="admin-vote-btn" disabled>투표 종료됨</button>
                  ) : agenda.status === "진행중" ? (
                    <button className="admin-vote-btn" onClick={() => endVote(agenda.id)}>투표 종료</button>
                  ) : (
                    <button className="admin-vote-btn" onClick={() => startVote(agenda.id)}>투표 시작</button>
                  )}

                  <button className="admin-result-btn">결과 공개</button>
                </div>
              </div>
            ))}
          </div>

          <div className="admin-section">
            <h3>발언 요청 관리</h3>
            <div className="admin-current-speaker">
              <p><strong>박기업</strong> 발언중 (3분 25초)</p>
              <button>발언 종료</button>
              <button>음소거</button>
            </div>
            <div className="admin-waiting-speakers">
              {speakingRequests.map((name, idx) => (
                <div key={idx} className="admin-request-row">
                  {name} (15:2{idx})
                  <button onClick={() => setApprovedSpeakers([...approvedSpeakers, name])}>승인</button>
                  <button className="admin-gray" onClick={() => setSpeakingRequests(speakingRequests.filter(n => n !== name))}>거절</button>
                </div>
              ))}
            </div>
          </div>

          <div className="admin-section">
            <h3>출석 현황</h3>
            <p>출석률: <strong>76.5%</strong></p>
            <p>보통결의 정족수: <strong>충족</strong></p>
            <p>특별결의 정족수: <strong>미충족</strong></p>
          </div>
        </section>

        <aside className="admin-right-panel">
          <div className="admin-section">
            <h3>스트리밍 제어</h3>
            {localTrack && (
              <div className="admin-video-preview">
                <VideoComponent track={localTrack} participantIdentity={participantName} local />
              </div>
            )}
            <div className="admin-stream-box">
              {isStreaming ? "🟢 실시간 스트리밍 ON" : "🔴 스트리밍 OFF"}
            </div>
            {isStreaming ? (
              <button className="admin-end-stream-btn" onClick={stopStreaming}>스트리밍 종료</button>
            ) : (
              <button className="admin-start-stream-btn" onClick={startStreaming}>스트리밍 시작</button>
            )}
          </div>

          <div className="admin-section">
            <h3>주주 목록</h3>
            <select>
              <option>신청일순</option>
              <option>지분율순</option>
            </select>
            <ul className="admin-shareholder-list">
              <li>김주주 (15.2%)</li>
              <li>이투자 (8.7%)</li>
              <li>박기업 (6.3%)</li>
            </ul>
          </div>
        </aside>
      </main>
    </div>
  );
}

export default AdminDashboard;