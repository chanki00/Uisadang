import { useState,useEffect,useMemo } from "react";
import { useParams,useLocation,Navigate } from 'react-router-dom';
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
import AdminDashboard from "../components/Openvidu/organisms/AdminDashboard";
import ConferenceRoom from "../components/Openvidu/organisms/ConferenceRoom";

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

type JoinPayload = {
  meetingId: number;
  roomName: string;
  userId: number;
  displayName: string;
  userType: "ADMIN" | "SHAREHOLDER";
  token: string;
  participantIdentity: string; // "admin" or "user-42"
};

function OpenViduRoom() {
  const { meetingId } = useParams();
  const location = useLocation() as { state?: { join?: JoinPayload}};

  const saved = useMemo(() => {
    if (location.state?.join) return location.state.join;
    const raw = sessionStorage.getItem("meeting.join");
    return raw ? (JSON.parse(raw) as JoinPayload) : undefined;
  }, [location.state]);

  if (!saved || String(saved.meetingId) !== String(meetingId)) {
    return <Navigate to={`/meetings/${meetingId}`} replace />;
  }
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
  const [isRecording, setIsRecording] = useState(false);
  const [agendaData, setAgendaData] = useState([
    {
      id: 1,
      title: "제1호 안건: 2024년 재무제표 승인",
      description: "2024년 사업연도 재무제표를 승인하는 안건입니다.",
      status: "대기중" as "대기중" | "진행중" | "완료",
      voteType: "보통결의" as "보통결의" | "특별결의",
    },
    {
      id: 2,
      title: "제2호 안건: 이사 선임",
      description: "신규 이사 3명을 선임하는 안건입니다.",
      status: "대기중" as "대기중" | "진행중" | "완료",
      voteType: "보통결의" as "보통결의" | "특별결의",
    },
    {
      id: 3,
      title: "제3호 안건: 정관 변경",
      description: "회사의 정관 일부를 개정하는 안건입니다.",
      status: "대기중" as "대기중" | "진행중" | "완료",
      voteType: "특별결의" as "보통결의" | "특별결의",
    },
  ]);
  const userId = Number(localStorage.getItem("userId"));

  async function updateRecordingInfo(isRecording: boolean) {
  console.log("녹화 상태 변경됨:", isRecording);
  // 서버에 상태를 알리거나 UI에 반영하는 로직 작성 가능
  setIsRecording(isRecording);
  }

  // 입장/토큰 함수 및 useEffect는 여기 포함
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
      // ✅ 녹화 상태 변경 이벤트 리스너 등록
      room.on(RoomEvent.RecordingStatusChanged, async (isRecording) => {
        await updateRecordingInfo(isRecording);
      });
    } catch (err) {
      console.error("입장 실패:", err);
    }
  }

  async function leaveRoom() {
    await room?.disconnect();
    setRoom(undefined);
    setRemoteTracks([]);
    setRemoteAdminTrack(undefined);
    setLocalTrack(undefined);
  }

  // 접속: join 정보(saved.token)로 자동 연결하고 녹화 상태 리스너 등록
  useEffect(() => {
    const connect = async () => {
      const r = new Room();
      setRoom(r);
      try {
        const url = (import.meta as any).env?.VITE_LIVEKIT_URL || LIVEKIT_URL;
        await r.connect(url, saved.token);
        r.on(RoomEvent.RecordingStatusChanged, setIsRecording);
      } catch (e) {
        console.error(e);
      }
    };
    connect();
    return () => { room?.disconnect(); };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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
    <>
      {/* <h2>{roomName} 회의장 ({role})</h2>
      <button onClick={leaveRoom}>퇴장</button> */}
      {role === "관리자" ? (
        <AdminDashboard
          room={room}
          participantName={participantName}
          localTrack={localTrack}
          setLocalTrack={setLocalTrack}
          speakingRequests={speakingRequests}
          setSpeakingRequests={setSpeakingRequests}
          approvedSpeakers={approvedSpeakers}
          setApprovedSpeakers={setApprovedSpeakers}
          remoteTracks={[]} // 필요에 따라
          setRoom={setRoom}
          agendaData={agendaData}
          setAgendaData={setAgendaData}
          isRecording = {isRecording}
          setIsRecording={setIsRecording}
        />
      ) : (
        <ConferenceRoom
          room={room}
          participantName={participantName}
          remoteAdminTrack={remoteAdminTrack}
          speakingRequests={speakingRequests}
          setSpeakingRequests={setSpeakingRequests}
          approvedSpeakers={approvedSpeakers}
          setApprovedSpeakers={setApprovedSpeakers}
          setRoom={setRoom}
          agendaData={agendaData}
          setAgendaData={setAgendaData} 
          meetingId={Number(meetingId)}     // ✅ 숫자 변환 주의
          userId={userId}
        />
      )}
    </>
  );
}

export default OpenViduRoom;
