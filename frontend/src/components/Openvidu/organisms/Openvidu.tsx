import {
  LocalVideoTrack,
  RemoteParticipant,
  RemoteTrack,
  RemoteTrackPublication,
  createLocalAudioTrack,
  createLocalVideoTrack,
  RemoteVideoTrack,
  Room,
  RoomEvent,
} from "livekit-client";
import { useEffect, useState } from "react";
import VideoComponent from "../molecules/VideoComponent";
import AudioComponent from "../molecules/AudioComponent";
import AgendaCard from '../molecules/AgendaCard';
import "./OpenVidu.css";

// let LIVEKIT_URL =  "wss://i13b109.p.ssafy.io/openvidu/"; // 실제 주소로 바꾸세요
// let APPLICATION_SERVER_URL = "https://i13b109.p.ssafy.io/call/"; // 테스트용 dummy
let LIVEKIT_URL =  ""; // 실제 주소로 바꾸세요
let APPLICATION_SERVER_URL = ""; // 테스트용 dummy
configureUrls();

function configureUrls() {
    // If APPLICATION_SERVER_URL is not configured, use default value from OpenVidu Local deployment
    if (!APPLICATION_SERVER_URL) {
        if (window.location.hostname === "localhost") {
            APPLICATION_SERVER_URL = "http://localhost:6080/";
        } else {
            APPLICATION_SERVER_URL = "https://" + window.location.hostname + ":6443/";
        }
    }

    // If LIVEKIT_URL is not configured, use default value from OpenVidu Local deployment
    if (!LIVEKIT_URL) {
        if (window.location.hostname === "localhost") {
            LIVEKIT_URL = "ws://localhost:7880/";
        } else {
            LIVEKIT_URL = "wss://" + window.location.hostname + ":7443/";
        }
    }
}

const agendaData = [
  {
    id: 1,
    title: '제1호 안건: 2024년 재무제표 승인',
    description: '2024년 사업연도 재무제표를 승인하는 안건입니다.',
    status: '완료' as const,
    voteType: '보통결의' as const,
  },
  {
    id: 2,
    title: '제2호 안건: 이사 선임',
    description: '신규 이사 3명을 선임하는 안건입니다.',
    status: '진행중' as const,
    voteType: '보통결의' as const,
  },
];

function OpenVidu() {
  const [role, setRole] = useState<"관리자" | "참가자">("참가자");
  const [participantName, setParticipantName] = useState("참가자" + Math.floor(Math.random() * 100));
  const [roomName, setRoomName] = useState("TestRoom");

  const [room, setRoom] = useState<Room>();
  const [localTrack, setLocalTrack] = useState<LocalVideoTrack>();
  const [remoteAdminTrack, setRemoteAdminTrack] = useState<RemoteVideoTrack>();
  const [remoteTracks, setRemoteTracks] = useState<{
    trackPublication: RemoteTrackPublication;
    participantIdentity: string;
  }[]>([]);

  const [speakingRequests, setSpeakingRequests] = useState<string[]>([]);
  const [approvedSpeakers, setApprovedSpeakers] = useState<string[]>([]);
  const [activeTab, setActiveTab] = useState<'전체' | '대기중' | '투표중' | '완료'>('전체');
  const [isStreaming, setIsStreaming] = useState(false);

  async function getToken(roomName: string, participantName: string) {
    const response = await fetch(APPLICATION_SERVER_URL + "token", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ roomName, participantName }),
    });
    const data = await response.json();
    return data.token;
  }

  async function joinRoom() {
    const room = new Room();
    setRoom(room);

    room.on(RoomEvent.TrackSubscribed, (_track, publication, participant) => {
      if (role === "참가자" && _track.kind === "video" && participant.identity === "admin") {
        setRemoteAdminTrack(_track as RemoteVideoTrack);
      }
      setRemoteTracks((prev) => [
        ...prev,
        { trackPublication: publication, participantIdentity: participant.identity },
      ]);
    });

    room.on(RoomEvent.TrackUnsubscribed, (_track, publication) => {
      setRemoteTracks((prev) => prev.filter((track) => track.trackPublication.trackSid !== publication.trackSid));
    });

    try {
      const token = await getToken(roomName, participantName);
      await room.connect(LIVEKIT_URL, token);

      room.remoteParticipants.forEach((participant) => {
        participant.trackPublications.forEach((publication) => {
          const track = publication.track;
          if (role === "참가자" && track?.kind === "video" && participant.identity === "admin") {
            setRemoteAdminTrack(track as RemoteVideoTrack);
          }
        });
      });

      if (role === "관리자") {
        // await room.localParticipant.enableCameraAndMicrophone();
        // const firstVideoTrackPub = room.localParticipant.videoTrackPublications.values().next().value;
        // if (firstVideoTrackPub?.videoTrack) {
        //   setLocalTrack(firstVideoTrackPub.videoTrack);
        // }
      }
    } catch (err) {
      console.error("입장 실패:", err);
    }
  }

  async function startStreaming() {
    if (room && role === "관리자") {
      const camTrack = await createLocalVideoTrack();
      await room.localParticipant.publishTrack(camTrack);
      setLocalTrack(camTrack);
      setIsStreaming(true);
      console.log("🎥 스트리밍 시작됨");
    }
  }

  function stopStreaming() {
    if (room && role === "관리자") {
      for (const pub of room.localParticipant.videoTrackPublications.values()) {
        const track = pub.track;
        if (track) {
          room.localParticipant.unpublishTrack(track); // ✅ 이게 맞는 방식
          track.stop(); // ✅ 실제로 카메라 off
        }
      }
      setLocalTrack(undefined); // 화면에서 안 보이게
      setIsStreaming(false);
      console.log("🎥 스트리밍 종료됨");
    }
  }


  async function leaveRoom() {
    await room?.disconnect();
    setRoom(undefined);
    setRemoteTracks([]);
    setRemoteAdminTrack(undefined);
    setLocalTrack(undefined);
    setIsStreaming(false);
  }

    useEffect(() => {
    async function publishAudio() {
        if (room && role === "참가자" && approvedSpeakers.includes(participantName)) {
        const audioTrack = await createLocalAudioTrack();
        await room.localParticipant.publishTrack(audioTrack);
        console.log("🎤 마이크 트랙 publish 완료");
        }
    }
    publishAudio();
    }, [approvedSpeakers])

  if (!room) {
    return (
      <div id="join">
        <h2>회의장 입장</h2>

        <div>
          <label>이름</label>
          <input value={participantName} onChange={(e) => setParticipantName(e.target.value)} />
        </div>
        <div>
          <label>역할</label>
          <select value={role} onChange={(e) => setRole(e.target.value as "관리자" | "참가자")}> 
            <option value="관리자">관리자</option>
            <option value="참가자">참가자</option>
          </select>
        </div>
        <div>
          <button onClick={joinRoom}>입장하기</button>
        </div>
      </div>
    );
  }

  return (
  <div className="container">
    <div id="room" style={{ display: "flex", flexDirection: "row", gap: "2rem" }}>
      {/* 왼쪽: 영상 + 안건 */}
      <div className="left-panel">
        {/* 영상 */}
        <div className="video-wrapper">
          <div className="video-container">
            {role === "참가자" && remoteAdminTrack && (
                <VideoComponent track={remoteAdminTrack} participantIdentity="운영자" />
            )}
            {role === "관리자" && (
              <>
                {isStreaming && localTrack && (
                  <VideoComponent track={localTrack} participantIdentity={participantName} local />
                )}

                {!isStreaming ? (
                  <button onClick={startStreaming} className="stream-start-btn">🎥 스트리밍 시작</button>
                ) : (
                  <button onClick={stopStreaming} className="stream-end-btn">🛑 스트리밍 종료</button>
                )}
              </>
            )}
          </div>
        </div>

        {/* 탭 + 안건 카드 */}
        <div className="agenda-section">
          <div className="tabRow">
            <div className="tab-container">
              {["전체", "대기중", "투표중", "완료"].map((label) => (
                <button
                  key={label}
                  className={`tab-btn ${activeTab === label ? "active" : ""}`}
                  onClick={() => setActiveTab(label as typeof activeTab)}
                >
                  {label}
                </button>
              ))}
            </div>
            <button className="exitBtn">회의장 나가기</button>
          </div>

          <div className="agenda-list">
            {agendaData
              .filter((agenda) => activeTab === '전체' || agenda.status === activeTab)
              .map((agenda, idx) => (
              <AgendaCard key={agenda.id} {...agenda} isActive={idx === 0} />
            ))}
          </div>
        </div>
      </div>

      {/* 오른쪽: 회의장 텍스트/버튼 영역 */}
      <div className="control-panel">
        <h2>{roomName} 회의장 ({role})</h2>
        <button onClick={leaveRoom}>퇴장</button>

        {/* 🔴 실시간 정보 영역 */}
        <div className="live-info">
          <h4>실시간 정보</h4>

          {/* 회의 기본 정보 */}
          <div className="meeting-summary">
            <p>제24회 정기 주주총회</p>
            <span>500명 시청중 · 00:30:28 스트리밍 중</span>
          </div>

          {/* 참여율 박스 */}
          <div className="attendance-box">
            <h5>실시간 참여 현황</h5>
            <div className="stat-row">
              <span>참여율</span>
              <span className="percent">76.5%</span>
            </div>
            <div className="stat-row">
              <span className="subtext">출석 주식 수</span>
              <span className="subtext">765,000 / 1,000,000주</span>
            </div>
            <div className="progress-bar">
              <div className="progress-fill" style={{ width: "76.5%" }}></div>
            </div>
          </div>
        </div>

        {role === "관리자" && (
          <div>
            <h4>발언 요청 목록</h4>
            {speakingRequests.map((name) => (
              <div key={name}>
                {name} 님 요청
                <button onClick={() => {
                  setApprovedSpeakers((prev) => [...prev, name]);
                  setSpeakingRequests((prev) => prev.filter((n) => n !== name));
                }}>승인</button>
              </div>
            ))}
          </div>
        )}
        <div className="speaker-control">
          <h4>발언 요청</h4>
          {/* 현재 발언자 */}
          <div className="current-speaker">
            <div className="section-header">
              <h4>현재 발언자</h4>
              <span className="section-badge">🔴 발언 중</span>
            </div>
            <div className="current-speaker-info">
              <strong>김철수 대표이사</strong><br />
              발언 시작: 14:23 | 경과 시간: 5분 12초
            </div>
          </div>

          {/* 발언 대기열 */}
          <div className="waiting-list">
            <div className="section-header">
              <h4>발언 대기열</h4>
              <span className="section-badge">3명 대기</span>
            </div>
            <ul className="waiting-list">
              <li>
                <span className="name">① 박영희 주주</span>
                <span className="request-time">14:20</span>
              </li>
              <li>
                <span className="name">② 이민수 주주</span>
                <span className="request-time">14:25</span>
              </li>
              <li>
                <span className="name">③ 정수민 주주</span>
                <span className="request-time">14:27</span>
              </li>
            </ul>
          </div>

          {/* 참가자용 요청 버튼 */}
          <div className="request-button-wrapper">
            {role === "참가자" && !approvedSpeakers.includes(participantName) && (
              <button className="request-btn" onClick={() => {
                setSpeakingRequests((prev) => [...prev, participantName]);
              }}>
                요청하기
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  </div>
  );
}

export default OpenVidu;
