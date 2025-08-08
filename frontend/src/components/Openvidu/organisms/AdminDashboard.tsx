// components/organisms/AdminDashboard.tsx
import { useState, useEffect, useCallback } from "react";
import axios from "axios";
import {
  createLocalAudioTrack,
  createLocalVideoTrack,
  LocalAudioTrack,
  RoomEvent
} from "livekit-client";
import { AdminDashboardProps } from "../../../types/openvidutype";
import VideoComponent from "../molecules/VideoComponent";
import AudioComponent from "../molecules/AudioComponent";
import VideoWrapper from "../atoms/VideoWrapper";
import RecordingList, {Recording} from "../molecules/RecordingList";
import './AdminDashboard.css';


declare function httpRequest(
  method: string,
  url: string,
  body?: any
): Promise<[any, any]>;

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
  setAgendaData,
  isRecording,
  setIsRecording
}: AdminDashboardProps) {
  const [isStreaming, setIsStreaming] = useState(false);
  const [localAudioTrack, setLocalAudioTrack] = useState<LocalAudioTrack | undefined>(undefined);
  const [recordings, setRecordings] = useState<Recording[]>([]);

  async function startStreaming() {
    if (room) {
      const camTrack = await createLocalVideoTrack();
      const micTrack = await createLocalAudioTrack();
      await room.localParticipant.publishTrack(camTrack);
      await room.localParticipant.publishTrack(micTrack);
      setLocalTrack(camTrack);
      setLocalAudioTrack(micTrack);
      setIsStreaming(true);
      console.log("🎥 스트리밍 시작됨");

      ensureRecordingRunning();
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
      for (const pub of room.localParticipant.audioTrackPublications.values()) {
        const track = pub.track;
        if (track) {
          room.localParticipant.unpublishTrack(track);
          track.stop();
        }
      }
      setLocalTrack(undefined);
      setLocalAudioTrack(undefined);
      setIsStreaming(false);
      console.log("🎥 스트리밍 종료됨");

      stopRecordingIfAny();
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

  const ensureRecordingRunning = useCallback(async () => {
    if (!room?.name || isRecording) return;
    try {
      // 스트리밍 시작 직후 트랙 publish가 settle 되도록 아주 짧게 대기(선택)
      await new Promise((r) => setTimeout(r, 300));
      await axios.post("http://localhost:6080/recordings/start", {
        roomName: room.name,
      });
      setIsRecording(true);
      console.log("🎥 자동 녹화 시작");
    } catch (e) {
      console.error("자동 녹화 시작 실패:", e);
    }
  }, [room, isRecording, setIsRecording]);

  const stopRecordingIfAny = useCallback(async () => {
    if (!room?.name || !isRecording) return;
    try {
      await axios.post("http://localhost:6080/recordings/stop", {
        roomName: room.name,
      });
      setIsRecording(false);
      console.log("🛑 자동 녹화 종료");
    } catch (e) {
      console.error("자동 녹화 종료 실패:", e);
    }
  }, [room, isRecording, setIsRecording]);


  useEffect(() => {
    const handleData = (payload: Uint8Array) => {
      try {
        const decoded = new TextDecoder().decode(payload);
        const message = JSON.parse(decoded);

        if (message.type === "speaking-request") {
          const name = message.participant;
          if (!speakingRequests.includes(name)) {
            const updated = [...speakingRequests, name];
            console.log("📩 발언 요청 수신:", name);
            setSpeakingRequests(updated);
          }
        }
      } catch (e) {
        console.error("📛 발언 요청 처리 실패:", e);
      }
    };

    room.on(RoomEvent.DataReceived, handleData);
    return () => {
      room.off(RoomEvent.DataReceived, handleData);
    };
  }, [room, speakingRequests, setSpeakingRequests]);

  const listRecordings = useCallback(async () => {
    try {
      let url = "http://localhost:6080/recordings";
      const currentRoomId = room?.name || "";
      if (currentRoomId) {
        url += `?roomId=${encodeURIComponent(currentRoomId)}`;
      }

      const res = await axios.get(url);
      setRecordings(res.data?.recordings ?? []);
    } catch (error) {
      console.error(error);
      setRecordings([]);
    }
  }, [room]);

  useEffect(() => {
    listRecordings();
  }, [listRecordings]);

  const handlePlay = (name: string) => {
    // 기존 재생 로직 연결
    (window as any).displayRecording
      ? (window as any).displayRecording(name)
      : console.log("play:", name);
  };

  const handleDelete = async (name: string) => {
    if (!window.confirm(`${name} 녹화를 삭제할까요?`)) return;
    try {
      await axios.delete(`http://localhost:6080/recordings/${encodeURIComponent(name)}`);
      listRecordings();
    } catch (err) {
      console.error(err);
      alert("삭제 중 오류 발생");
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

            {speakingRequests.length === 0 && <p>📭 요청 없음</p>}

            {speakingRequests.map((name, idx) => (
              <div key={idx} className="admin-request-row">
                {name}
                <button
                  onClick={async () => {
                    setApprovedSpeakers([...approvedSpeakers, name]);

                    // ✅ 승인된 참가자에게 마이크 ON 신호 보내기
                    const payload = {
                      type: "speech-approved",
                      participant: name,
                    };
                    const encoder = new TextEncoder();
                    const data = encoder.encode(JSON.stringify(payload));
                    await room.localParticipant.publishData(data, { reliable: true });

                    console.log(`🎤 ${name} 발언 승인됨 (시그널 전송)`);

                    // ✅ 실제 구현에서는 아래 API 요청 필요
                    /*
                    await axios.post(`/api/meetings/${meetingId}/approve-speech`, {
                      userId: getUserIdByName(name),
                    });
                    */
                  }}
                >
                  승인
                </button>
                <button
                  onClick={async () => {
                    const updated = approvedSpeakers.filter(n => n !== name);
                    setApprovedSpeakers(updated);

                    // ✅ 발언 종료 signal 전송
                    const payload = {
                      type: "speech-ended",
                      participant: name,
                    };
                    const encoder = new TextEncoder();
                    const data = encoder.encode(JSON.stringify(payload));
                    await room.localParticipant.publishData(data, { reliable: true });

                    console.log(`🔇 ${name} 발언 종료됨 (시그널 전송)`);

                    // ✅ 실제 구현에서는 아래 API 요청 필요
                    /*
                    await axios.post(`/api/meetings/${meetingId}/end-speech`, {
                      userId: getUserIdByName(name),
                    });
                    */
                  }}
                >
                  거절
                </button>
              </div>
            ))}

            <h4>현재 발언자</h4>
            {approvedSpeakers.map((name, idx) => (
              <div key={idx}>
                🔊 {name} 발언 중
                <button
                  onClick={async () => {
                    // 상태에서 제거
                    const updatedSpeakers = approvedSpeakers.filter(n => n !== name);
                    setApprovedSpeakers(updatedSpeakers);

                    // 📡 발언 종료 시그널 전송
                    const message = {
                      type: "speech-ended",
                      participant: name,
                    };
                    const encoded = new TextEncoder().encode(JSON.stringify(message));
                    await room?.localParticipant.publishData(encoded, { reliable: true });

                    console.log(`🛑 발언 종료 시그널 전송됨 → ${name}`);
                  }}
                >
                  발언 종료
                </button>
              </div>
            ))}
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
            <div className="streaming-header">
              <h3>스트리밍 제어</h3>
              <span className={`recording-pill ${isRecording ? "on" : "off"}`}>
                <span className="dot" />
                {isRecording ? "녹화중" : "녹화 대기"}
              </span>
            </div>
            {localTrack && (
              <div className="admin-video-preview">
                <VideoWrapper>
                  <VideoComponent track={localTrack} participantIdentity={participantName} local />
                </VideoWrapper>
              </div>
            )}
            {localAudioTrack && (
              <AudioComponent track={localAudioTrack} participantIdentity={participantName} local/>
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