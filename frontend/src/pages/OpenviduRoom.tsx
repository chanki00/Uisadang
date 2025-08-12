// OpenviduRoom.tsx
import { useState, useEffect, useMemo } from "react";
import { useParams, useLocation, Navigate } from "react-router-dom";
import {
  LocalVideoTrack,
  RemoteVideoTrack,
  RemoteTrackPublication,
  Room,
  RoomEvent,
} from "livekit-client";
import axios from "axios";
import AdminDashboard from "../components/Openvidu/organisms/AdminDashboard";
import ConferenceRoom from "../components/Openvidu/organisms/ConferenceRoom";

const BASE_URL = import.meta.env.VITE_BACKEND_BASE_URL;

let LIVEKIT_URL =  "wss://i13b109.p.ssafy.io/openvidu/"; // 실제 주소로 바꾸세요
let APPLICATION_SERVER_URL = "https://i13b109.p.ssafy.io/call/"; // 테스트용 dummy
// let LIVEKIT_URL = ""; // 실제 주소로 바꾸세요
// let APPLICATION_SERVER_URL = ""; // 테스트용 dummy
// configureUrls();

// function configureUrls() {
//   // If APPLICATION_SERVER_URL is not configured, use default value from OpenVidu Local deployment
//   if (!APPLICATION_SERVER_URL) {
//     if (window.location.hostname === "localhost") {
//       APPLICATION_SERVER_URL = "http://localhost:6080/";
//     } else {
//       APPLICATION_SERVER_URL = "https://" + window.location.hostname + ":6443/";
//     }
//   }

//   // If LIVEKIT_URL is not configured, use default value from OpenVidu Local deployment
//   if (!LIVEKIT_URL) {
//     if (window.location.hostname === "localhost") {
//       LIVEKIT_URL = "ws://localhost:7880/";
//     } else {
//       LIVEKIT_URL = "wss://" + window.location.hostname + ":7443/";
//     }
//   }
// }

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
  const { meetingId } = useParams<{ meetingId: string }>();
  const location = useLocation() as { state?: { join?: JoinPayload } };

  async function getTokenLegacy(roomName: string, participantName: string) {
      const { data } = await axios.post(`${APPLICATION_SERVER_URL}token`, {
        roomName, participantName
      });
      return data.token as string;
  }

  // 1) 라우팅 state 우선, 없으면 sessionStorage 백업 복구
  const saved = useMemo(() => {
    if (location.state?.join) return location.state.join;
    const raw = sessionStorage.getItem("meeting.join");

    return raw ? (JSON.parse(raw) as JoinPayload) : undefined;
  }, [location.state]);



  // 2) 가드: join 정보 없거나, URL meetingId와 불일치 → 상세로 리디렉트
  if (!saved || String(saved.meetingId) !== String(meetingId)) {
    return <Navigate to={`/schedule/detail/${meetingId}`} replace />;
  }

  // 3) saved 정보에서 파생
  const role: "관리자" | "참가자" =
    saved.userType === "ADMIN" ? "관리자" : "참가자";
  const participantName = saved.displayName;
  const roomName = saved.roomName;
  const userId = saved.userId;

  // 4) 상태
  const [room, setRoom] = useState<Room>();
  const [localTrack, setLocalTrack] = useState<LocalVideoTrack>();
  const [remoteAdminTrack, setRemoteAdminTrack] = useState<RemoteVideoTrack>();
  const [remoteTracks, setRemoteTracks] = useState<
    { trackPublication: RemoteTrackPublication; participantIdentity: string }[]
  >([]);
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

  // 5) 접속: saved.token으로 자동 연결 + 이벤트 리스너
  useEffect(() => {
    if (!saved) { console.warn("[connect] saved 없음"); return; }
    if (!saved.token) { console.error("[connect] token 없음:", saved); return; }
    const r = new Room();
    setRoom(r);
    const onTrackSubscribed = (track: any, publication: RemoteTrackPublication, participant: any) => {
      // dedupe by trackSid
      setRemoteTracks((prev) =>
        prev.some((t) => t.trackPublication.trackSid === publication.trackSid)
          ? prev
          : [...prev, { trackPublication: publication, participantIdentity: participant.identity }]
      );
      // 참가자 화면에서 관리자 비디오만 별도 바인딩

   

      if (track?.kind === "video" && saved.userType === "SHAREHOLDER") {
        setRemoteAdminTrack(track as RemoteVideoTrack);
      }
    };

    const onTrackUnsubscribed = (_track: any, publication: RemoteTrackPublication, participant: any) => {
      setRemoteTracks((prev) =>
        prev.filter((t) => t.trackPublication.trackSid !== publication.trackSid)
      );
      if (_track?.kind === "video" && saved.userType === "SHAREHOLDER") {
        setRemoteAdminTrack(undefined);
      }
    };

    (async () => {
      try {
        const url = (import.meta as any).env?.VITE_LIVEKIT_URL || LIVEKIT_URL;

        r.on(RoomEvent.TrackSubscribed, onTrackSubscribed);
        r.on(RoomEvent.TrackUnsubscribed, onTrackUnsubscribed);
        r.on(RoomEvent.RecordingStatusChanged, setIsRecording);

        await r.connect(url, saved.livekitToken);

        // 초기 스캔: 이미 구독된 관리자 트랙 찾아 연결
        r.remoteParticipants.forEach((p) => {
          p.trackPublications.forEach((pub: RemoteTrackPublication) => {
            const tr = pub.track;
            if (pub?.kind === "video" && saved.userType === "SHAREHOLDER") {
              setRemoteAdminTrack(tr as RemoteVideoTrack);
            }
          });
        });
      } catch (e) {
         const token = await getTokenLegacy(roomName, participantName);

         // console.log(token);
         await r.connect(LIVEKIT_URL, token);
        // console.error(e);
      }
    })();

    return () => {
      r.off(RoomEvent.TrackSubscribed, onTrackSubscribed);
      r.off(RoomEvent.TrackUnsubscribed, onTrackUnsubscribed);
      r.off(RoomEvent.RecordingStatusChanged, setIsRecording);
      r.disconnect();
    };
  // saved.token/role이 바뀔 일은 거의 없지만, 안전하게 의존성 포함
  }, [saved.livekitToken, role]);

  // 6) 로딩
  if (!room) return <div>입장 중…</div>;

  // 7) 역할 분기 렌더
  return role === "관리자" ? (
    <AdminDashboard
      room={room}
      participantName={participantName}
      localTrack={localTrack}
      setLocalTrack={setLocalTrack}
      speakingRequests={speakingRequests}
      setSpeakingRequests={setSpeakingRequests}
      approvedSpeakers={approvedSpeakers}
      setApprovedSpeakers={setApprovedSpeakers}
      remoteTracks={remoteTracks}
      setRoom={setRoom}
      agendaData={agendaData}
      setAgendaData={setAgendaData}
      isRecording={isRecording}
      setIsRecording={setIsRecording}
      meetingId={saved.meetingId}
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
      meetingId={saved.meetingId}   // saved에서 일관되게 사용
      userId={userId}
    />
  );
}

export default OpenViduRoom;
