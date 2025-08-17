// OpenviduRoom.tsx
import { useState, useEffect, useMemo, useCallback } from "react";
import { useParams, useLocation, Navigate } from "react-router-dom";
import {
  LocalVideoTrack,
  RemoteVideoTrack,
  RemoteTrackPublication,
  Room,
  RoomEvent,
} from "livekit-client";
import axiosInstance from "../hooks/axiosInstance";
import { getMeetingMeta, MeetingMeta } from "../api/meeting";
import AdminDashboard from "../components/Openvidu/organisms/AdminDashboard";
import ConferenceRoom from "../components/Openvidu/organisms/ConferenceRoom";

const BASE_URL = import.meta.env.VITE_BACKEND_BASE_URL;

let LIVEKIT_URL =  "wss://i13b109.p.ssafy.io/openvidu/"; // 실제 주소로 바꾸세요

// REST로 받아온 초기 상태를 훅 파이프라인(updateAgenda)로 주입
function injectStateToSSE(agendaId: number, status: string, result: any) {
  const evt = {
    type: "bootstrap",              // 자유로운 라벨 (mapStatus가 status로 판단)
    payload: {
      agendaId,                     // 숫자/문자 모두 허용
      status,                       // "started" | "ended" | "시작" | "종료" 등
      result,                       // { 찬성/반대/기권 ... } 형태
    },
  };
  window.dispatchEvent(
      new MessageEvent("message", { data: JSON.stringify(evt) })
  );
}


// let APPLICATION_SERVER_URL = "https://i13b109.p.ssafy.io/call/"; // 테스트용 dummy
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
  roomId: number;
  roomName: string;
  userId: number;
  displayName: string;
  userType: "ADMIN" | "USER";
  livekitToken: string;
  participantIdentity: string; // "admin" or "user-42"
};

type VoteStatus = "대기중" | "진행중" | "완료";
type VoteType = "보통결의" | "특별결의";


type ApiAgenda = {
  id: number;
  meetingId: number;
  title: string;
  description: string;
  type: VoteType;
};

type AgendaUI = {
  id: number;
  title: string;
  description: string;
  voteType: VoteType;
  status: VoteStatus;
};



function OpenViduRoom() {
  const params = useParams<Record<string, string | undefined>>();
  const urlRoomId = params.roomId ?? params.meetingId ?? params.meetingIdNum;
  const location = useLocation() as { state?: { join?: JoinPayload } };

  // 1) 라우팅 state 우선, 없으면 sessionStorage 백업 복구
  const saved = useMemo(() => {
    if (location.state?.join) return location.state.join;
    const raw = sessionStorage.getItem("meeting.join");

    return raw ? (JSON.parse(raw) as JoinPayload) : undefined;
  }, [location.state]);

  const toKoStatus = (s?: string): VoteStatus => {
    switch ((s ?? "").toLowerCase()) {
      case "idle":
      case "대기중":
        return "대기중";
      case "started":
      case "진행중":
        return "진행중";
      case "ended":
      case "완료":
        return "완료";
      default:
        return "대기중";
    }
  };

  // 2) 가드: join 정보 없거나, URL meetingId와 불일치 → 상세로 리디렉트
  if (!saved || String(saved.roomId) !== String(urlRoomId)) {
    return <Navigate to={`/schedule/detail/${urlRoomId ?? ""}`} replace />;
  }

  // 3) saved 정보에서 파생
  const role: "관리자" | "참가자" =
      saved.userType === "ADMIN" ? "관리자" : "참가자";
  const participantName = saved.displayName;
  const roomName = saved.roomName;
  const roomId = saved.roomId;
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
  const [agendaData, setAgendaData] = useState<AgendaUI[]>([]);
  const [meetingMeta, setMeetingMeta] = useState<MeetingMeta | null>(null);

  useEffect(() => {
    const list = (agendaData as AgendaUI[]) ?? [];
    if (!list.length) return;

    let cancelled = false;
    (async () => {
      try {
        await Promise.all(
            list.map(async (ag) => {
              try {
                const { data } = await axiosInstance.get(`/v1/poll/state/${ag.id}`);
                if (!cancelled) {
                  injectStateToSSE(ag.id, data?.status, data?.result);
                }
              } catch (e) {
                console.warn("[bootstrap(admin)] state fetch failed for", ag.id, e);
              }
            })
        );
      } catch {}
    })();

    return () => { cancelled = true; };
  }, [meetingMeta?.id, agendaData]);
  // ✅ roomId(=meetingId)로 총회정보 조회
  useEffect(() => {
    if (!roomId) return;
    (async () => {
      try {
        const meta = await getMeetingMeta(roomId);
        console.log(meta);
        setMeetingMeta(meta);
      } catch (e) {
        console.error("회의 메타 조회 실패:", e);
        // setMeetingMeta({ id: roomId, totalStocks: 0 });
      }
    })();
  }, [roomId]);

  const fetchAgendasAndStatus = useCallback(async () => {
    try {
      // 1) 안건 목록
      const { data } = await axiosInstance.get<ApiAgenda[]>(
          `/v1/agenda/meeting/${roomId}`
      );

      const base: AgendaUI[] = (Array.isArray(data) ? data : []).map(a => ({
        id: a.id,
        title: a.title,
        description: a.description,
        voteType: a.type,
        status: "대기중", // 우선 기본값
      }));

      if (base.length === 0) {
        setAgendaData([]);
        return;
      }

      // 2) 각 안건의 현재 상태를 /v1/poll/state/{agendaId} 로 병렬 조회
      const pairs = await Promise.all(
          base.map(async (ag) => {
            try {
              const { data } = await axiosInstance.get<{ status?: string }>(
                  `/v1/poll/state/${ag.id}`
              );
              return [ag.id, toKoStatus(data?.status)] as [number, VoteStatus];
            } catch {
              return [ag.id, "대기중"] as [number, VoteStatus];
            }
          })
      );

      const statusMap = Object.fromEntries(pairs) as Record<number, VoteStatus>;

      // 3) 병합
      setAgendaData(base.map(ag => ({
        ...ag,
        status: statusMap[ag.id] ?? "대기중",
      })));
    } catch (e) {
      console.error("[OpenViduRoom] 안건/상태 초기화 실패:", e);
      setAgendaData([]);
    }
  }, [roomId]);

  useEffect(() => {
    fetchAgendasAndStatus();
  }, [fetchAgendasAndStatus]);


  // 5) 접속: saved.token으로 자동 연결 + 이벤트 리스너
  useEffect(() => {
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



      if (track?.kind === "video" && saved.userType === "USER") {
        setRemoteAdminTrack(track as RemoteVideoTrack);
      }
    };

    const onTrackUnsubscribed = (_track: any, publication: RemoteTrackPublication, participant: any) => {
      setRemoteTracks((prev) =>
          prev.filter((t) => t.trackPublication.trackSid !== publication.trackSid)
      );
      if (_track?.kind === "video" && saved.userType === "USER") {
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
            if (pub?.kind === "video" && saved.userType === "USER") {
              setRemoteAdminTrack(tr as RemoteVideoTrack);
            }
          });
        });
      } catch (e) {
        alert("회의장 접속에 실패했습니다. 다시 시도해 주세요.");
        console.error(e);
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
          roomId = {roomId}
          meetingMeta = {meetingMeta}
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
          roomId={saved.roomId}   // saved에서 일관되게 사용
          userId={userId}
          meetingMeta = {meetingMeta}
      />
  );
}

export default OpenViduRoom;
